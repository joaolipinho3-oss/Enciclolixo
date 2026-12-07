import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { randomUUID } from "node:crypto";
import { cookieHeader, request } from "./requestTests.js";
import { it } from "node:test";

const photoPath = process.env.TEST_PROFILE_PHOTO_PATH;
const mimeTypes = {
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
};

it(
  "armazena a foto de perfil no Cloudinary",
  { skip: !photoPath },
  async () => {
    const extension = path.extname(photoPath).toLowerCase();
    const mimeType = mimeTypes[extension];
    assert.ok(
      mimeType,
      `Tipo de arquivo não suportado: ${extension}`,
    );

    const password = randomUUID();
    const created = await request("/usuarios", {
      method: "POST",
      body: JSON.stringify({
        username: `foto_${randomUUID().replaceAll("-", "").slice(0, 12)}`,
        email: `profile-photo-${randomUUID()}@example.test`,
        password,
      }),
    });
    assert.equal(created.response.status, 201);

    const userId = created.body.id;
    let sessionCookie;
    try {
      const login = await request("/auth/login", {
        method: "POST",
        body: JSON.stringify({
          email: created.body.email,
          password,
        }),
      });
      assert.equal(login.response.status, 200);
      sessionCookie = cookieHeader(login.cookies);
      assert.ok(sessionCookie, "Falha ao obter o cookie da conta de teste.");

      const formData = new FormData();
      formData.append(
        "photo",
        new Blob([await readFile(photoPath)], { type: mimeType }),
        path.basename(photoPath),
      );
      const updated = await request("/usuarios/me/photo", {
        method: "PUT",
        headers: { Cookie: sessionCookie },
        body: formData,
      });

      assert.equal(updated.response.status, 200);
      assert.match(
        updated.body.profile_photo,
        /^https:\/\/res\.cloudinary\.com\//,
      );
    } finally {
      if (sessionCookie) {
        const deleted = await request(`/usuarios/${userId}`, {
          method: "DELETE",
          headers: { Cookie: sessionCookie },
        });
        assert.equal(deleted.response.status, 200);
        assert.equal(
          deleted.body.warning,
          undefined,
          "A conta foi removida, mas a limpeza da foto remota falhou.",
        );
      }
    }
  },
);
