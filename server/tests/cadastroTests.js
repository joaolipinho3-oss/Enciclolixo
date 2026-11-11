import assert from "node:assert/strict";
import { before, describe, it } from "node:test";
import { request } from "./requestTests.js";

const novoEmail = process.env.TEST_NOVO_EMAIL;
const novoPassword = process.env.TEST_NOVO_PASSWORD;
const novoUsuario = process.env.TEST_NOVO_USUARIO;
const novaBioUsuario = process.env.TEST_NOVA_BIO_USUARIO;

describe("Cadastro de Usuário", () => {
    before(() => {
        assert.ok(novoEmail, "Defina TEST_NOVO_EMAIL para executar o teste.");
        assert.ok(novoPassword, "Defina TEST_NOVO_PASSWORD para executar o teste.");
        assert.ok(novoUsuario, "Defina TEST_NOVO_USUARIO para executar o teste.");
        assert.notEqual(
            novaBioUsuario,
            undefined,
            "Defina TEST_NOVA_BIO_USUARIO para executar o teste."
        );
    });

    it("deve criar um novo usuário com sucesso", async () => {
        const result = await request("/usuarios", {
            method: "POST",
            body: JSON.stringify({
                email: novoEmail,
                senha: novoPassword,
                usuario: novoUsuario,
                bio: novaBioUsuario
            })
        });

        assert.equal(result.response.status, 201);
        assert.equal(result.body.email, novoEmail.trim().toLowerCase());
        assert.equal(result.body.username, novoUsuario.trim());
        assert.equal(result.body.bio, novaBioUsuario.trim());
        assert.ok(result.body.id);
    });
});