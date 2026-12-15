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

// Protege as rotas que requerem autenticação, verificando o token JWT no cookie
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
      `SELECT id, username, email, bio, profile_photo,
              profile_photo_public_id, role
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

// Middleware para proteger rotas que requerem que o usuário seja o dono do recurso
export function requireOwner(req, res, next) {
  const requestedUserId = Number(req.params.id);

  if (!Number.isInteger(requestedUserId) || requestedUserId <= 0) {
    return res.status(400).json({
      e: "ID de usuário inválido."
    });
  }

  if (req.user.id !== requestedUserId) {
    return res.status(403).json({
      e: "Você não pode alterar os dados de outro usuário."
    });
  }

  return next();
}

export function requireModerator(req, res, next) {
  if (!["moderator", "root"].includes(req.user?.role)) {
    return res.status(403).json({
      e: "Apenas moderadores podem realizar esta ação."
    });
  }

  return next();
}

export function requireRootModerator(req, res, next) {
  if (req.user?.role !== "root") {
    return res.status(403).json({
      e: "Apenas a conta root pode gerenciar papéis de usuários."
    });
  }

  return next();
}