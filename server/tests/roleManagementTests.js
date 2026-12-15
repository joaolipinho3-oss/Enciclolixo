import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { cookieHeader, request } from "./requestTests.js";
import { it } from "node:test";
import {
  requireModerator,
  requireRootModerator,
} from "../middleware/routesProtector.js";

const rootEmail = process.env.TEST_ROOT_EMAIL;
const rootPassword = process.env.TEST_ROOT_PASSWORD;

function invokeMiddleware(middleware, role) {
  const result = { statusCode: null, body: null, nextCalled: false };
  const response = {
    status(statusCode) {
      result.statusCode = statusCode;
      return this;
    },
    json(body) {
      result.body = body;
      return this;
    },
  };
  middleware(
    { user: { role } },
    response,
    () => {
      result.nextCalled = true;
    },
  );
  return result;
}

it("trata root com permissões de moderador", () => {
  const result = invokeMiddleware(requireModerator, "root");
  assert.equal(result.nextCalled, true);
});

it("reserva a gestão de papéis à conta root", () => {
  assert.equal(invokeMiddleware(requireRootModerator, "moderator").statusCode, 403);
  assert.equal(invokeMiddleware(requireRootModerator, "root").nextCalled, true);
});

it(
  "permite somente à conta root gerenciar papéis e não altera root",
  { skip: !rootEmail || !rootPassword },
  async () => {
    const password = randomUUID();
    const created = await request("/usuarios", {
      method: "POST",
      body: JSON.stringify({
        username: `role_${randomUUID().replaceAll("-", "").slice(0, 12)}`,
        email: `role-management-${randomUUID()}@example.test`,
        password,
      }),
    });
    assert.equal(created.response.status, 201);

    let userCookie;
    try {
      const userLogin = await request("/auth/login", {
        method: "POST",
        body: JSON.stringify({ email: created.body.email, password }),
      });
      assert.equal(userLogin.response.status, 200);
      userCookie = cookieHeader(userLogin.cookies);

      const deniedList = await request("/usuarios/admin", {
        headers: { Cookie: userCookie },
      });
      assert.equal(deniedList.response.status, 403);

      const deniedUpdate = await request(
        `/usuarios/admin/${created.body.id}/role`,
        {
          method: "PUT",
          headers: { Cookie: userCookie },
          body: JSON.stringify({ role: "moderator" }),
        },
      );
      assert.equal(deniedUpdate.response.status, 403);

      const rootLogin = await request("/auth/login", {
        method: "POST",
        body: JSON.stringify({ email: rootEmail, password: rootPassword }),
      });
      assert.equal(rootLogin.response.status, 200);
      const rootCookie = cookieHeader(rootLogin.cookies);

      const promoted = await request(
        `/usuarios/admin/${created.body.id}/role`,
        {
          method: "PUT",
          headers: { Cookie: rootCookie },
          body: JSON.stringify({ role: "moderator" }),
        },
      );
      assert.equal(promoted.response.status, 200);
      assert.equal(promoted.body.role, "moderator");

      const deniedRootPromotion = await request(
        `/usuarios/admin/${created.body.id}/role`,
        {
          method: "PUT",
          headers: { Cookie: rootCookie },
          body: JSON.stringify({ role: "root" }),
        },
      );
      assert.equal(deniedRootPromotion.response.status, 400);
    } finally {
      if (userCookie) {
        const deleted = await request(`/usuarios/${created.body.id}`, {
          method: "DELETE",
          headers: { Cookie: userCookie },
        });
        assert.equal(deleted.response.status, 200);
      }
    }
  },
);
