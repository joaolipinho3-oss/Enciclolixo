import { Router } from "express";
import pool from "../src/config/db.js";
import { protectRoute, requireModerator } from "./routesProtector.js";
import { processPendingPostMediaCleanup } from "../src/services/postMediaCleanup.js";

const routes = Router();

routes.get("/", protectRoute, async (_req, res) => {
  try {
    const [postList] = await pool.execute(
      `SELECT posts.id, posts.author, users.username AS author_name,
              posts.content, posts.created_at, posts.category
       FROM posts
       INNER JOIN users ON users.id = posts.author
       WHERE posts.post_type = 'catalog'
         AND users.role IN ('moderator', 'root')
         AND EXISTS (
           SELECT 1
           FROM media
           WHERE media.post_id = posts.id
             AND media.status = 'approved'
         )
       ORDER BY posts.created_at DESC`,
    );

    if (postList.length === 0) {
      return res.json([]);
    }

    const postIds = postList.map((post) => post.id);
    const placeholders = postIds.map(() => "?").join(", ");
    const [mediaList] = await pool.execute(
      `SELECT id, post_id, url, media_type
       FROM media
       WHERE status = 'approved'
         AND post_id IN (${placeholders})
       ORDER BY id ASC`,
      postIds,
    );

    const mediaByPostId = new Map();
    for (const media of mediaList) {
      const postMedia = mediaByPostId.get(media.post_id) ?? [];
      postMedia.push(media);
      mediaByPostId.set(media.post_id, postMedia);
    }

    return res.json(
      postList.map((post) => ({
        ...post,
        title: null,
        media: mediaByPostId.get(post.id) ?? [],
      })),
    );
  } catch (error) {
    console.error("Erro ao listar o catálogo:", error);
    return res.status(500).json({
      e: "Não foi possível carregar o catálogo.",
    });
  }
});

routes.post("/", protectRoute, requireModerator, async (req, res) => {
  const { content } = req.body ?? {};

  if (typeof content !== "string" || !content.trim()) {
    return res.status(400).json({
      e: "A descrição é obrigatória.",
    });
  }

  try {
    const normalizedContent = content.trim();
    const [result] = await pool.execute(
      `INSERT INTO posts (author, title, content, type, post_type)
       VALUES (?, NULL, ?, 'text', 'catalog')`,
      [req.user.id, normalizedContent],
    );

    return res.status(201).json({
      id: result.insertId,
      author: req.user.id,
      title: null,
      content: normalizedContent,
      post_type: "catalog",
    });
  } catch (error) {
    console.error("Erro ao criar item do catálogo:", error);
    return res.status(500).json({
      e: "Não foi possível criar o item do catálogo.",
    });
  }
});

routes.delete("/:id", protectRoute, requireModerator, async (req, res) => {
  const postId = Number(req.params.id);

  if (!Number.isInteger(postId) || postId <= 0) {
    return res.status(400).json({
      e: "ID do item do catálogo inválido.",
    });
  }

  let connection;
  let transactionOpen = false;

  try {
    connection = await pool.getConnection();
    await connection.beginTransaction();
    transactionOpen = true;

    const [posts] = await connection.execute(
      `SELECT id
       FROM posts
       WHERE id = ? AND post_type = 'catalog'
       LIMIT 1
       FOR UPDATE`,
      [postId],
    );

    if (posts.length === 0) {
      await connection.rollback();
      transactionOpen = false;
      return res.status(404).json({
        e: "Item do catálogo não encontrado.",
      });
    }

    const [medias] = await connection.execute(
      `SELECT public_id, media_type
       FROM media
       WHERE post_id = ?
       FOR UPDATE`,
      [postId],
    );

    for (const media of medias) {
      if (!media.public_id) continue;

      await connection.execute(
        `INSERT INTO post_media_deletion_jobs
           (post_id, public_id, resource_type)
         VALUES (?, ?, ?)`,
        [postId, media.public_id, media.media_type],
      );
    }

    const [result] = await connection.execute(
      `DELETE FROM posts
       WHERE id = ? AND post_type = 'catalog'`,
      [postId],
    );

    if (result.affectedRows !== 1) {
      await connection.rollback();
      transactionOpen = false;
      return res.status(404).json({
        e: "Item do catálogo não encontrado.",
      });
    }

    await connection.commit();
    transactionOpen = false;
  } catch (error) {
    if (transactionOpen) {
      try {
        await connection.rollback();
      } catch (rollbackError) {
        console.error("Erro ao reverter a exclusão do item:", rollbackError);
      }
    }

    console.error("Erro ao excluir item do catálogo:", error);
    return res.status(500).json({
      e: "Não foi possível excluir o item do catálogo.",
    });
  } finally {
    connection?.release();
  }

  try {
    await processPendingPostMediaCleanup(postId);

    const [jobs] = await pool.execute(
      `SELECT COUNT(*) AS pending_count
       FROM post_media_deletion_jobs
       WHERE post_id = ?`,
      [postId],
    );

    if (Number(jobs[0].pending_count) > 0) {
      return res.status(202).json({
        cleanup_pending: true,
        warning:
          "Item excluído. A remoção de algumas mídias será tentada novamente.",
      });
    }

    return res.status(204).send();
  } catch (error) {
    console.error(
      "Item excluído, mas não foi possível concluir a limpeza das mídias:",
      error,
    );

    return res.status(202).json({
      cleanup_pending: true,
      warning:
        "Item excluído. A limpeza das mídias está pendente e será tentada novamente.",
    });
  }
});

export default routes;
