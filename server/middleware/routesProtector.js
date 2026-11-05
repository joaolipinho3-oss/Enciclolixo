current_file_path: server/middleware/routesProtector.js
import jwt from "jsonwebtoken";
import pool from "../src/config/db.js";

const authCookieName = "enciclolixo_token";

function getJwtSecret() {
  const secret = process.env.JWT_SECRET;

  if (!secret) {
    throw new Error("JWT_SECRET não foi configurada.");
  }

  return secret;
}

export async function protectRoute(req, res, next) {
  const token = req.cookies?.[authCookieName];

  if (!token) {
    return res.status(401).json({
      e: "Usuário não autenticado."
    });
  }

  let payload;

  try {
    payload = jwt.verify(token, getJwtSecret(), {
      algorithms: ["HS256"]
    });
  } catch (error) {
    if (
      error.name === "TokenExpiredError" ||
      error.name === "JsonWebTokenError" ||
      error.name === "NotBeforeError"
    ) {
      return res.status(401).json({
        e: "Token inválido ou expirado."
      });
    }

    console.error("Erro ao validar JWT:", error);

    return res.status(500).json({
      e: "Não foi possível validar a sessão."
    });
  }

  if (
    typeof payload !== "object" ||
    payload === null ||
    typeof payload.sub !== "string"
  ) {
    return res.status(401).json({
      e: "Sessão inválida."
    });
  }

  const userId = Number(payload.sub);

  if (!Number.isInteger(userId) || userId <= 0) {
    return res.status(401).json({
      e: "Sessão inválida."
    });
  }

  try {
    const [users] = await pool.execute(
      `SELECT id, username, email, bio, profile_photo
       FROM users
       WHERE id = ?
       LIMIT 1`,
      [userId]
    );

    if (users.length === 0) {
      return res.status(401).json({
        e: "Usuário não encontrado."
      });
    }

    req.user = users[0];

    return next();
  } catch (error) {
    console.error("Erro ao consultar usuário autenticado:", error);

    return res.status(500).json({
      e: "Não foi possível validar o usuário."
    });
  }
}