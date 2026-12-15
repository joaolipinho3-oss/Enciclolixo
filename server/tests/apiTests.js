import assert from "node:assert/strict";
import { after, before, describe, it } from "node:test";
import { cookieHeader, request } from "./requestTests.js";

const email = process.env.TEST_EMAIL;
const password = process.env.TEST_PASSWORD;

let sessionCookie = "";
let loggedUserRole;

describe("API Enciclolixo", () => {
  before(async () => {
    assert.ok(
      email,
      "Defina TEST_EMAIL com um usuário existente antes de executar os testes."
    );

    assert.ok(
      password,
      "Defina TEST_PASSWORD com a senha do usuário antes de executar os testes."
    );

    const result = await request("/auth/login", {
      method: "POST",
      body: JSON.stringify({
        email,
        senha: password
      })
    });

    assert.equal(result.response.status, 200);
    loggedUserRole = result.body.role;
    sessionCookie = cookieHeader(result.cookies);
    assert.ok(sessionCookie, "A API não retornou o cookie de autenticação.");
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

  it("deve rejeitar acesso a posts sem autenticação", async () => {
    const result = await request("/posts");

    assert.equal(result.response.status, 401);
    assert.equal(result.body.e, "Usuário não autenticado.");
  });

  it("deve retornar os dados do usuário autenticado", async () => {
    const result = await request("/auth/me", {
      headers: {
        Cookie: sessionCookie
      }
    });

    assert.equal(result.response.status, 200);
    assert.equal(result.body.email, email.toLowerCase());
    assert.ok(result.body.id);
    assert.ok(result.body.username);
  });

  it("deve listar os posts do usuário autenticado", async () => {
    const result = await request("/posts", {
      headers: {
        Cookie: sessionCookie
      }
    });

    assert.equal(result.response.status, 200);
    assert.ok(Array.isArray(result.body));
  });

  it("deve rejeitar a criação de post sem título", async () => {
    const result = await request("/posts", {
      method: "POST",
      headers: {
        Cookie: sessionCookie
      },
      body: JSON.stringify({
        content: "Conteúdo de teste"
      })
    });

    assert.equal(result.response.status, 400);
    assert.equal(result.body.e, "Título e conteúdo são obrigatórios.");
  });

  it("deve rejeitar a criação de post sem conteúdo", async () => {
    const result = await request("/posts", {
      method: "POST",
      headers: {
        Cookie: sessionCookie
      },
      body: JSON.stringify({
        title: "Título de teste"
      })
    });

    assert.equal(result.response.status, 400);
    assert.equal(result.body.e, "Título e conteúdo são obrigatórios.");
  });

  it("deve rejeitar título de post com mais de 100 caracteres", async () => {
    const result = await request("/posts", {
      method: "POST",
      headers: {
        Cookie: sessionCookie
      },
      body: JSON.stringify({
        title: "T".repeat(101),
        content: "Conteúdo de teste"
      })
    });

    assert.equal(result.response.status, 400);
    assert.equal(result.body.e, "O título deve ter no máximo 100 caracteres.");
  });

  it("deve rejeitar descrição de post com mais de 300 caracteres", async () => {
    const result = await request("/posts", {
      method: "POST",
      headers: {
        Cookie: sessionCookie
      },
      body: JSON.stringify({
        title: "Título de teste",
        content: "D".repeat(301)
      })
    });

    assert.equal(result.response.status, 400);
    assert.equal(result.body.e, "A descrição deve ter no máximo 300 caracteres.");
  });

  it("deve permitir criar item de catálogo somente para moderadores", async () => {
    const result = await request("/catalog", {
      method: "POST",
      headers: {
        Cookie: sessionCookie
      },
      body: JSON.stringify({
        content: "Descrição de teste do catálogo"
      })
    });

    if (loggedUserRole !== "moderator") {
      assert.equal(result.response.status, 403);
      return;
    }

    assert.equal(result.response.status, 201);
    assert.equal(result.body.title, null);
    assert.equal(result.body.post_type, "catalog");
    const comments = await request(`/posts/${result.body.id}/comments`, {
      headers: {
        Cookie: sessionCookie
      }
    });
    assert.equal(comments.response.status, 404);
    const addComment = await request(`/posts/${result.body.id}/comments`, {
      method: "POST",
      headers: {
        Cookie: sessionCookie
      },
      body: JSON.stringify({
        content: "Comentário de teste"
      })
    });
    assert.equal(addComment.response.status, 404);
    const like = await request(`/posts/${result.body.id}/like`, {
      method: "PUT",
      headers: {
        Cookie: sessionCookie
      }
    });
    assert.equal(like.response.status, 404);
    const unlike = await request(`/posts/${result.body.id}/like`, {
      method: "DELETE",
      headers: {
        Cookie: sessionCookie
      }
    });
    assert.equal(unlike.response.status, 404);
    const cleanup = await request(`/posts/${result.body.id}`, {
      method: "DELETE",
      headers: {
        Cookie: sessionCookie
      }
    });
    assert.equal(cleanup.response.status, 204);
  });

  it("deve rejeitar um ID de post inválido ao listar comentários", async () => {
    const result = await request("/posts/abc/comments", {
      headers: {
        Cookie: sessionCookie
      }
    });

    assert.equal(result.response.status, 400);
    assert.equal(result.body.e, "ID de post inválido.");
  });

  it("deve rejeitar um comentário vazio", async () => {
    const result = await request("/posts/1/comments", {
      method: "POST",
      headers: {
        Cookie: sessionCookie
      },
      body: JSON.stringify({
        content: ""
      })
    });

    assert.equal(result.response.status, 400);
    assert.equal(
      result.body.e,
      "O comentário deve ter entre 1 e 300 caracteres."
    );
  });

  it("deve listar as mídias públicas", async () => {
    const result = await request("/medias");

    assert.equal(result.response.status, 200);
    assert.ok(Array.isArray(result.body));
  });

  it("deve rejeitar um filtro de mídia inválido", async () => {
    const result = await request("/medias?post_id=abc");

    assert.equal(result.response.status, 400);
    assert.equal(result.body.e, "post_id deve ser um inteiro positivo.");
  });

  it("deve rejeitar logout com método incorreto", async () => {
    const result = await request("/auth/logout");

    assert.notEqual(result.response.status, 204);
  });
});