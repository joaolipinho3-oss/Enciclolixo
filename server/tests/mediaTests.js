import assert from "node:assert/strict";
import { cookieHeader, request } from "./requestTests.js";
import { after, before, describe, it } from "node:test";

const email = process.env.TEST_EMAIL;
const password = process.env.TEST_PASSWORD;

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

    const result = await request("/auth/login", {
      method: "POST",
      body: JSON.stringify({
        email,
        senha: password
            })
        })
    })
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

  it("Deve fazer upload de uma mídia com sucesso", async () => {
    const result = await request("/media/upload", {
      method: "POST",
      headers: {
        Cookie: sessionCookie,
        "Content-Type": "multipart/form-data"
      },
      body: JSON.stringify({
        file: "caminho/para/o/arquivo.jpg"
      })
