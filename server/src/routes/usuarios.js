import pool from "../config/db.js";
import bcrypt from 'bcrypt'
import { Router } from "express";
import multer from "multer";
import path from "node:path";
import fs from "node:fs";
import { fileURLToPath } from "node:url";
import { randomUUID } from "node:crypto";

const routes = Router();
const photosDirectory = fileURLToPath(new URL("../../../public/Photos", import.meta.url));
fs.mkdirSync(photosDirectory, { recursive: true });

const upload = multer({
  storage: multer.diskStorage({
    destination: photosDirectory,
    filename: (_req, file, callback) => {
      callback(null, `${randomUUID()}${path.extname(file.originalname).toLowerCase()}`);
    }
  }),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_req, file, callback) => {
    const allowedTypes = ["image/jpeg", "image/png", "image/webp"];
    callback(null, allowedTypes.includes(file.mimetype));
  }
});

// GET /usuarios
// Lista os usuários cadastrados sem enviar as senhas.
routes.get("/", async (req, res) => {
  try {
    const [users] = await pool.execute(
      "SELECT id, username, email, profile_photo FROM users"
    );
    return res.json(users);
  } catch (e) {
    console.error("Erro ao consultar usuários:", e);
    return res.status(500).json({ e: "Não foi possível consultar os usuários." });
  }
});

// GET /usuarios/:id
// Busca os dados públicos de um usuário pelo ID informado na URL.
routes.get("/:id", async (req, res) => {
  try {
        const [users] = await pool.execute(
          "SELECT id, username, email, bio, profile_photo FROM users WHERE id = ?",
          [req.params.id]
        );

        if (users.length === 0) {
          return res.status(404).json({ e: "Usuário não encontrado." });
        }

        return res.json(users[0]);
      } catch (e) {
        console.error("Houve um erro ao buscar usuário: ", e)
        return res.status(500).json({ e: "Não foi possível consultar o usuário." });
      }
});

// POST /usuarios
// Cadastra um novo usuário e salva a senha usando um hash do bcrypt.
routes.post("/", async (req, res) => {
  const body = req.body;
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return res.status(400).json({ e: "Envie os dados do usuário em JSON." });
  }
  // Aceita os nomes usados pelo formulário e normaliza os dados antes de salvar.
  const username = body.username ?? body.userName ?? body.usuario ?? body.name ?? body.nome;
  const email = body.email;
  const password = body.password ?? body.senha;
  const bio = body.bio ?? "";

  if (typeof username !== "string" || !username.trim() || username.trim().length > 40) {
    return res.status(400).json({ e: "Nome de usuário é obrigatório e deve ter até 40 caracteres." });
  }
  if (
    typeof email !== "string" ||
    email.trim().length > 255 ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
  ) {
    return res.status(400).json({ e: "Informe um email válido." });
  }
  if (typeof password !== "string" || !password || password.length > 1024) {
    return res.status(400).json({ e: "Senha é obrigatória e deve ter até 1024 caracteres." });
  }
  if (typeof bio !== "string" || bio.length > 1000) {
    return res.status(400).json({ e: "A bio deve ter até 1000 caracteres." });
  }

  try {
    const senhaHash = await bcrypt.hash(password, 12);
    const usernameNormalized = username.trim();
    const emailNormalizado = email.trim().toLowerCase();
    const bioNormalizada = bio.trim();
    const [resultado] = await pool.execute(
      "INSERT INTO users (username, email, bio, senha_hash) VALUES (?, ?, ?, ?)",
      [usernameNormalized, emailNormalizado, bioNormalizada, senhaHash]
    );
    return res.status(201).json({
      id: resultado.insertId,
      username: usernameNormalized,
      email: emailNormalizado,
      bio: bioNormalizada,
      profile_photo: null
    });
  } catch (e) {
    if (e.code === "ER_DUP_ENTRY") {
      return res.status(409).json({ e: "Este nome de usuário ou email já está cadastrado." });
    }

    console.error("Erro ao cadastrar usuário:", e);
    return res.status(500).json({ e: "Não foi possível cadastrar o usuário." });
  }
});

