import { Router } from "express";
import multer from "multer";
import { v2 as cloudinary } from "cloudinary";
import pool from "../config/db.js";
import {
  protectRoute,
  requireModerator,
} from "../../middleware/routesProtector.js";

const routes = Router();
cloudinary.config({
  cloud_name: process.env.CLOUD_NAME,
  api_key: process.env.API_KEY,
  api_secret: process.env.API_SECRETE || process.env.API_SECRET,
});

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 50 * 1024 * 1024 },
  fileFilter: (_request, file, callback) => {
    const allowed =
      file.mimetype.startsWith("image/") || file.mimetype.startsWith("video/");
    callback(
      allowed ? null : new Error("Envie uma imagem ou um vídeo válido."),
      allowed,
    );
  },
});

function uploadToCloudinary(file) {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder: "enciclolixo/media",
        resource_type: "auto",
      },
      (error, result) => {
        if (error) {
          reject(error);
          return;
        }
        resolve(result);
      },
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
    invalidate: true,
  });
}

function parseUpload(request, response, next) {
  upload.single("media")(request, response, (error) => {
    if (!error) {
      next();
      return;
    }

    if (
      error instanceof multer.MulterError &&
      error.code === "LIMIT_FILE_SIZE"
    ) {
      return response
        .status(400)
        .json({ e: "O arquivo deve ter no máximo 50 MB." });
    }

    return response.status(400).json({
      e: error.message || "Não foi possível receber o arquivo.",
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
    [postId, userId],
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
    [mediaId, userId],
  );
  return medias[0] ?? null;
}
cloudinary.config({
  cloud_name: process.env.CLOUD_NAME,
  api_key: process.env.API_KEY,
  api_secret: process.env.API_SECRETE || process.env.API_SECRET,
});

// GET /medias
routes.get("/", async (request, response) => {
  const { post_id: postId } = request.query;
  routes.get("/", async (request, response) => {
    const { post_id: postId } = request.query;

    if (postId !== undefined) {
      const parsedPostId = Number(postId);
      if (!Number.isInteger(parsedPostId) || parsedPostId <= 0) {
        return response
          .status(400)
          .json({ e: "post_id deve ser um inteiro positivo." });
        return response
          .status(400)
          .json({ e: "post_id deve ser um inteiro positivo." });
      }
    }

    try {
      const query =
        postId === undefined
          ? "SELECT id, post_id, url, media_type, status FROM media WHERE status = 'approved' ORDER BY id DESC"
          : "SELECT id, post_id, url, media_type, status FROM media WHERE post_id = ? AND status = 'approved' ORDER BY id DESC";
      const parameters = postId === undefined ? [] : [Number(postId)];
      const [medias] = await pool.execute(query, parameters);
      return response.json(medias);
      return response.json(medias);
    } catch (error) {
      console.error("Erro ao consultar mídias:", error);
      return response
        .status(500)
        .json({ e: "Não foi possível consultar as mídias." });
      return response
        .status(500)
        .json({ e: "Não foi possível consultar as mídias." });
    }
  });
});

// GET /medias/pending
routes.get(
  "/pending",
  protectRoute,
  requireModerator,
  async (_request, response) => {
    try {
      const [medias] = await pool.execute(
        `SELECT media.id, media.post_id, media.url, media.media_type, media.status,
              posts.title, users.username AS author_name
       FROM media
       INNER JOIN posts ON posts.id = media.post_id
       INNER JOIN users ON users.id = posts.author
       WHERE media.status = 'pending'
       ORDER BY media.id ASC`,
      );
      return response.json(medias);
    } catch (error) {
      console.error("Erro ao consultar mídias pendentes:", error);
      return response
        .status(500)
        .json({ e: "Não foi possível consultar as mídias pendentes." });
    }
  },
);

// POST /medias
routes.post(
  "/",
  protectRoute,
  requireModerator,
  parseUpload,
  async (request, response) => {
    const postId = Number(request.body.post_id);

    if (!Number.isInteger(postId) || postId <= 0) {
      return response
        .status(400)
        .json({ e: "post_id deve ser um inteiro positivo." });
    }
    if (!request.file) {
      return response
        .status(400)
        .json({ e: "Envie um arquivo no campo media." });
    }

    try {
      if (!(await postBelongsToUser(postId, request.user.id))) {
        return response.status(403).json({
          e: "Você só pode enviar mídia para um post seu.",
        });
      }

      const uploaded = await uploadToCloudinary(request.file);
      const mediaType = request.file.mimetype.startsWith("video/")
        ? "video"
        : "image";

      try {
        const [result] = await pool.execute(
          `INSERT INTO media (post_id, media_type, url, public_id, status)
         VALUES (?, ?, ?, ?, 'pending')`,
          [postId, mediaType, uploaded.secure_url, uploaded.public_id],
        );

        return response.status(201).json({
          id: result.insertId,
          post_id: postId,
          media_type: mediaType,
          url: uploaded.secure_url,
          status: "pending",
        });
      } catch (error) {
        await deleteFromCloudinary(uploaded.public_id, uploaded.resource_type);
        throw error;
      }
    } catch (error) {
      console.error("Erro ao salvar mídia:", error);
      return response
        .status(500)
        .json({ e: "Não foi possível salvar a mídia." });
    }
  },
);

// PUT /medias/:id/approve
routes.put(
  "/:id/approve",
  protectRoute,
  requireModerator,
  async (request, response) => {
    const mediaId = getMediaId(request, response);
    if (!mediaId) {
      return;
    }

    try {
      const [result] = await pool.execute(
        `UPDATE media
       SET status = 'approved'
       WHERE id = ? AND status = 'pending'`,
        [mediaId],
      );

      if (result.affectedRows === 0) {
        const [medias] = await pool.execute(
          "SELECT id, status FROM media WHERE id = ? LIMIT 1",
          [mediaId],
        );
        if (medias.length === 0) {
          return response.status(404).json({ e: "Mídia não encontrada." });
        }
        if (medias[0].status !== "approved") {
          return response
            .status(409)
            .json({ e: "A mídia não está pendente de aprovação." });
        }
      }

      return response.json({ id: mediaId, status: "approved" });
    } catch (error) {
      console.error("Erro ao aprovar mídia:", error);
      return response
        .status(500)
        .json({ e: "Não foi possível aprovar a mídia." });
    }
  },
);

// PUT /medias/:id
routes.put(
  "/:id",
  protectRoute,
  requireModerator,
  parseUpload,
  async (request, response) => {
    const mediaId = getMediaId(request, response);
    if (!mediaId) {
      return;
    }
    if (!request.file) {
      return response
        .status(400)
        .json({ e: "Envie um novo arquivo no campo media." });
    }

    try {
      const currentMedia = await getOwnedMedia(mediaId, request.user.id);
      if (!currentMedia) {
        return response.status(404).json({ e: "Mídia não encontrada." });
      }

      const uploaded = await uploadToCloudinary(request.file);
      const mediaType = request.file.mimetype.startsWith("video/")
        ? "video"
        : "image";

      try {
        await pool.execute(
          `UPDATE media
         SET media_type = ?, url = ?, public_id = ?, status = 'pending'
         WHERE id = ?`,
          [mediaType, uploaded.secure_url, uploaded.public_id, mediaId],
        );
      } catch (error) {
        await deleteFromCloudinary(uploaded.public_id, uploaded.resource_type);
        throw error;
      }

      await deleteFromCloudinary(
        currentMedia.public_id,
        currentMedia.media_type,
      );
      return response.json({
        id: mediaId,
        post_id: currentMedia.post_id,
        media_type: mediaType,
        url: uploaded.secure_url,
        status: "pending",
      });
    } catch (error) {
      console.error("Erro ao atualizar mídia:", error);
      return response
        .status(500)
        .json({ e: "Não foi possível atualizar a mídia." });
    }
  },
);

// DELETE /medias/:id
routes.delete(
  "/:id",
  protectRoute,
  requireModerator,
  async (request, response) => {
    const mediaId = getMediaId(request, response);
    if (!mediaId) {
      return;
    }

    try {
      const media = await getOwnedMedia(mediaId, request.user.id);
      if (!media) {
        return response.status(404).json({ e: "Mídia não encontrada." });
      }

      await pool.execute("DELETE FROM media WHERE id = ?", [mediaId]);
      await deleteFromCloudinary(media.public_id, media.media_type);
      return response.status(204).send();
    } catch (error) {
      console.error("Erro ao excluir mídia:", error);
      return response
        .status(500)
        .json({ e: "Não foi possível excluir a mídia." });
    }
  },
);

export default routes;
