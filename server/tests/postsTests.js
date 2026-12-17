import assert from "node:assert/strict";
import { cookieHeader, request } from "./requestTests.js";
import { after, before, describe, it } from "node:test";

const email = process.env.TEST_EMAIL;
const password = process.env.TEST_PASSWORD;

let sessionCookie;
let createdPostId;

describe("Teste de criação de post", () => {
  before(async () => {
    assert.ok(
      email,
      "Email deve ser fornecido para o teste."
    );

    assert.ok(
      password,
      "Senha deve ser fornecida para o teste."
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
      "Falha ao obter o cookie de sessão após login."
    );
  });

  after(async () => {
    if (sessionCookie) {
      if (createdPostId) {
        await request(`/posts/${createdPostId}`, {
          method: "DELETE",
          headers: {
            Cookie: sessionCookie
          }
        });
      }
      await request("/auth/logout", {
        method: "POST",
        headers: {
          Cookie: sessionCookie
        }
      });
    }
  });

  it("Deve permitir que qualquer usuário autenticado crie post da comunidade", async () => {
    const result = await request("/posts", {
      method: "POST",
      headers: {
        Cookie: sessionCookie
      },
      body: JSON.stringify({
        title: "Título de teste",
        content: "Conteúdo de teste",
        category: "trending"
      })
    });

    assert.equal(result.response.status, 201);
    assert.ok(result.body.id);
    assert.ok(result.body.author);
    createdPostId = result.body.id;
    assert.equal(result.body.post_type, "community");
    assert.equal(result.body.title, "Título de teste");
    assert.equal(result.body.content, "Conteúdo de teste");
    assert.equal(result.body.category, "trending");
    assert.equal(result.body.type, "text");

    const tooLongTitle = await request(`/posts/${createdPostId}`, {
      method: "PUT",
      headers: {
        Cookie: sessionCookie
      },
      body: JSON.stringify({
        title: "T".repeat(101),
        content: "Descrição válida"
      })
    });
    assert.equal(tooLongTitle.response.status, 400);
    assert.equal(
      tooLongTitle.body.e,
      "O título deve ter entre 1 e 100 caracteres."
    );

    const tooLongContent = await request(`/posts/${createdPostId}`, {
      method: "PUT",
      headers: {
        Cookie: sessionCookie
      },
      body: JSON.stringify({
        title: "Título válido",
        content: "D".repeat(301)
      })
    });
    assert.equal(tooLongContent.response.status, 400);
    assert.equal(
      tooLongContent.body.e,
      "A descrição deve ter no máximo 300 caracteres."
    );

    const feed = await request("/posts", {
      headers: {
        Cookie: sessionCookie
      }
    });
    const feedPost = feed.body.find(
      (post) => String(post.id) === String(createdPostId)
    );
    assert.ok(feedPost, "O post criado não apareceu no feed.");
    assert.ok(feedPost.created_at, "A data de criação não foi persistida.");
    assert.ok(
      Number.isFinite(Date.parse(feedPost.created_at)),
      "A data de criação retornada pelo feed é inválida."
    );
    assert.equal(Number(feedPost.like_count), 0);
    assert.equal(Number(feedPost.liked_by_user), 0);

    const profile = await request("/posts/me", {
      headers: {
        Cookie: sessionCookie
      }
    });
    const profilePost = profile.body.find(
      (post) => String(post.id) === String(createdPostId)
    );
    assert.ok(profilePost, "O post criado não apareceu no perfil.");
    assert.ok(
      "author_profile_photo" in profilePost,
      "O post do perfil deve incluir a foto de perfil do autor."
    );
    const filteredProfile = await request("/posts/me?category=trending", {
      headers: {
        Cookie: sessionCookie
      }
    });
    assert.equal(filteredProfile.response.status, 200);
    assert.ok(
      filteredProfile.body.some(
        (post) => String(post.id) === String(createdPostId)
      ),
      "O filtro trending deve incluir o post correspondente do perfil."
    );

    const otherCategoryProfile = await request("/posts/me?category=classic", {
      headers: {
        Cookie: sessionCookie
      }
    });
    assert.equal(otherCategoryProfile.response.status, 200);
    assert.ok(
      !otherCategoryProfile.body.some(
        (post) => String(post.id) === String(createdPostId)
      ),
      "O filtro classic não deve incluir um post trending."
    );
    assert.equal(
      Date.parse(profilePost.created_at),
      Date.parse(feedPost.created_at),
      "A data de criação do perfil deve corresponder à data persistida no feed."
    );
    assert.equal(Number(profilePost.like_count), 0);
    assert.equal(Number(profilePost.liked_by_user), 0);

    const liked = await request(`/posts/${createdPostId}/like`, {
      method: "PUT",
      headers: {
        Cookie: sessionCookie
      }
    });
    assert.equal(liked.response.status, 204);

    const updatedFeed = await request("/posts", {
      headers: {
        Cookie: sessionCookie
      }
    });
    const updatedPost = updatedFeed.body.find(
      (post) => String(post.id) === String(createdPostId)
    );
    assert.ok(updatedPost, "O post curtido não apareceu no feed.");
    assert.equal(Number(updatedPost.like_count), 1);
    assert.equal(Number(updatedPost.liked_by_user), 1);

    const unliked = await request(`/posts/${createdPostId}/like`, {
      method: "DELETE",
      headers: {
        Cookie: sessionCookie
      }
    });
    assert.equal(unliked.response.status, 204);
  });
});