import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { cookieHeader, request } from "./requestTests.js";
import { it } from "node:test";

const moderatorEmail = process.env.TEST_MODERATOR_EMAIL;
const moderatorPassword = process.env.TEST_MODERATOR_PASSWORD;

async function createRegularUser(testUsers) {
  const password = randomUUID();
  const created = await request("/usuarios", {
    method: "POST",
    body: JSON.stringify({
      username: `post_${randomUUID().replaceAll("-", "").slice(0, 12)}`,
      email: `moderation-post-${randomUUID()}@example.test`,
      password,
    }),
  });
  assert.equal(created.response.status, 201);

  const user = {
    id: created.body.id,
    email: created.body.email,
    password,
  };
  testUsers.push(user);

  const login = await request("/auth/login", {
    method: "POST",
    body: JSON.stringify({ email: user.email, password }),
  });
  assert.equal(login.response.status, 200);
  user.cookie = cookieHeader(login.cookies);
  assert.ok(user.cookie, "Falha ao obter o cookie da conta de teste.");

  const currentUser = await request("/auth/me", {
    headers: { Cookie: user.cookie },
  });
  assert.equal(currentUser.response.status, 200);
  assert.equal(currentUser.body.role, "user");
  return user;
}

it(
  "permite ao moderador excluir posts da comunidade de usuários comuns",
  { skip: !moderatorEmail || !moderatorPassword },
  async () => {
    const testUsers = [];
    let moderatorCookie;
    try {
      const author = await createRegularUser(testUsers);
      const otherUser = await createRegularUser(testUsers);
      const createdPost = await request("/posts", {
        method: "POST",
        headers: { Cookie: author.cookie },
        body: JSON.stringify({
          title: `Post de teste ${randomUUID()}`,
          content: "Post descartável para validar exclusão por moderação.",
        }),
      });
      assert.equal(createdPost.response.status, 201);

      const moderator = await request("/auth/login", {
        method: "POST",
        body: JSON.stringify({
          email: moderatorEmail,
          senha: moderatorPassword,
        }),
      });
      assert.equal(moderator.response.status, 200);
      moderatorCookie = cookieHeader(moderator.cookies);
      assert.ok(moderatorCookie, "Falha ao obter o cookie do moderador.");

      const forbidden = await request(`/posts/${createdPost.body.id}`, {
        method: "DELETE",
        headers: { Cookie: otherUser.cookie },
      });
      assert.equal(forbidden.response.status, 403);

      const deleted = await request(`/posts/${createdPost.body.id}`, {
        method: "DELETE",
        headers: { Cookie: moderatorCookie },
      });
      assert.equal(deleted.response.status, 204);

      const feed = await request("/posts", {
        headers: { Cookie: moderatorCookie },
      });
      assert.equal(feed.response.status, 200);
      assert.equal(
        feed.body.some((post) => String(post.id) === String(createdPost.body.id)),
        false,
      );
    } finally {
      for (const user of testUsers) {
        if (user.cookie) {
          const deleted = await request(`/usuarios/${user.id}`, {
            method: "DELETE",
            headers: { Cookie: user.cookie },
          });
          assert.equal(deleted.response.status, 200);
        }
      }
      if (moderatorCookie) {
        await request("/auth/logout", {
          method: "POST",
          headers: { Cookie: moderatorCookie },
        });
      }
    }
  },
);
