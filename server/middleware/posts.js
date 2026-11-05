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

  return res.status(201).json({
    id: result.insertId,
    author_id: req.user.id,
    title,
    content
  });
});