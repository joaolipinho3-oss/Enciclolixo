import pool from "../config/db.js";
import bcrypt from 'bcrypt'
import { Router } from "express";
import multer from "multer";
import path from "node:path";
import fs from "node:fs";
import { fileURLToPath } from "node:url";
import {
  protectRoute,
  requireOwner,
  requireRootModerator,
} from "../../middleware/routesProtector.js";
import {
  createSignedUploadIntent,
  deleteFromCloudinary,
  getUploadedCloudinaryAsset,
  uploadToCloudinary,
  verifySignedUploadIntent,
} from "../services/cloudinary.js";

const routes = Router();
const photosDirectory = fileURLToPath(new URL("../../../public/Photos", import.meta.url));

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_req, file, callback) => {
    const allowedTypes = ["image/jpeg", "image/png", "image/webp"];
    if (!allowedTypes.includes(file.mimetype)) {
      const error = new Error("Envie uma imagem JPG, PNG ou WebP.");
      error.code = "UNSUPPORTED_PROFILE_PHOTO";
      callback(error);
      return;
    }
    callback(null, true);
  }
});

function parseProfilePhotoUpload(req, res, next) {
  upload.single("photo")(req, res, (error) => {
    if (!error) {
      next();
      return;
    }

    if (error instanceof multer.MulterError && error.code === "LIMIT_FILE_SIZE") {
      return res.status(400).json({ e: "A imagem deve ter no máximo 5 MB." });
    }

    if (error instanceof multer.MulterError || error.code === "UNSUPPORTED_PROFILE_PHOTO") {
      return res.status(400).json({ e: error.message });
    }

    console.error("Erro ao receber foto de perfil:", error);
    return res.status(500).json({ e: "Não foi possível receber a imagem." });
  });
}

function getManagedPhotoFile(photoUrl) {
  if (
    typeof photoUrl !== "string" ||
    (!photoUrl.startsWith("/Photos/") &&
      !photoUrl.startsWith("/public/Photos/"))
  ) {
    return null;
  }

  const filename = path.basename(photoUrl);
  return filename ? path.join(photosDirectory, filename) : null;
}

function removeManagedPhoto(photoUrl) {
  if (process.env.VERCEL) {
    return;
  }

  const photoFile = getManagedPhotoFile(photoUrl);
  if (photoFile && fs.existsSync(photoFile)) {
    fs.unlinkSync(photoFile);
  }
}

function createProfileUploadError(code, message) {
  const error = new Error(message);
  error.code = code;
  return error;
}

async function getVerifiedProfileUpload(token, userId) {
  const intent = verifySignedUploadIntent(token, {
    userId,
    purpose: "profile",
  });
  const uploaded = await getUploadedCloudinaryAsset(
    intent.public_id,
    intent.resource_type,
  );
  if (
    uploaded.public_id !== intent.public_id ||
    uploaded.resource_type !== "image" ||
    !uploaded.secure_url ||
    !Number.isSafeInteger(uploaded.bytes) ||
    uploaded.bytes <= 0
  ) {
    throw createProfileUploadError(
      "INVALID_CLOUDINARY_ASSET",
      "Os dados enviados pelo Cloudinary são inválidos.",
    );
  }

  if (uploaded.bytes > intent.max_bytes) {
    await removeCloudinaryPhoto(uploaded.public_id);
    throw createProfileUploadError(
      "UPLOAD_FILE_TOO_LARGE",
      "A imagem deve ter no máximo 5 MB.",
    );
  }

  if (!["jpg", "jpeg", "png", "webp"].includes(uploaded.format)) {
    await removeCloudinaryPhoto(uploaded.public_id);
    throw createProfileUploadError(
      "UNSUPPORTED_PROFILE_PHOTO",
      "Envie uma imagem JPG, PNG ou WebP.",
    );
  }

  return uploaded;
}

async function removeCloudinaryPhoto(publicId) {
  if (!publicId) {
    return;
  }

  const result = await deleteFromCloudinary(publicId, "image");
  if (result && !["ok", "not found"].includes(result.result)) {
    throw new Error(`Cloudinary não confirmou a remoção: ${result.result}`);
  }
}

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

// GET /usuarios/admin
// Lista contas para a ferramenta restrita de gestão de papéis.
routes.get("/admin", protectRoute, requireRootModerator, async (req, res) => {
  const search =
    typeof req.query.q === "string" ? req.query.q.trim() : "";
  if (search.length > 100) {
    return res.status(400).json({ e: "A busca deve ter até 100 caracteres." });
  }

  try {
    const searchPattern = `%${search}%`;
    const [users] = await pool.execute(
      `SELECT id, username, email, role
       FROM users
       WHERE (? = '' OR username LIKE ? OR email LIKE ?)
       ORDER BY username ASC
       LIMIT 100`,
      [search, searchPattern, searchPattern],
    );
    return res.json(users);
  } catch (error) {
    console.error("Erro ao listar usuários para gestão de papéis:", error);
    return res.status(500).json({
      e: "Não foi possível carregar os usuários.",
    });
  }
});

