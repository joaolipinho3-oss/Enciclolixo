import assert from "node:assert/strict";
import { describe, it } from "node:test";

process.env.CLOUD_NAME = "enciclolixo-test";
process.env.API_KEY = "test-api-key";
process.env.API_SECRET = "test-api-secret";
process.env.JWT_SECRET = "test-jwt-secret";
process.env.CLOUDINARY_MEDIA_UPLOAD_PRESET = "enciclolixo-media-signed";
process.env.CLOUDINARY_PROFILE_UPLOAD_PRESET = "enciclolixo-profile-signed";

const { v2: cloudinary } = await import("cloudinary");
const {
  createSignedUploadIntent,
  verifySignedUploadIntent,
} = await import("../src/services/cloudinary.js");

describe("Cloudinary direct upload authorization", () => {
  it("signs a unique media upload and binds its ticket to the owner and post", () => {
    const intent = createSignedUploadIntent({
      userId: 12,
      purpose: "media",
      resourceType: "video",
      postId: 42,
    });

    assert.equal(
      intent.upload_url,
      "https://api.cloudinary.com/v1_1/enciclolixo-test/video/upload",
    );
    assert.match(intent.public_id, /^enciclolixo\/media\/12\/[0-9a-f-]+$/);
    assert.equal(intent.overwrite, false);
    assert.equal(
      intent.signature,
      cloudinary.utils.api_sign_request(
        {
          timestamp: intent.timestamp,
          public_id: intent.public_id,
          upload_preset: intent.upload_preset,
          overwrite: intent.overwrite,
        },
        process.env.API_SECRET,
      ),
    );

    const claims = verifySignedUploadIntent(intent.upload_token, {
      userId: 12,
      purpose: "media",
      postId: 42,
    });
    assert.equal(claims.resource_type, "video");
    assert.equal(claims.max_bytes, 50 * 1024 * 1024);
  });

  it("rejects using an upload ticket for another user or purpose", () => {
    const intent = createSignedUploadIntent({
      userId: 12,
      purpose: "profile",
      resourceType: "image",
    });

    assert.throws(
      () =>
        verifySignedUploadIntent(intent.upload_token, {
          userId: 13,
          purpose: "profile",
        }),
      { code: "INVALID_UPLOAD_TICKET" },
    );
    assert.throws(
      () =>
        verifySignedUploadIntent(intent.upload_token, {
          userId: 12,
          purpose: "media",
        }),
      { code: "INVALID_UPLOAD_TICKET" },
    );
  });
});
