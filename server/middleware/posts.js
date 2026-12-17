import { Router } from "express";
import pool from "../src/config/db.js";
import { processPendingPostMediaCleanup } from "../src/services/postMediaCleanup.js";
import { protectRoute } from "./routesProtector.js";

const routes = Router();
const POST_CATEGORIES = ["trending", "cursed", "classic", "brainrot"];

async function postExists(postId, postType = "community") {
  const [posts] = await pool.execute(
    "SELECT id FROM posts WHERE id = ? AND post_type = ? LIMIT 1",
    [postId, postType]
  );

  return posts.length > 0;
}

// Lista posts da comunidade e inclui somente mídias aprovadas.
routes.get("/", protectRoute, async (req, res) => {
  const categoryFilter = req.query.category;
  
  if(
    categoryFilter !== undefined &&
    (typeof categoryFilter !== "string" || !POST_CATEGORIES.includes(categoryFilter))
  ) {
    return res.status(400).json({ e: "Categoria inválida." });
  }

  try {
    const [postList] = await pool.execute(
      `SELECT posts.id, posts.author, users.username AS author_name,
              users.profile_photo AS author_profile_photo,
              posts.title, posts.content, posts.created_at,
              posts.category,
              (SELECT COUNT(*) FROM post_likes
               WHERE post_likes.post_id = posts.id) AS like_count,
              EXISTS (
                SELECT 1 FROM post_likes
                WHERE post_likes.post_id = posts.id
                  AND post_likes.user_id = ?
              ) AS liked_by_user
       FROM posts
       INNER JOIN users ON users.id = posts.author
       WHERE posts.post_type = 'community'
        AND (? IS NULL OR posts.category = ?)
       ORDER BY posts.created_at DESC`,
      [req.user.id, categoryFilter ?? null, categoryFilter ?? null]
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
      postIds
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
        media: mediaByPostId.get(post.id) ?? []
      }))
    );
  } catch (error) {
    console.error("Erro ao listar posts:", error);
    return res.status(500).json({
      e: "Não foi possível carregar os posts."
    });
  }
});

// Cria um post da comunidade.
routes.post("/", protectRoute, async (req, res) => {
  const { title, content, category } = req.body ?? {};

  if (
    typeof title !== "string" ||
    !title.trim() ||
    typeof content !== "string" ||
    !content.trim()
  ) {
    return res.status(400).json({
      e: "Título e conteúdo são obrigatórios."
    });
  }

  const normalizedTitle = title.trim();
  const normalizedContent = content.trim();
  if (normalizedTitle.length > 100) {
    return res.status(400).json({
      e: "O título deve ter no máximo 100 caracteres."
    });
  }
  if (normalizedContent.length > 300) {
    return res.status(400).json({
      e: "A descrição deve ter no máximo 300 caracteres."
    });
  }

  const normalizedCategory =
    typeof category === "string" && category ? category : null;
  if (
    normalizedCategory !== null &&
    !POST_CATEGORIES.includes(normalizedCategory)
  ) {
    return res.status(400).json({ e: "Categoria inválida." });
  }

  try {
    const [result] = await pool.execute(
      `INSERT INTO posts (author, title, content, type, post_type, category)
       VALUES (?, ?, ?, ?, 'community', ?)`,
      [req.user.id, normalizedTitle, normalizedContent, "text", normalizedCategory]
    );

    return res.status(201).json({
      id: result.insertId,
      author: req.user.id,
      title: normalizedTitle,
      content: normalizedContent,
      category: normalizedCategory,
      type: "text",
      post_type: "community"
    });
  } catch (error) {
    console.error("Erro ao criar post:", error);
    return res.status(500).json({
      e: "Não foi possível criar o post."
    });
  }
});
// Rota de posts perfil consulta
routes.get("/me", protectRoute, async (req, res) => {
  const categoryFilter = req.query.category;
  if(categoryFilter !== undefined &&
    (typeof categoryFilter !== "string" || !POST_CATEGORIES.includes(categoryFilter))
  ) {
    return res.status(400).json({ e: "Categoria inválida." });
  }
  
  try {
    const [postList] = await pool.execute(
      `SELECT posts.id, posts.author, users.username AS author_name,
              users.profile_photo AS author_profile_photo,
              posts.title, posts.content, posts.created_at,
              posts.category,
              (SELECT COUNT(*) FROM post_likes
               WHERE post_likes.post_id = posts.id) AS like_count,
              EXISTS (
                SELECT 1 FROM post_likes
                WHERE post_likes.post_id = posts.id
                  AND post_likes.user_id = ?
              ) AS liked_by_user
       FROM posts
       INNER JOIN users ON users.id = posts.author
       WHERE posts.author = ?
         AND posts.post_type = 'community'
         AND (? IS NULL OR posts.category = ?)
       ORDER BY posts.created_at DESC`,
      [
        req.user.id,
        req.user.id,
        categoryFilter ?? null,
        categoryFilter ?? null,
      ],
    );

    if (postList.length === 0) {
      return res.json([]);
    }

    const postIds = postList.map((post) => post.id);
    const placeholders = postIds.map(() => "?").join(", ");

    const [mediaList] = await pool.execute(
      `SELECT id, post_id, url, media_type, status
       FROM media
       WHERE post_id IN (${placeholders})
       ORDER BY id ASC`,
      postIds,
    );

    const mediaByPostId = new Map();

    for (const media of mediaList) {
      const medias = mediaByPostId.get(media.post_id) ?? [];
      medias.push(media);
      mediaByPostId.set(media.post_id, medias);
    }

    return res.json(
      postList.map((post) => ({
        ...post,
        media: mediaByPostId.get(post.id) ?? [],
      })),
    );
  } catch (error) {
    console.error("Erro ao consultar perfil:", error);
    return res.status(500).json({
      e: "Não foi possível carregar os posts do perfil.",
    });
  }
});

