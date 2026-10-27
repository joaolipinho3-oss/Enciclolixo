import pool from "../config/db.js";
import bcrypt from 'bcrypt'
import { Router } from "express";

const routes = Router();

    //Mostra usuários cadastrados
routes.get("/", async (req, res) => {
  try {
    const [users] = await pool.execute(
      "SELECT id, username, email FROM users"
    );
    return res.json(users);
  } catch (error) {
    console.error("Erro ao consultar usuários:", error);
    return res.status(500).json({ error: "Não foi possível consultar os usuários." });
  }
});

    //Envia os dados do usuário para salvar no db.
routes.post("/", async (req, res) => {
  const body = req.body; //O body não pode ser um array e sim JSON
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return res.status(400).json({ error: "Envie os dados do usuário em JSON." });
  }

            //Normalizando dados e verificando dados faltantes
  const username = body.username ?? body.userName ?? body.usuario ?? body.name ?? body.nome;
  const email = body.email;
  const password = body.password ?? body.senha;
  const bio = body.bio ?? "";

  if (typeof username !== "string" || !username.trim() || username.trim().length > 40) {
    return res.status(400).json({ error: "Nome de usuário é obrigatório e deve ter até 40 caracteres." });
  }
  if (
    typeof email !== "string" ||
    email.trim().length > 255 ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
  ) {
    return res.status(400).json({ error: "Informe um email válido." });
  }
  if (typeof password !== "string" || !password || password.length > 1024) {
    return res.status(400).json({ error: "Senha é obrigatória e deve ter até 1024 caracteres." });
  }
  if (typeof bio !== "string" || bio.length > 1000) {
    return res.status(400).json({ error: "A bio deve ter até 1000 caracteres." });
  }

  try { //Gerando hash de senha com bcrypt
    const senhaHash = await bcrypt.hash(password, 12);
    const usernameNormalized = username.trim();
    const emailNormalizado = email.trim().toLowerCase();
    const bioNormalizada = bio.trim();
    const [result] = await pool.execute(
      "INSERT INTO users (username, email, bio, senha_hash) VALUES (?, ?, ?, ?)",
      [usernameNormalized, emailNormalizado, bioNormalizada, senhaHash]
    );

    return res.status(201).json({ //Status de retorno positivo
      id: result.insertId,
      username: usernameNormalized,
      email: emailNormalizado,
      bio: bioNormalizada
    });
  } catch (e) { //Tratando erro de duplicidade.
    if (e.code === "ER_DUP_ENTRY") {
      return res.status(409).json({ error: "Este nome de usuário ou email já está cadastrado." });
    }

    console.error("Erro ao cadastrar usuário:", e);
    return res.status(500).json({ error: "Não foi possível cadastrar o usuário." });
  }
});

export default routes; //Exporta as rotas criadas.