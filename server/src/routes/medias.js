import { Router } from "express";
import multer from "multer";
import pool from "../config/db.js";
import {
  createSignedUploadIntent,
  deleteFromCloudinary,
  getUploadedCloudinaryAsset,
  uploadToCloudinary,
  verifySignedUploadIntent,
} from "../services/cloudinary.js";
import {
  protectRoute,
  requireModerator,
} from "../../middleware/routesProtector.js";

const routes = Router();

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

function getDirectMediaUpload(token, expected) {
  return verifySignedUploadIntent(token, {
    ...expected,
    purpose: "media",
  });
}

async function fetchVerifiedMediaAsset(intent) {
  const uploaded = await getUploadedCloudinaryAsset(
    intent.public_id,
    intent.resource_type,
  );
  if (
    uploaded.public_id !== intent.public_id ||
    uploaded.resource_type !== intent.resource_type ||
    !uploaded.secure_url ||
    !Number.isSafeInteger(uploaded.bytes) ||
    uploaded.bytes <= 0
  ) {
    const error = new Error("Os dados enviados pelo Cloudinary são inválidos.");
    error.code = "INVALID_CLOUDINARY_ASSET";
    throw error;
  }

  if (uploaded.bytes > intent.max_bytes) {
    await deleteFromCloudinary(uploaded.public_id, uploaded.resource_type);
    const error = new Error("O arquivo excede o tamanho permitido.");
    error.code = "UPLOAD_FILE_TOO_LARGE";
    throw error;
  }

  return uploaded;
}

function respondToDirectUploadError(response, error, operation) {
  if (error.code === "INVALID_UPLOAD_TICKET") {
    return response.status(400).json({ e: error.message });
  }
  if (error.code === "UPLOAD_FILE_TOO_LARGE") {
    return response.status(413).json({ e: error.message });
  }
  if (error.http_code === 404) {
    return response
      .status(409)
      .json({ e: "O arquivo enviado não foi encontrado no Cloudinary." });
  }

  console.error(operation, error);
  return response
    .status(error.code === "INVALID_CLOUDINARY_ASSET" ? 502 : 500)
    .json({ e: "Não foi possível validar o arquivo enviado." });
}

routes.post("/upload-signature", protectRoute, async (request, response) => {
  const postId = Number(request.body?.post_id);
  const mediaType = request.body?.media_type;
  if (
    !Number.isInteger(postId) ||
    postId <= 0 ||
    !["image", "video"].includes(mediaType)
  ) {
    return response
      .status(400)
      .json({ e: "Informe um post e um tipo de mídia válidos." });
  }

  try {
    if (!(await postBelongsToUser(postId, request.user.id))) {
      return response
        .status(403)
        .json({ e: "Você só pode enviar mídia para um post seu." });
    }

    return response.json(
      createSignedUploadIntent({
        userId: request.user.id,
        purpose: "media",
        resourceType: mediaType,
        postId,
      }),
    );
  } catch (error) {
    if (error.code === "UPLOAD_CONFIGURATION_MISSING") {
      return response.status(503).json({
        e: "O envio direto de mídias não está configurado.",
      });
    }
    console.error("Erro ao gerar assinatura de upload de mídia:", error);
    return response
      .status(500)
      .json({ e: "Não foi possível preparar o envio da mídia." });
  }
});