// Lista os comentários de um post.
routes.get("/:postId/comments", protectRoute, async (req, res) => {
  const postId = Number(req.params.postId);

  if (!Number.isInteger(postId) || postId <= 0) {
    return res.status(400).json({ e: "ID de post inválido." });
  }

  try {
    if (!(await postExists(postId))) {
      return res.status(404).json({ e: "Post não encontrado." });
    }

    const [comments] = await pool.execute(
      `SELECT comments.id, comments.content, comments.created_at,
              comments.user_id, users.username, users.profile_photo
       FROM comments
       INNER JOIN users ON users.id = comments.user_id
       WHERE comments.post_id = ?
       ORDER BY comments.created_at ASC`,
      [postId]
    );

    return res.json(comments);
  } catch (error) {
    console.error("Erro ao listar comentários:", error);
    return res.status(500).json({
      e: "Não foi possível carregar os comentários."
    });
  }
});

// Adiciona um comentário a um post.
routes.post("/:postId/comments", protectRoute, async (req, res) => {
  const postId = Number(req.params.postId);
  const content = req.body?.content;

  if (!Number.isInteger(postId) || postId <= 0) {
    return res.status(400).json({ e: "ID de post inválido." });
  }

  if (
    typeof content !== "string" ||
    !content.trim() ||
    content.trim().length > 300
  ) {
    return res.status(400).json({
      e: "O comentário deve ter entre 1 e 300 caracteres."
    });
  }

  try {
    if (!(await postExists(postId))) {
      return res.status(404).json({ e: "Post não encontrado." });
    }

    const normalizedContent = content.trim();
    const [result] = await pool.execute(
      `INSERT INTO comments (post_id, user_id, content)
       VALUES (?, ?, ?)`,
      [postId, req.user.id, normalizedContent]
    );

    return res.status(201).json({
      id: result.insertId,
      post_id: postId,
      user_id: req.user.id,
      username: req.user.username,
      profile_photo: req.user.profile_photo,
      content: normalizedContent
    });
  } catch (error) {
    console.error("Erro ao criar comentário:", error);
    return res.status(500).json({
      e: "Não foi possível salvar o comentário."
    });
  }
});

