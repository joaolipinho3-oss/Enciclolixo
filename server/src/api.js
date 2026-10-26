import pool from "./db.js";
import cors from "cors";
import express from "express";
import bcrypt from 'bcrypt'

/* Importei o modulo express e o módulo cors e 
criamos uma aplicação express que escuta na porta 3000.
O cors é usado para permitir que o front-end
acesse a api sem problemas de CORS.*/

const aplication = express();
aplication.use(cors());
aplication.use(express.json());

aplication.listen(3000, () => {
  console.log("Servidor rodando na porta 3000");
});


//Rota de teste para verificar se a API está funcionando corretamente.
aplication.get("/", (req, res) => {
  res.send("API funcionando corretamente!");
});

//Rota de teste para verificar se a API está funcionando corretamente.
aplication.get("/teste", (req, res) => {
  res.send("API funcionando corretamente!");
});

aplication.get("/usuarios", async (req, res) => {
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

aplication.post("/usuarios", async (req, res) => {
  const body = req.body;
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return res.status(400).json({ error: "Envie os dados do usuário em JSON." });
  }

  const username = body.username ?? body.userName ?? body.usuario ?? body.name ?? body.nome;
  const email = body.email;
  const password = body.password ?? body.senha;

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

  try {
    const senhaHash = await bcrypt.hash(password, 12);
    const usernameNormalized = username.trim();
    const emailNormalizado = email.trim().toLowerCase();
    const [result] = await pool.execute(
      "INSERT INTO users (username, email, senha_hash) VALUES (?, ?, ?)",
      [usernameNormalized, emailNormalizado, senhaHash]
    );

    return res.status(201).json({
      id: result.insertId,
      username: usernameNormalized,
      email: emailNormalizado
    });
  } catch (e) {
    if (e.code === "ER_DUP_ENTRY") {
      return res.status(409).json({ error: "Este nome de usuário ou email já está cadastrado." });
    }

    console.error("Erro ao cadastrar usuário:", e);
    return res.status(500).json({ error: "Não foi possível cadastrar o usuário." });
  }
});

//Rota de medias, template que retorna todas as medias cadastradas no arquivo medias.json
import medias from '../userDataTest/medias.json' with { type: 'json' };

aplication.get("/medias", (req, res) => {
  res.json(medias)
})

// Rota de adicionar medias na página index.html, template que adiciona uma media ao arquivo medias.json.
// Futuramente, essa rota pode ser substituída por uma consulta ao banco de dados para adicionar uma media cadastrada.

aplication.post("/medias", (req, res) => {
  const { id, title, description, url } = req.body;
  const newMedia = { id, title, description, url };
  medias.push(newMedia);
  res.json(newMedia);
});