// PUT /usuarios/admin/:id/role
// Somente a conta root pode definir papéis de usuário ou moderador.
routes.put(
  "/admin/:id/role",
  protectRoute,
  requireRootModerator,
  async (req, res) => {
    const userId = Number(req.params.id);
    const role = req.body?.role;

    if (!Number.isInteger(userId) || userId <= 0) {
      return res.status(400).json({ e: "ID de usuário inválido." });
    }
    if (!["user", "moderator"].includes(role)) {
      return res.status(400).json({
        e: "Escolha o papel user ou moderator.",
      });
    }
    if (userId === Number(req.user.id)) {
      return res.status(403).json({
        e: "A role da conta root não pode ser alterada por esta ferramenta.",
      });
    }

    try {
      const [users] = await pool.execute(
        "SELECT id, username, role FROM users WHERE id = ? LIMIT 1",
        [userId],
      );
      if (users.length === 0) {
        return res.status(404).json({ e: "Usuário não encontrado." });
      }
      if (users[0].role === "root") {
        return res.status(403).json({
          e: "A role da conta root só pode ser definida pelo bootstrap.",
        });
      }

      await pool.execute("UPDATE users SET role = ? WHERE id = ?", [
        role,
        userId,
      ]);
      return res.json({
        id: users[0].id,
        username: users[0].username,
        role,
      });
    } catch (error) {
      console.error("Erro ao atualizar papel do usuário:", error);
      return res.status(500).json({
        e: "Não foi possível atualizar o papel do usuário.",
      });
    }
  },
);

// GET /usuarios/:id
// Busca os dados públicos de um usuário pelo ID informado na URL.
routes.get("/:id",  async (req, res) => {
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
      profile_photo: null,
      role: "user"
    });
  } catch (e) {
    if (e.code === "ER_DUP_ENTRY") {
      return res.status(409).json({ e: "Este nome de usuário ou email já está cadastrado." });
    }

    console.error("Erro ao cadastrar usuário:", e);
    return res.status(500).json({ e: "Não foi possível cadastrar o usuário." });
  }
});

// PUT /usuarios/me/username
// Atualiza o nome do usuário autenticado sem confiar em um ID enviado pelo cliente.
routes.put("/me/username", protectRoute, async (req, res) => {
  const username = req.body?.username;

  if (
    typeof username !== "string" ||
    !/^[A-Za-z0-9._-]{3,24}$/.test(username.trim())
  ) {
    return res.status(400).json({
      e: "O nome deve ter de 3 a 24 caracteres e usar apenas letras, números, ponto, hífen ou sublinhado."
    });
  }

  const normalizedUsername = username.trim();

  try {
    const [existingUsers] = await pool.execute(
      "SELECT id FROM users WHERE username = ? AND id <> ? LIMIT 1",
      [normalizedUsername, req.user.id]
    );

    if (existingUsers.length > 0) {
      return res.status(409).json({
        e: "Este nome de usuário já está em uso."
      });
    }

    const [result] = await pool.execute(
      "UPDATE users SET username = ? WHERE id = ?",
      [normalizedUsername, req.user.id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        e: "Usuário não encontrado."
      });
    }

    return res.json({
      username: normalizedUsername
    });
  } catch (error) {
    if (error.code === "ER_DUP_ENTRY") {
      return res.status(409).json({
        e: "Este nome de usuário já está em uso."
      });
    }

    console.error("Erro ao atualizar nome de usuário:", error);
    return res.status(500).json({
      e: "Não foi possível atualizar o nome de usuário."
    });
  }
});


// POST /usuarios/me/photo/upload-signature
// Gera uma autorização curta para upload direto e autenticado ao Cloudinary.
routes.post(
  "/me/photo/upload-signature",
  protectRoute,
  (req, res) => {
    try {
      return res.json(
        createSignedUploadIntent({
          userId: req.user.id,
          purpose: "profile",
          resourceType: "image",
        }),
      );
    } catch (error) {
      if (error.code === "UPLOAD_CONFIGURATION_MISSING") {
        return res.status(503).json({
          e: "O envio direto de fotos não está configurado.",
        });
      }
      console.error("Erro ao gerar assinatura para foto de perfil:", error);
      return res
        .status(500)
        .json({ e: "Não foi possível preparar o envio da foto." });
    }
  },
);