// Curte um post.
routes.put("/:postId/like", protectRoute, async (req, res) => {
  const postId = Number(req.params.postId);

  if (!Number.isInteger(postId) || postId <= 0) {
    return res.status(400).json({ e: "ID de post inválido." });
  }

  try {
    if (!(await postExists(postId))) {
      return res.status(404).json({ e: "Post não encontrado." });
    }

    await pool.execute(
      `INSERT INTO post_likes (post_id, user_id)
       VALUES (?, ?)
       ON DUPLICATE KEY UPDATE post_id = post_id`,
      [postId, req.user.id]
    );

    return res.status(204).send();
  } catch (error) {
    console.error("Erro ao salvar curtida:", error);
    return res.status(500).json({
      e: "Não foi possível salvar a curtida."
    });
  }
});

// Remove a curtida de um post.
routes.delete("/:postId/like", protectRoute, async (req, res) => {
  const postId = Number(req.params.postId);

  if (!Number.isInteger(postId) || postId <= 0) {
    return res.status(400).json({ e: "ID de post inválido." });
  }

  try {
    if (!(await postExists(postId))) {
      return res.status(404).json({ e: "Post não encontrado." });
    }

    await pool.execute(
      "DELETE FROM post_likes WHERE post_id = ? AND user_id = ?",
      [postId, req.user.id]
    );

    return res.status(204).send();
  } catch (error) {
    console.error("Erro ao remover curtida:", error);
    return res.status(500).json({
      e: "Não foi possível remover a curtida."
    });
  }
});

// Adiciona ou remove a categoria visual de um post. Apenas moderadores podem alterar.
routes.put("/:id/category", protectRoute, async (req, res) => {
  const postId = Number(req.params.id);
  const category = req.body?.category;

  if (!Number.isInteger(postId) || postId <= 0) {
    return res.status(400).json({ e: "ID de post inválido." });
  }
  if (!["moderator", "root"].includes(req.user.role)) {
    return res.status(403).json({ e: "Somente moderadores podem adicionar categorias." });
  }

  const normalizedCategory =
    typeof category === "string" && category ? category : null;
  if (
    normalizedCategory !== null &&
    !POST_CATEGORIES.includes(normalizedCategory)
  ) {
    return res.status(400).json({ e: "Categoria inválida." });
  }

  try {
    const [posts] = await pool.execute(
      `SELECT id FROM posts
       WHERE id = ? AND post_type IN ('community', 'catalog')
       LIMIT 1`,
      [postId],
    );
    if (posts.length === 0) {
      return res.status(404).json({ e: "Post ou item do catálogo não encontrado." });
    }

    await pool.execute(
      "UPDATE posts SET category = ? WHERE id = ?",
      [normalizedCategory, postId],
    );
    return res.json({ id: postId, category: normalizedCategory });
  } catch (error) {
    console.error("Erro ao atualizar categoria do post:", error);
    return res.status(500).json({
      e: "Não foi possível atualizar a categoria.",
    });
  }
});