// GET /medias
routes.get("/", async (request, response) => {
  const { post_id: postId } = request.query;
  if (postId !== undefined) {
    const parsedPostId = Number(postId);
    if (!Number.isInteger(parsedPostId) || parsedPostId <= 0) {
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
  } catch (error) {
    console.error("Erro ao consultar mídias:", error);
    return response
      .status(500)
      .json({ e: "Não foi possível consultar as mídias." });
  }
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
              posts.title, posts.content, users.username AS author_name
       FROM media
       INNER JOIN posts ON posts.id = media.post_id
       INNER JOIN users ON users.id = posts.author
       WHERE media.status IN ('pending', 'rejected')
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
  parseUpload,
  async (request, response) => {
    const postId = Number(request.body?.post_id);

    if (!Number.isInteger(postId) || postId <= 0) {
      return response
        .status(400)
        .json({ e: "post_id deve ser um inteiro positivo." });
    }
    if (!request.file && typeof request.body?.upload_token !== "string") {
      return response
        .status(400)
        .json({ e: "Envie um arquivo ou uma autorização de upload válida." });
    }

    try {
      if (!(await postBelongsToUser(postId, request.user.id))) {
        return response.status(403).json({
          e: "Você só pode enviar mídia para um post seu.",
        });
      }

      if (!request.file) {
        const intent = getDirectMediaUpload(request.body.upload_token, {
          userId: request.user.id,
          postId,
        });
        const uploaded = await fetchVerifiedMediaAsset(intent);
        let result;
        try {
          [result] = await pool.execute(
            `INSERT INTO media (post_id, media_type, url, public_id, status)
             VALUES (?, ?, ?, ?, 'pending')`,
            [
              postId,
              intent.resource_type,
              uploaded.secure_url,
              uploaded.public_id,
            ],
          );
        } catch (error) {
          if (error.code !== "ER_DUP_ENTRY") {
            try {
              await deleteFromCloudinary(
                uploaded.public_id,
                uploaded.resource_type,
              );
            } catch (cleanupError) {
              console.error(
                "Não foi possível remover a mídia após falha ao salvar:",
                cleanupError,
              );
            }
          }
          throw error;
        }

        return response.status(201).json({
          id: result.insertId,
          post_id: postId,
          media_type: intent.resource_type,
          url: uploaded.secure_url,
          status: "pending",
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
      if (
        error.code === "INVALID_UPLOAD_TICKET" ||
        error.code === "UPLOAD_FILE_TOO_LARGE" ||
        error.code === "INVALID_CLOUDINARY_ASSET" ||
        error.http_code === 404
      ) {
        return respondToDirectUploadError(
          response,
          error,
          "Não foi possível finalizar o upload de mídia:",
        );
      }
      if (error.code === "ER_DUP_ENTRY") {
        return response
          .status(409)
          .json({ e: "Este arquivo já está associado a uma mídia." });
      }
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

// Rejeita uma mídia pendente sem excluir o post associado.
routes.delete(
  "/:id/reject",
  protectRoute,
  requireModerator,
  async (request, response) => {
    const mediaId = getMediaId(request, response);
    if (!mediaId) {
      return;
    }

    let media;
    let connection;
    let transactionOpen = false;

    try {
      connection = await pool.getConnection();
      await connection.beginTransaction();
      transactionOpen = true;

      const [medias] = await connection.execute(
        `SELECT id, public_id, media_type, status
         FROM media
         WHERE id = ?
         LIMIT 1
         FOR UPDATE`,
        [mediaId],
      );

      if (medias.length === 0) {
        await connection.rollback();
        transactionOpen = false;
        return response.status(404).json({ e: "Mídia não encontrada." });
      }

      if (!["pending", "rejected"].includes(medias[0].status)) {
        await connection.rollback();
        transactionOpen = false;
        return response
          .status(409)
          .json({ e: "A mídia não está pendente de aprovação." });
      }

      media = medias[0];
      if (media.status === "pending") {
        const [result] = await connection.execute(
          "UPDATE media SET status = 'rejected' WHERE id = ? AND status = 'pending'",
          [mediaId],
        );
        if (result.affectedRows !== 1) {
          await connection.rollback();
          transactionOpen = false;
          return response
            .status(409)
            .json({ e: "A mídia não está pendente de aprovação." });
        }
      }

      await connection.commit();
      transactionOpen = false;
    } catch (error) {
      if (transactionOpen) {
        try {
          await connection.rollback();
        } catch (rollbackError) {
          console.error("Erro ao reverter a rejeição da mídia:", rollbackError);
        }
      }

      console.error("Erro ao rejeitar mídia:", error);
      return response
        .status(500)
        .json({ e: "Não foi possível rejeitar a mídia." });
    } finally {
      connection?.release();
    }

    try {
      const deletion = await deleteFromCloudinary(
        media.public_id,
        media.media_type,
      );
      if (deletion && !["ok", "not found"].includes(deletion.result)) {
        throw new Error(`Cloudinary não confirmou a remoção: ${deletion.result}`);
      }
    } catch (error) {
      console.error("Erro ao remover mídia rejeitada do Cloudinary:", error);
      return response.status(503).json({
        e: "A rejeição foi registrada, mas não foi possível remover o arquivo. Tente novamente.",
      });
    }

    try {
      const [result] = await pool.execute(
        "DELETE FROM media WHERE id = ? AND status = 'rejected'",
        [mediaId],
      );
      if (result.affectedRows === 1) {
        return response.status(204).send();
      }

      const [remaining] = await pool.execute(
        "SELECT id, status FROM media WHERE id = ? LIMIT 1",
        [mediaId],
      );
      if (remaining.length === 0) {
        return response.status(204).send();
      }

      return response
        .status(409)
        .json({ e: "A mídia mudou durante a rejeição. Atualize a fila." });
    } catch (error) {
      console.error("Erro ao remover o registro da mídia rejeitada:", error);
      return response.status(500).json({
        e: "O arquivo foi removido, mas não foi possível limpar o registro. Tente novamente.",
      });
    }
  },
);

routes.post(
  "/:id/upload-signature",
  protectRoute,
  requireModerator,
  async (request, response) => {
    const mediaId = getMediaId(request, response);
    if (!mediaId) {
      return;
    }

    const mediaType = request.body?.media_type;
    if (!["image", "video"].includes(mediaType)) {
      return response
        .status(400)
        .json({ e: "Informe um tipo de mídia válido." });
    }

    try {
      const currentMedia = await getOwnedMedia(mediaId, request.user.id);
      if (!currentMedia) {
        return response.status(404).json({ e: "Mídia não encontrada." });
      }
      if (currentMedia.status === "rejected") {
        return response.status(409).json({
          e: "A remoção desta mídia está pendente. Tente rejeitá-la novamente.",
        });
      }

      return response.json(
        createSignedUploadIntent({
          userId: request.user.id,
          purpose: "media",
          resourceType: mediaType,
          postId: currentMedia.post_id,
          mediaId,
        }),
      );
    } catch (error) {
      if (error.code === "UPLOAD_CONFIGURATION_MISSING") {
        return response.status(503).json({
          e: "O envio direto de mídias não está configurado.",
        });
      }
      console.error("Erro ao gerar assinatura de substituição de mídia:", error);
      return response
        .status(500)
        .json({ e: "Não foi possível preparar a substituição da mídia." });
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
      if (typeof request.body?.upload_token !== "string") {
        return response
          .status(400)
          .json({ e: "Envie um arquivo ou uma autorização de upload válida." });
      }
    }

    try {
      const currentMedia = await getOwnedMedia(mediaId, request.user.id);
      if (!currentMedia) {
        return response.status(404).json({ e: "Mídia não encontrada." });
      }
      if (currentMedia.status === "rejected") {
        return response.status(409).json({
          e: "A remoção desta mídia está pendente. Tente rejeitá-la novamente.",
        });
      }

      if (!request.file) {
        const intent = getDirectMediaUpload(request.body.upload_token, {
          userId: request.user.id,
          postId: currentMedia.post_id,
          mediaId,
        });
        const uploaded = await fetchVerifiedMediaAsset(intent);
        try {
          await pool.execute(
            `UPDATE media
             SET media_type = ?, url = ?, public_id = ?, status = 'pending'
             WHERE id = ?`,
            [
              intent.resource_type,
              uploaded.secure_url,
              uploaded.public_id,
              mediaId,
            ],
          );
        } catch (error) {
          await deleteFromCloudinary(
            uploaded.public_id,
            uploaded.resource_type,
          );
          throw error;
        }

        await deleteFromCloudinary(
          currentMedia.public_id,
          currentMedia.media_type,
        );
        return response.json({
          id: mediaId,
          post_id: currentMedia.post_id,
          media_type: intent.resource_type,
          url: uploaded.secure_url,
          status: "pending",
        });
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
      if (
        error.code === "INVALID_UPLOAD_TICKET" ||
        error.code === "UPLOAD_FILE_TOO_LARGE" ||
        error.code === "INVALID_CLOUDINARY_ASSET" ||
        error.http_code === 404
      ) {
        return respondToDirectUploadError(
          response,
          error,
          "Não foi possível finalizar a substituição da mídia:",
        );
      }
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
      if (media.status === "rejected") {
        return response.status(409).json({
          e: "A remoção desta mídia está pendente. Tente rejeitá-la novamente.",
        });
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
