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

// GET /medias
// Lista os dados que a index.html precisa. O post_id é apenas um filtro
// opcional para relacionar a mídia a um post já existente.
routes.get("/", async (req, res) => {
  const { post_id: postId } = req.query;

  if (postId !== undefined) {
    const parsedPostId = Number(postId);
    if (!Number.isInteger(parsedPostId) || parsedPostId <= 0) {
      return res.status(400).json({ e: "post_id deve ser um inteiro positivo." });
    }
  }

  try {
    const query = postId === undefined
      ? "SELECT id, post_id, url, media_type, status FROM media ORDER BY id DESC"
      : "SELECT id, post_id, url, media_type, status FROM media WHERE post_id = ? ORDER BY id DESC";
    const parameters = postId === undefined ? [] : [Number(postId)];
    const [medias] = await pool.execute(query, parameters);

    return res.json(medias);
  } catch (error) {
    console.error("Erro ao consultar mídias:", error);
    return res.status(500).json({ e: "Não foi possível consultar as mídias." });
  }
});

//Implementação futura da rota de post enviar medias.
routes.post("/", protectRoute, async(req, res) => {
  if(!req.file){
    return res.status(400).json({
      e: "Envie um arquivo no campo de media."
    });
  }
  const {description, post_id:postID} = req.body;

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