// Edita um post do usuário autenticado.
routes.put("/:id", protectRoute, async (req, res) => {
  const postId = Number(req.params.id);
  const { title, content } = req.body ?? {};

  if (!Number.isInteger(postId) || postId <= 0) {
    return res.status(400).json({ e: "ID de post inválido." });
  }

  if (typeof content !== "string" || !content.trim()) {
    return res.status(400).json({
      e: "A descrição é obrigatória."
    });
  }

  try {
    const normalizedContent = content.trim();
    const [posts] = await pool.execute(
      `SELECT post_type FROM posts
       WHERE id = ? AND author = ?
       LIMIT 1`,
      [postId, req.user.id]
    );

    if (posts.length === 0) {
      const [existingPosts] = await pool.execute(
        "SELECT id FROM posts WHERE id = ? LIMIT 1",
        [postId]
      );
      return res.status(existingPosts.length === 0 ? 404 : 403).json({
        e:
          existingPosts.length === 0
            ? "Post não encontrado."
            : "Você não pode editar este post."
      });
    }

    const postType = posts[0].post_type;
    if (postType === "community" && normalizedContent.length > 300) {
      return res.status(400).json({
        e: "A descrição deve ter no máximo 300 caracteres."
      });
    }

    const normalizedTitle =
      postType === "catalog"
        ? null
        : typeof title === "string"
          ? title.trim()
          : "";

    if (
      postType === "community" &&
      (!normalizedTitle || normalizedTitle.length > 100)
    ) {
      return res.status(400).json({
        e: "O título deve ter entre 1 e 100 caracteres."
      });
    }

    await pool.execute(
      `UPDATE posts
       SET title = ?, content = ?
       WHERE id = ? AND author = ? AND post_type = ?`,
      [normalizedTitle, normalizedContent, postId, req.user.id, postType]
    );

    return res.json({
      id: postId,
      author: req.user.id,
      title: normalizedTitle,
      content: normalizedContent,
      post_type: postType
    });
  } catch (error) {
    console.error("Erro ao editar post:", error);
    return res.status(500).json({
      e: "Não foi possível editar o post."
    });
  }
});

// Exclui um post do autor ou, para posts da comunidade, de um moderador.
routes.delete("/:id", protectRoute, async (req, res) => {
  const postId = Number(req.params.id);

  if (!Number.isInteger(postId) || postId <= 0) {
    return res.status(400).json({ e: "ID de post inválido." });
  }

  let connection;
  let transactionOpen = false;

  try {
    connection = await pool.getConnection();
    await connection.beginTransaction();
    transactionOpen = true;

    const [posts] = await connection.execute(
      `SELECT id, author, post_type
       FROM posts
       WHERE id = ?
       LIMIT 1
       FOR UPDATE`,
      [postId],
    );

    if (posts.length === 0) {
      await connection.rollback();
      transactionOpen = false;
      return res.status(404).json({ e: "Post não encontrado." });
    }

    const post = posts[0];
    const isAuthor = Number(post.author) === Number(req.user.id);
    const canModerateDelete =
      ["moderator", "root"].includes(req.user.role) &&
      post.post_type === "community";
    if (!isAuthor && !canModerateDelete) {
      await connection.rollback();
      transactionOpen = false;
      return res.status(403).json({
        e: "Você não pode excluir este post.",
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
      if (media.public_id) {
        await connection.execute(
          `INSERT INTO post_media_deletion_jobs
             (post_id, public_id, resource_type)
           VALUES (?, ?, ?)`,
          [postId, media.public_id, media.media_type],
        );
      }
    }

    const [result] = await connection.execute(
      "DELETE FROM posts WHERE id = ?",
      [postId],
    );
    if (result.affectedRows !== 1) {
      await connection.rollback();
      transactionOpen = false;
      return res.status(404).json({ e: "Post não encontrado." });
    }

    await connection.commit();
    transactionOpen = false;
  } catch (error) {
    if (transactionOpen) {
      try {
        await connection.rollback();
      } catch (rollbackError) {
        console.error("Erro ao reverter a exclusão do post:", rollbackError);
      }
    }

    console.error("Erro ao excluir post:", error);
    return res.status(500).json({
      e: "Não foi possível excluir o post."
    });
  } finally {
    connection?.release();
  }

  try {
    await processPendingPostMediaCleanup(postId);
    const [jobs] = await pool.execute(
      "SELECT COUNT(*) AS pending_count FROM post_media_deletion_jobs WHERE post_id = ?",
      [postId],
    );
    if (Number(jobs[0].pending_count) > 0) {
      return res.status(202).json({
        cleanup_pending: true,
        warning:
          "Post excluído. A remoção de algumas mídias está pendente e será tentada novamente.",
      });
    }

    return res.status(204).send();
  } catch (error) {
    console.error(
      "Post excluído, mas não foi possível concluir a limpeza imediata das mídias:",
      error,
    );
    return res.status(202).json({
      cleanup_pending: true,
      warning:
        "Post excluído. A limpeza das mídias está pendente e será tentada novamente.",
    });
  }
});



export default routes;