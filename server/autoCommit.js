
import { execFileSync } from "node:child_process";
import chokidar from "chokidar";
import readline from "node:readline";

const [, , tipo] = process.argv;

if (!tipo) {
    console.error("Uso: node autoCommit.js <tipo>");
    process.exit(1);
}

let mensagemPendente = null;
let esperandoConfirmacao = false;
let stagingTemporizador = null;
let staging = false;

const terminal = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
});

function git(args) {
    return execFileSync("git", args, {
        encoding: "utf-8",
        stdio: ["inherit", "pipe", "pipe"]
    }).trim();
}

// Atualizar staging
function atualizarStage() {
    if (staging || esperandoConfirmacao) return;

    staging = true;

    try {
        git(["add", "-A"]);
        console.log("\n[STAGE] Alterações atualizadas.");
    } catch (error) {
        console.error("Erro ao atualizar staging:", error.message);
    } finally {
        staging = false;
    }
}

// Agendar atualização do staging
function agendarAtualizacaoStage() {
    if (esperandoConfirmacao) return;

    clearTimeout(stagingTemporizador);

    stagingTemporizador = setTimeout(() => {
        atualizarStage();
        stagingTemporizador = null;
    }, 1000);
}

// Preparar commit
function prepararCommit(mensagem) {
    try {
        clearTimeout(stagingTemporizador);
        atualizarStage();

        const arquivos = git([
            "diff",
            "--cached",
            "--name-only"
        ]);

        if (!arquivos) {
            console.log("\nNenhuma alteração encontrada.");
            return;
        }

        mensagemPendente = mensagem;
        esperandoConfirmacao = true;

        console.log("\n========== COMMIT PREPARADO ==========");
        console.log(`Mensagem: ${tipo}: ${mensagemPendente}`);

        console.log("\nArquivos envolvidos:");
        console.log(arquivos);

        console.log("\nResumo das alterações:");

        console.log(
            git(["diff", "--cached", "--stat"])
        );

        console.log('\nDigite "final" para confirmar.');
        console.log('Digite "cancelar" para desistir.');

    } catch (error) {
        console.error("Erro ao preparar commit:", error.message);
    }
}

// Confirmar commit
function confirmarCommit() {
    try {
        const mensagem = `${tipo}: ${mensagemPendente}`;

        git(["commit", "-m", mensagem]);

        console.log("\nCommit realizado com sucesso!");
        console.log(mensagem);

        mensagemPendente = null;
        esperandoConfirmacao = false;

        console.log("\nPrepare o próximo bloco lógico.");

    } catch (error) {
        console.error(
            "\nErro ao realizar commit:",
            error.stderr?.toString().trim() || error.message
        );
    }
}

// Verificar repositório
try {
    git(["rev-parse", "--is-inside-work-tree"]);
} catch {
    console.error("Erro: diretório não é um repositório Git.");
    process.exit(1);
}

// Monitoramento
const watcher = chokidar.watch(".", {
    ignored: [
        /(^|[\/\\])\.git([\/\\]|$)/,
        /(^|[\/\\])node_modules([\/\\]|$)/
    ],
    ignoreInitial: true,
    persistent: true
});

watcher.on("all", (evento, caminho) => {
    console.log(`[${evento}] ${caminho}`);
    agendarAtualizacaoStage();
});

watcher.on("ready", () => {
    console.log("\n======================================");
    console.log("       GERENCIADOR DE COMMITS");
    console.log("======================================");

    console.log(`Tipo de commit: ${tipo}`);
    console.log("Monitoramento em tempo real ativo.");

    console.log("\nComandos:");
    console.log("- Escreva a mensagem do bloco lógico.");
    console.log('- Digite "final" para confirmar.');
    console.log('- Digite "cancelar" para desistir.');
    console.log('- Digite "sair" para encerrar.\n');

    terminal.prompt();
});

watcher.on("error", error => {
    console.error("Erro no monitoramento:", error);
});

// Entrada do terminal
terminal.on("line", input => {
    const valor = input.trim();

    if (!valor) {
        terminal.prompt();
        return;
    }

    if (valor.toLowerCase() === "sair") {
        clearTimeout(stagingTemporizador);
        watcher.close();
        terminal.close();
        return;
    }

    if (esperandoConfirmacao) {
        if (valor.toLowerCase() === "final") {
            confirmarCommit();

        } else if (valor.toLowerCase() === "cancelar") {
            console.log("\nConfirmação cancelada.");
            console.log("As alterações continuam no staging.");

            mensagemPendente = null;
            esperandoConfirmacao = false;

        } else {
            console.log('\nDigite "final" ou "cancelar".');
        }

    } else {
        prepararCommit(valor);
    }

    terminal.prompt();
});

terminal.on("close", () => {
    clearTimeout(stagingTemporizador);
    watcher.close();

    console.log("\nGerenciador encerrado.");
});
