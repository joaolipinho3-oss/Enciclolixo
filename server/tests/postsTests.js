import assert from "node:assert/strict";
import { request } from "./utils.js";
import { cookieHeader, request} from "./requestTests.js"
import { before, describe } from "node:test";

const email = "test@example.com";
const password = "password123";
let sessionCookie;

describe("Teste de criação de post", () => {
    before(async () => {
        assert.ok(email && password, "Email e senha devem ser fornecidos para o teste.");
        assert.ok(password, "Senha deve ser fornecida para o teste.");

        const result = await request("/login", {
            method: "POST",
            body: JSON.stringify({ email, password })
        });

        assert.equal(result.status, 200);
        sessionCookie = cookieHeader(result.cookies);
after(async () => {
    if (sessionCookie) {
      await request("/auth/logout", {
        method: "POST",
        headers: {
          Cookie: sessionCookie
        }
      });
    }
        assert.ok(sessionCookie, "Falha ao obter o cookie de sessão após login.");
    
        
    });
});

//Teste de criação de post
    it("deve criar um post com sucesso", async () => {
        const result = await request("/posts", {
            method: "POST",
