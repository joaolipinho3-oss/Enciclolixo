import { execFileSync } from "node:child_process";
import chokidar from "chokidar";
import readline from "node:readline";

const [, , type] = process.argv;

if (!type) {
    console.error("Uso: node autoCommit.js <type>");
    process.exit(1);
}

let mensagemPendente = null;
let esperandoConfirmacao = false;
let stagingTemporizador = null;
let staging = false;

const terminal = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
}); // Interface terminal

function git(args) {
    return execFileSync("git", args, { 
        encoding: "utf-8",
        stdio: ["inherit", "pipe", "pipe"]
    }).trim();
}

//Staging
function atualizarStage() {
    if(staging) return;
    staging = true;
    
    try {
        git(['add', '-A']);
        console.log('\n[STAGE] Alterações atualizadas.');
    } catch (error) {
        console.error("Erro ao atualizar o stage:", error);
    } finally {
        staging = false;
    }
}

//git add limite temporizador
function agendarAtualizacaoStage() {
    if (stagingTemporizador) {
        clearTimeout(stagingTemporizador);
    }
    stagingTemporizador = setTimeout(() => {
        atualizarStage();
        stagingTemporizador = null;
    }, 1000); // 1 segundo
}

// Commit
function commit(mensagem) {
    try {
        git(['commit', '-m', mensagem]);
        console.log(`[COMMIT] Commit realizado com a mensagem: "${mensagem}"`);
    } catch (error) {
        console.error("Erro ao realizar o commit:", error);
    }
} //Falta implementar a função de commit automático com confirmação do usuário