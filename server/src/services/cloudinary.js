import { randomUUID } from "node:crypto";
import { v2 as cloudinary } from "cloudinary";
import jwt from "jsonwebtoken";

cloudinary.config({
  cloud_name: process.env.CLOUD_NAME,
  api_key: process.env.API_KEY,
  api_secret: process.env.API_SECRETE || process.env.API_SECRET,
});

export function uploadToCloudinary(
  file,
  { folder = "enciclolixo/media", resourceType = "auto" } = {},
) {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder,
        resource_type: resourceType,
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

export function createSignedUploadIntent({
  userId,
  purpose,
  resourceType,
  postId,
  mediaId,
}) {
  const { api_key: apiKey, api_secret: apiSecret, cloud_name: cloudName } =
    cloudinary.config();
  const jwtSecret = process.env.JWT_SECRET;
  const preset =
    purpose === "media"
      ? process.env.CLOUDINARY_MEDIA_UPLOAD_PRESET
      : process.env.CLOUDINARY_PROFILE_UPLOAD_PRESET;

  if (!apiKey || !apiSecret || !cloudName || !jwtSecret || !preset) {
    const error = new Error("Cloudinary ou JWT não está configurado.");
    error.code = "UPLOAD_CONFIGURATION_MISSING";
    throw error;
  }

  if (
    !Number.isInteger(Number(userId)) ||
    Number(userId) <= 0 ||
    !["media", "profile"].includes(purpose) ||
    (purpose === "profile" && resourceType !== "image") ||
    (purpose === "media" && !["image", "video"].includes(resourceType))
  ) {
    const error = new Error("Parâmetros de upload inválidos.");
    error.code = "INVALID_UPLOAD_INTENT";
    throw error;
  }

  const timestamp = Math.floor(Date.now() / 1000);
  const publicId = `enciclolixo/${purpose === "profile" ? "profiles" : "media"}/${userId}/${randomUUID()}`;
  const signedParams = {
    timestamp,
    public_id: publicId,
    upload_preset: preset,
    overwrite: false,
  };
  const signature = cloudinary.utils.api_sign_request(
    signedParams,
    apiSecret,
  );
  const uploadToken = jwt.sign(
    {
      sub: String(userId),
      purpose,
      public_id: publicId,
      resource_type: resourceType,
      post_id: postId === undefined ? null : String(postId),
      media_id: mediaId === undefined ? null : String(mediaId),
      max_bytes: purpose === "profile" ? 5 * 1024 * 1024 : 50 * 1024 * 1024,
    },
    jwtSecret,
    {
      algorithm: "HS256",
      audience: "cloudinary-upload",
      expiresIn: "10m",
    },
  );

  return {
    api_key: apiKey,
    cloud_name: cloudName,
    upload_url: `https://api.cloudinary.com/v1_1/${encodeURIComponent(cloudName)}/${resourceType}/upload`,
    timestamp,
    public_id: publicId,
    upload_preset: preset,
    overwrite: false,
    signature,
    upload_token: uploadToken,
    resource_type: resourceType,
  };
}

export function verifySignedUploadIntent(token, expected) {
  let claims;
  try {
    claims = jwt.verify(token, process.env.JWT_SECRET, {
      algorithms: ["HS256"],
      audience: "cloudinary-upload",
    });
  } catch {
    const error = new Error("Autorização de upload inválida ou expirada.");
    error.code = "INVALID_UPLOAD_TICKET";
    throw error;
  }

  const expectedPostId =
    expected.postId === undefined ? null : String(expected.postId);
  const expectedMediaId =
    expected.mediaId === undefined ? null : String(expected.mediaId);
  if (
    typeof claims !== "object" ||
    claims === null ||
    claims.sub !== String(expected.userId) ||
    claims.purpose !== expected.purpose ||
    claims.post_id !== expectedPostId ||
    claims.media_id !== expectedMediaId
  ) {
    const error = new Error("Autorização de upload inválida ou expirada.");
    error.code = "INVALID_UPLOAD_TICKET";
    throw error;
  }

  return claims;
}

export function getUploadedCloudinaryAsset(publicId, resourceType) {
  return cloudinary.api.resource(publicId, {
    resource_type: resourceType,
    type: "upload",
  });
}

export function deleteFromCloudinary(publicId, resourceType) {
  if (!publicId) {
    return Promise.resolve();
  }

  return cloudinary.uploader.destroy(publicId, {
    resource_type: resourceType,
    invalidate: true,
  });
}