// PUT /usuarios/me/photo
// Atualiza a foto de perfil usando uma autorização de upload ou multipart legado.
routes.put(
  "/me/photo",
  protectRoute,
  parseProfilePhotoUpload,
  async (req, res) => {
    if (
      !req.file &&
      typeof req.body?.upload_token !== "string"
    ) {
      return res.status(400).json({
        e: "Envie uma imagem ou uma autorização de upload válida.",
      });
    }

    let uploadedPhoto;
    if (req.file) {
      try {
        uploadedPhoto = await uploadToCloudinary(req.file, {
          folder: "enciclolixo/profiles",
          resourceType: "image",
        });
      } catch (error) {
        console.error("Erro ao enviar foto de perfil ao Cloudinary:", error);
        return res.status(500).json({ e: "Não foi possível enviar a foto." });
      }
    } else {
      try {
        uploadedPhoto = await getVerifiedProfileUpload(
          req.body.upload_token,
          req.user.id,
        );
      } catch (error) {
        if (error.code === "INVALID_UPLOAD_TICKET") {
          return res.status(400).json({ e: error.message });
        }
        if (error.code === "UPLOAD_FILE_TOO_LARGE") {
          return res.status(413).json({ e: error.message });
        }
        if (error.code === "UNSUPPORTED_PROFILE_PHOTO") {
          return res.status(415).json({ e: error.message });
        }
        if (error.http_code === 404) {
          return res.status(409).json({
            e: "A foto enviada não foi encontrada no Cloudinary.",
          });
        }
        console.error("Erro ao validar foto de perfil no Cloudinary:", error);
        return res
          .status(error.code === "INVALID_CLOUDINARY_ASSET" ? 502 : 500)
          .json({ e: "Não foi possível validar a foto enviada." });
      }
    }

    if (!uploadedPhoto?.secure_url || !uploadedPhoto.public_id) {
      try {
        await removeCloudinaryPhoto(uploadedPhoto?.public_id);
      } catch (error) {
        console.error("Não foi possível remover o upload incompleto:", error);
      }
      return res.status(500).json({ e: "O Cloudinary não retornou os dados da foto." });
    }

    try {
      const [result] = await pool.execute(
        `UPDATE users
         SET profile_photo = ?, profile_photo_public_id = ?
         WHERE id = ?`,
        [uploadedPhoto.secure_url, uploadedPhoto.public_id, req.user.id],
      );

      if (result.affectedRows === 0) {
        try {
          await removeCloudinaryPhoto(uploadedPhoto.public_id);
        } catch (cleanupError) {
          console.error("Não foi possível remover a foto enviada:", cleanupError);
        }
        return res.status(404).json({ e: "Usuário não encontrado." });
      }
    } catch (error) {
      try {
        await removeCloudinaryPhoto(uploadedPhoto.public_id);
      } catch (cleanupError) {
        console.error("Não foi possível remover a foto enviada após falha:", cleanupError);
      }
      console.error("Erro ao atualizar foto do usuário:", error);
      return res.status(500).json({ e: "Não foi possível atualizar a foto." });
    }

    const warnings = [];
    if (req.user.profile_photo_public_id !== uploadedPhoto.public_id) {
      try {
        await removeCloudinaryPhoto(req.user.profile_photo_public_id);
      } catch (error) {
        console.error(
          "Foto atualizada, mas não foi possível remover a foto anterior do Cloudinary:",
          error,
        );
        warnings.push("Não foi possível remover a foto anterior do Cloudinary.");
      }
    }
    try {
      removeManagedPhoto(req.user.profile_photo);
    } catch (error) {
      console.error("Foto atualizada, mas não foi possível remover a foto anterior:", error);
      warnings.push("Não foi possível remover a foto local anterior.");
    }

    return res.json({
      profile_photo: uploadedPhoto.secure_url,
      ...(warnings.length
        ? { warning: `A foto foi atualizada. ${warnings.join(" ")}` }
        : {})
    });
  }
);

// DELETE /usuarios/:id
// Exclui a conta autenticada e remove sua foto remota ou local legada.
routes.delete("/:id", protectRoute, requireOwner, async (req, res) => {
  try {
    const [result] = await pool.execute(
      "DELETE FROM users WHERE id = ?",
      [req.user.id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ e: "Usuário não encontrado." });
    }
  } catch (error) {
    console.error("Erro ao excluir usuário:", error);
    return res.status(500).json({ e: "Não foi possível excluir o usuário." });
  }

  const warnings = [];
  try {
    await removeCloudinaryPhoto(req.user.profile_photo_public_id);
  } catch (error) {
    console.error("Conta excluída, mas não foi possível remover a foto do Cloudinary:", error);
    warnings.push("Não foi possível remover a foto do Cloudinary.");
  }
  try {
    removeManagedPhoto(req.user.profile_photo);
  } catch (error) {
    console.error("Conta excluída, mas não foi possível remover a foto:", error);
    warnings.push("Não foi possível remover a foto local anterior.");
  }

  return res.json({
    message: "Usuário excluído com sucesso.",
    ...(warnings.length
      ? { warning: `A conta foi excluída. ${warnings.join(" ")}` }
      : {})
  });
});

// PUT /usuarios/me/bio
// Atualiza a bio do usuário autenticado usando session cookie.
routes.put("/me/bio", protectRoute, async (req, res) => {
  const bio = req.body?.bio;

  if (typeof bio !== "string" || bio.trim().length > 1000) {
    return res.status(400).json({
      e: "A bio deve ter no máximo 1000 caracteres."
    });
  }

  try {
    await pool.execute(
      "UPDATE users SET bio = ? WHERE id = ?",
      [bio.trim(), req.user.id]
    );

    return res.json({
      bio: bio.trim()
    });
  } catch (error) {
    console.error("Erro ao atualizar bio:", error);
    return res.status(500).json({
      e: "Não foi possível atualizar a bio."
    });
  }
});

export default routes;