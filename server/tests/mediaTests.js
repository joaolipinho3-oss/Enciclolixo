import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { cookieHeader, request } from "./requestTests.js";
import { after, before, describe, it } from "node:test";

const email = process.env.TEST_EMAIL;
const password = process.env.TEST_PASSWORD;
const postId = process.env.TEST_POST_ID;
const mediaPath = process.env.TEST_MEDIA_PATH;

let sessionCookie;

describe("Teste de upload de mídia", () => {
  before(async () => {
    assert.ok(
      email,
      "Email deve ser fornecido para o teste."
    );

    assert.ok(
      password,
      "Senha deve ser fornecida para o teste."
    );

    assert.ok(
      postId,
      "TEST_POST_ID deve ser fornecido para o teste."
    );

    assert.ok(
      mediaPath,
      "TEST_MEDIA_PATH deve ser fornecido para o teste."
    );

    const result = await request("/auth/login", {
      method: "POST",
      body: JSON.stringify({
        email,
        senha: password
      })
    });

    assert.equal(result.response.status, 200);

    sessionCookie = cookieHeader(result.cookies);

    assert.ok(
      sessionCookie,
      "Falha ao obter o cookie de sessão após o login."
    );
  });

  after(async () => {
    if (sessionCookie) {
      await request("/auth/logout", {
        method: "POST",
        headers: {
          Cookie: sessionCookie
        }
      });
    }
  });

  it("deve fazer upload de uma mídia com sucesso", async () => {
    const fileBuffer = await readFile(mediaPath);
    const formData = new FormData();

    const extension = path.extname(mediaPath).toLowerCase();

    const mimeTypes = {
      ".jpg": "image/jpeg",
      ".jpeg": "image/jpeg",
      ".png": "image/png",
      ".gif": "image/gif",
      ".webp": "image/webp",
      ".mp4": "video/mp4",
      ".webm": "video/webm",
      ".mov": "video/quicktime"
    };

    const mimeType = mimeTypes[extension];

    assert.ok(
      mimeType,
      `Tipo de arquivo não suportado: ${extension}`
    );

    formData.append("post_id", postId);
    formData.append(
      "media",
      new Blob([fileBuffer], { type: mimeType }),
      path.basename(mediaPath)
    );

    const result = await request("/medias", {
      method: "POST",
      headers: {
        Cookie: sessionCookie
      },
      body: formData
    });

    console.log("Status:", result.response.status);
    console.log("Resposta:", result.body);

    assert.equal(result.response.status, 201);
    assert.ok(result.body.id);
    assert.equal(Number(result.body.post_id), Number(postId));
    assert.ok(result.body.url);
    assert.ok(["image", "video"].includes(result.body.media_type));
    assert.equal(result.body.status, "pending");
  });
});