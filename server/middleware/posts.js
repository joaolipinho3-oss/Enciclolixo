import { Router } from "express";
import pool from "../src/config/db.js";
import { protectRoute } from "./routesProtector.js";

const routes = Router();

routes.get("/", protectRoute, async (_req, res) => {
  try {
    const [postList] = await pool.execute(
      `SELECT id, author_id, title, content, created_at
       FROM posts
       ORDER BY created_at DESC`
    );
    return res.json(postList);
  } catch (error) {
    console.error("Erro ao listar posts:", error);
    return res.status(500).json({
      e: "Não foi possível carregar os posts."
    });
  }
});

routes.post("/", protectRoute, async (req, res) => {
  const { title, content } = req.body;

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

  try {
    const [result] = await pool.execute(
      `INSERT INTO posts (author_id, title, content)
       VALUES (?, ?, ?)`,
      [req.user.id, title.trim(), content.trim()]
    );

    return res.status(201).json({
      id: result.insertId,
      author_id: req.user.id,
      title: title.trim(),
      content: content.trim()
    });
  } catch (error) {
    console.error("Erro ao criar post:", error);
    return res.status(500).json({
      e: "Não foi possível criar o post."
    });
  }
});

routes.put("/:id", protectRoute, async (req, res) => {
  const postId = Number(req.params.id);
  const { title, content } = req.body;

  if (!Number.isInteger(postId) || postId <= 0) {
    return res.status(400).json({ e: "ID de post inválido." });
  }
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

  try {
    const [result] = await pool.execute(
      `UPDATE posts
       SET title = ?, content = ?
       WHERE id = ? AND author_id = ?`,
      [title.trim(), content.trim(), postId, req.user.id]
    );

    if (result.affectedRows === 0) {
      const [posts] = await pool.execute(
        "SELECT id FROM posts WHERE id = ? LIMIT 1",
        [postId]
      );
      return res.status(posts.length === 0 ? 404 : 403).json({
        e: posts.length === 0
          ? "Post não encontrado."
          : "Você não pode editar este post."
      });
    }

    return res.json({
      id: postId,
      author_id: req.user.id,
      title: title.trim(),
      content: content.trim()
    });
  } catch (error) {
    console.error("Erro ao editar post:", error);
    return res.status(500).json({ e: "Não foi possível editar o post." });
  }
});

routes.delete("/:id", protectRoute, async (req, res) => {
  const postId = Number(req.params.id);

  if (!Number.isInteger(postId) || postId <= 0) {
    return res.status(400).json({ e: "ID de post inválido." });
  }

  try {
    const [result] = await pool.execute(
      "DELETE FROM posts WHERE id = ? AND author_id = ?",
      [postId, req.user.id]
    );

    if (result.affectedRows === 0) {
      const [posts] = await pool.execute(
        "SELECT id FROM posts WHERE id = ? LIMIT 1",
        [postId]
      );
      return res.status(posts.length === 0 ? 404 : 403).json({
        e: posts.length === 0
          ? "Post não encontrado."
          : "Você não pode excluir este post."
      });
    }

    return res.status(204).send();
  } catch (error) {
    console.error("Erro ao excluir post:", error);
    return res.status(500).json({ e: "Não foi possível excluir o post." });
  }
});

export default routes;