import { Router } from "express";
import multer from "multer";
import { v2 as cloudinary } from "cloudinary";
import pool from "../config/db.js";
import { protectRoute } from "../../middleware/routesProtector.js";

const routes = Router();
cloudinary.config({
  cloud_name: process.env.CLOUD_NAME,
  api_key: process.env.API_KEY,
  api_secret: process.env.API_SECRETE || process.env.API_SECRET
});

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 50 * 1024 * 1024 },
  fileFilter: (_request, file, callback) => {
    const allowed = file.mimetype.startsWith("image/")
      || file.mimetype.startsWith("video/");
    callback(allowed ? null : new Error("Envie uma imagem ou um vídeo válido."), allowed);
  }
});

function uploadToCloudinary(file) {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder: "enciclolixo/media",
        resource_type: "auto"
      },
      (error, result) => {
        if (error) {
          reject(error);
          return;
        }
        resolve(result);
      }
    );

    stream.end(file.buffer);
  });
}

function deleteFromCloudinary(publicId, resourceType) {
  if (!publicId) {
    return Promise.resolve();
  }

  return cloudinary.uploader.destroy(publicId, {
    resource_type: resourceType,
    invalidate: true
  });
}

function parseUpload(request, response, next) {
  upload.single("media")(request, response, (error) => {
    if (!error) {
      next();
      return;
    }

    if (error instanceof multer.MulterError && error.code === "LIMIT_FILE_SIZE") {
      return response.status(400).json({ e: "O arquivo deve ter no máximo 50 MB." });
    }

    return response.status(400).json({
      e: error.message || "Não foi possível receber o arquivo."
    });
  });
}

function getMediaId(request, response) {
  const mediaId = Number(request.params.id);
  if (!Number.isInteger(mediaId) || mediaId <= 0) {
    response.status(400).json({ e: "ID de mídia inválido." });
    return null;
  }
  return mediaId;
}

async function postBelongsToUser(postId, userId) {
  const [posts] = await pool.execute(
    "SELECT id FROM posts WHERE id = ? AND author = ? LIMIT 1",
    [postId, userId]
  );
  return posts.length > 0;
}

async function getOwnedMedia(mediaId, userId) {
  const [medias] = await pool.execute(
    `SELECT media.id, media.post_id, media.media_type, media.url, media.public_id,
            media.status
     FROM media
     INNER JOIN posts ON posts.id = media.post_id
     WHERE media.id = ? AND posts.author = ?
     LIMIT 1`,
    [mediaId, userId]
  );
  return medias[0] ?? null;
}

// GET /medias
routes.get("/", async (request, response) => {
  const { post_id: postId } = request.query;

  if (postId !== undefined) {
    const parsedPostId = Number(postId);
    if (!Number.isInteger(parsedPostId) || parsedPostId <= 0) {
      return response.status(400).json({ e: "post_id deve ser um inteiro positivo." });
    }
  }

  try {
    const query = postId === undefined
      ? "SELECT id, post_id, url, media_type, status FROM media ORDER BY id DESC"
      : "SELECT id, post_id, url, media_type, status FROM media WHERE post_id = ? ORDER BY id DESC";
    const parameters = postId === undefined ? [] : [Number(postId)];
    const [medias] = await pool.execute(query, parameters);
    return response.json(medias);
  } catch (error) {
    console.error("Erro ao consultar mídias:", error);
    return response.status(500).json({ e: "Não foi possível consultar as mídias." });
  }
});

// POST /medias

  if(typeof description !== "string" || !description.trim()){
    return res.status(400).json({
      e: "A decrição é obrigatória."
    });
  }
    const mediaType = req.file.mimetype.startsWith("video/")
      ? "video"
      : "image";
    const urlMedia = "https://https://api.cloudinary.com/v1_1/demo/image/upload";
    try {
      const [result] = await pool.execute(
        `INSERT INTO media (post_id, description, url, media_type)
        VALUE (?, ?, ?, ?)
        `, [postId ? Number(postID) : null,
          description.trim(),
          mediaType,
          urlMedia
        ]
      );

      return res.status(201).json({
        id: result.insertId,
        description: description.trim(),
      url: urlMedia,
      media_type: mediaType,
      post_id: postId ? Number(postId) : null
      });
    } catch (e) {
      console.error("Erro ao salvar mídia: ", e);
      return res.status(500).json({
        e: "Não foi possível salvar midia"
      })
    }
})
export default routes;