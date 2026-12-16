import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { Router } from "express";
import pool from "../config/db.js";

const routes = Router();
const authCookieName = "enciclolixo_token";
const tokenLifetime = "1d";

function getJwtSecret() {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error("JWT_SECRET não foi configurada.");
  }
  return secret;
}

function getUserData(user) {
  return {
    id: user.id,
    username: user.username,
    email: user.email,
    bio: user.bio,
    profile_photo: user.profile_photo,
    role: user.role
  };
}

function readCookie(request, name) {
  const cookies = request.headers.cookie?.split(";") ?? [];
  const cookie = cookies.find((item) => item.trim().startsWith(`${name}=`));
  if (!cookie) {
    return null;
  }

  try {
    return decodeURIComponent(cookie.trim().slice(name.length + 1));
  } catch {
    return null;
  }
}

// POST /login
routes.post("/login", async (req, res) => {
  const body = req.body;
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return res.status(400).json({ e: "Envie email e senha em JSON." });
  }

  const email = body.email;
  const senha = body.senha ?? body.password;
  if (typeof email !== "string" || !email.trim()) {
    return res.status(400).json({ e: "Preencha com o seu email." });
  }
  if (typeof senha !== "string" || !senha) {
    return res.status(400).json({ e: "Preencha com a sua senha." });
  }

  try {
    const [users] = await pool.execute(
      "SELECT id, username, email, bio, profile_photo, role, senha_hash FROM users WHERE email = ? LIMIT 1",
      [email.trim().toLowerCase()]
    );

    if (users.length === 0 || !(await bcrypt.compare(senha, users[0].senha_hash))) {
      return res.status(401).json({ e: "Email ou senha inválidos." });
    }

    const user = getUserData(users[0]);
    const token = jwt.sign({ sub: String(user.id) }, getJwtSecret(), {
      expiresIn: tokenLifetime
    });

    res.cookie(authCookieName, token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      maxAge: 24 * 60 * 60 * 1000,
      path: "/"
    });
    return res.json(user);
  } catch (error) {
    console.error("Erro ao realizar login:", error);
    return res.status(500).json({ e: "Não foi possível realizar o login." });
  }
});

// GET /me
routes.get("/me", async (req, res) => {
  const token = readCookie(req, authCookieName);
  if (!token) {
    return res
      .status(401)
      .json({ e: "Usuário não autenticado.", code: "UNAUTHENTICATED" });
  }

  try {
    const payload = jwt.verify(token, getJwtSecret());
    if (typeof payload !== "object" || typeof payload.sub !== "string") {
      return res
        .status(401)
        .json({ e: "Sessão inválida.", code: "INVALID_SESSION" });
    }

    const [users] = await pool.execute(
      "SELECT id, username, email, bio, profile_photo, role FROM users WHERE id = ? LIMIT 1",
      [payload.sub]
    );

    if (users.length === 0) {
      return res
        .status(401)
        .json({ e: "Usuário não encontrado.", code: "INVALID_SESSION" });
    }

    return res.json(getUserData(users[0]));
  } catch (error) {
    if (error.name === "TokenExpiredError" || error.name === "JsonWebTokenError") {
      return res
        .status(401)
        .json({ e: "Sessão inválida ou expirada.", code: "INVALID_SESSION" });
    }

    console.error("Erro ao consultar sessão:", error);
    return res.status(500).json({ e: "Não foi possível consultar a sessão." });
  }
});

// POST /logout
routes.post("/logout", (_req, res) => {
  res.clearCookie(authCookieName, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/"
  });

  return res.status(204).send();
});

export default routes;
