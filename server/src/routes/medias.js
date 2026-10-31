import { Router } from "express";
import pool from "../config/db.js";

const routes = Router();

// GET /medias
// Lista os dados que a index.html precisa. O post_id é apenas um filtro
// opcional para relacionar a mídia a um post já existente.
routes.get("/", async (req, res) => {
  const { post_id: postId } = req.query;

  if (postId !== undefined) {
    const parsedPostId = Number(postId);
    if (!Number.isInteger(parsedPostId) || parsedPostId <= 0) {
      return res.status(400).json({ e: "post_id deve ser um inteiro positivo." });
    }
  }

  try {
    const query = postId === undefined
      ? "SELECT id, description FROM media ORDER BY id DESC"
      : "SELECT id, description FROM media WHERE post_id = ? ORDER BY id DESC";
    const parameters = postId === undefined ? [] : [Number(postId)];
    const [medias] = await pool.execute(query, parameters);

    return res.json(medias);
  } catch (error) {
    console.error("Erro ao consultar mídias:", error);
    return res.status(500).json({ e: "Não foi possível consultar as mídias." });
  }
});

export default routes;