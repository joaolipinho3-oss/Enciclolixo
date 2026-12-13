import assert from "node:assert/strict";
import { it } from "node:test";
import { uploadFileToCloudinary } from "../../public/javascript/cloudinaryUpload.js";

const intent = {
  upload_url: "https://api.cloudinary.com/v1_1/demo/image/upload",
  api_key: "test-api-key",
  timestamp: 123,
  public_id: "enciclolixo/profiles/12/test-id",
  upload_preset: "profile-preset",
  overwrite: false,
  signature: "test-signature",
  resource_type: "image",
};

it("uploads with the signed fields and never sends the API secret", async () => {
  const originalFetch = globalThis.fetch;
  let requestBody;
  globalThis.fetch = async (_url, options) => {
    requestBody = options.body;
    return new Response(
      JSON.stringify({
        public_id: intent.public_id,
        resource_type: intent.resource_type,
      }),
      { status: 200, headers: { "Content-Type": "application/json" } },
    );
  };

  try {
    const result = await uploadFileToCloudinary(
      new Blob(["image"], { type: "image/png" }),
      intent,
    );
    assert.equal(result.public_id, intent.public_id);
    assert.equal(requestBody.get("api_key"), intent.api_key);
    assert.equal(requestBody.get("signature"), intent.signature);
    assert.equal(requestBody.get("api_secret"), null);
  } finally {
    globalThis.fetch = originalFetch;
  }
});

it("rejects a Cloudinary response for a different asset", async () => {
  const originalFetch = globalThis.fetch;
  globalThis.fetch = async () =>
    new Response(
      JSON.stringify({
        public_id: "another-asset",
        resource_type: intent.resource_type,
      }),
      { status: 200, headers: { "Content-Type": "application/json" } },
    );

  try {
    await assert.rejects(
      uploadFileToCloudinary(new Blob(["image"]), intent),
      /different from the authorized one/i,
    );
  } finally {
    globalThis.fetch = originalFetch;
  }
});