// POST /usuarios/login
// Confere email e senha e retorna apenas os dados públicos do usuário.
routes.post("/login", async (req, res) => {
  const body = req.body;
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return res.status(400).json({
      e: "Aceitamos apenas envio em JSON."
    });
  }

  const email = body.email;
  const senha = body.senha ?? body.password;

  if (typeof email !== "string" || !email.trim()) {
    return res.status(400).json({
      e: "Preencha com o seu email!"
    });
  }
  if (!senha || typeof senha !== "string") {
    return res.status(400).json({
      e: "Preencha com a sua senha"
    });
  }

  try {
    const emailNormalizado = email.trim().toLowerCase();
    const [users] = await pool.execute(
      "SELECT id, username, email, bio, profile_photo, senha_hash FROM users WHERE email = ? LIMIT 1",
      [emailNormalizado]
    );

    if (users.length === 0 || !(await bcrypt.compare(senha, users[0].senha_hash))) {
      return res.status(401).json({
         e: "Email ou senha inválidos." 
        });
    }
    const user = users[0];
    return res.json({
      id: user.id,
      username: user.username,
      email: user.email,
      bio: user.bio,
      profile_photo: user.profile_photo
    });
  } catch (e) {
    console.error("Erro ao realizar login:", e);
    return res.status(500).json({
       e: "Não foi possível realizar o login." 
      });
  }
});

// PUT /usuarios/:id/photo
// Recebe uma foto, salva o arquivo em public/Photos e guarda seu caminho no banco.
routes.put("/:id/photo", upload.single("photo"), async (req, res) => {
  const userId = Number(req.params.id);

  if (!Number.isInteger(userId) || userId <= 0) {
    return res.status(400).json({ e: "ID de usuário inválido." });
  }

  if (!req.file) {
    return res.status(400).json({ e: "Envie uma imagem JPG, PNG ou WebP." });
  }

  const photoPath = `/Photos/${req.file.filename}`;

  try {
    const [users] = await pool.execute(
      "SELECT profile_photo FROM users WHERE id = ?",
      [userId]
    );

    if (users.length === 0) {
      fs.unlinkSync(req.file.path);
      return res.status(404).json({ e: "Usuário não encontrado." });
    }

    await pool.execute(
      "UPDATE users SET profile_photo = ? WHERE id = ?",
      [photoPath, userId]
    );

    const previousPhoto = users[0].profile_photo;
    if (previousPhoto) {
      const previousFile = path.join(photosDirectory, path.basename(previousPhoto));
      if (fs.existsSync(previousFile)) {
        fs.unlinkSync(previousFile);
      }
    }

    return res.json({ profile_photo: photoPath });
  } catch (e) {
    if (req.file && fs.existsSync(req.file.path)) {
      fs.unlinkSync(req.file.path);
    }
    console.e("Erro ao atualizar foto do usuário:", e);
    return res.status(500).json({ e: "Não foi possível atualizar a foto." });
  }
});

// DELETE /usuarios/:id
// Exclui o usuário e remove também a foto de perfil salva no servidor.
routes.delete("/:id", async (req, res) => {
  const userId = Number(req.params.id);

  if (!Number.isInteger(userId) || userId <= 0) {
    return res.status(400).json({ e: "ID de usuário inválido." });
  }

  try {
    const [users] = await pool.execute(
      "SELECT profile_photo FROM users WHERE id = ?",
      [userId]
    );

    if (users.length === 0) {
      return res.status(404).json({ e: "Usuário não encontrado." });
    }

    await pool.execute(
      "DELETE FROM users WHERE id = ?",
      [userId]
    );

    const profilePhoto = users[0].profile_photo;
    if (profilePhoto) {
      const photoFile = path.join(photosDirectory, path.basename(profilePhoto));
      if (fs.existsSync(photoFile)) {
        fs.unlinkSync(photoFile);
      }
    }

    return res.json({ message: "Usuário excluído com sucesso." });
  } catch (e) {
    console.error("Erro ao excluir usuário:", e);
    return res.status(500).json({ e: "Não foi possível excluir o usuário." });
  }
});

//Rota de atualizar BIO, METHOD : PUT
//Atualiza a bio do usuário no db.
routes.put(`/:id/bio`, async (req, res) => {
  const userId = Number(req.params.id);
  const {bio} = req.body;

  if (!userId || userId <= 0){
    return res.status(400).json({
      e: "ID de usuário inválido."
    });
  }

  if (typeof bio !== "string" || bio.trim().length() > 1000){
    return res.status(400).json({
      e: "A bio suporta apenas textos de até 1000 caracteres."
    });
  }

  try {
    const [resultado] = await poll.execute(
      "UPDATE users SET bio = ? WHERE id = ?",
      [bio.trim(), userId]
    );
    if (result.affectedRows === 0) {
      return res.status(404).json({
        error: "Usuário não encontrado."
      });
    }
    return res.json({
      message: "Bio atualizada com sucesso.",
      bio: bio.trim()
    });
  } catch (e) {
    console.error("Erro ao atualizar bio:", error);
    return res.status(500).json({
      error: "Não foi possível atualizar a bio."
  });
}});
export default routes;