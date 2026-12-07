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
function mensagemCommit(mensagem) {
    try {
        git(['commit', '-m', mensagem]);
        clearTimeout(stagingTemporizador);

         const stagedFiles = git([
            'diff',
            '--cached',
            '--name-only'
        ]);
         if (!stagedFiles) {
            console.log('\nNenhuma alteração encontrada.');
            return;
        }
        pendingMessage = message;
        awaitingConfirmation = true;


        console.log(`[COMMIT] Commit realizado com a mensagem: "${mensagem}"`);
    
        
        
        console.log('\n========== COMMIT PREPARADO ==========');
        console.log(`Mensagem: ${type}: ${pendingMessage}`);

        console.log('\nArquivos envolvidos:');
        console.log(stagedFiles);

        console.log('\nResumo das alterações:');
        console.log(git(['diff', '--cached', '--stat']));

        console.log('\nDigite "final" para confirmar.');
        console.log('Digite "cancelar" para desistir.');
    
    } catch (error) {
        console.error("Erro ao realizar o commit:", error);
    }
}

function confirmCommit() {
    try {
        // Captura alterações feitas após a preparação
        clearTimeout(stagingTimer);
        updateStage();

        const message = `${type}: ${pendingMessage}`;

        git(['commit', '-m', message]);

        console.log('\nCommit realizado com sucesso!');
        console.log(message);

        pendingMessage = null;
        awaitingConfirmation = false;

        console.log('\nPrepare o próximo bloco lógico.');

    } catch (error) {
        console.error(
            '\nErro ao realizar commit:',
            error.stderr?.toString().trim() || error.message
        );
    }
}

try {
    git(['rev-parse', '--is-inside-work-tree']);
} catch {
    console.error('Erro: diretório não é um repositório Git.');
    process.exit(1);
}

const watcher = chokidar.watch('.', {
    ignored: [
        /(^|[\/\\])\.git([\/\\]|$)/,
        /(^|[\/\\])node_modules([\/\\]|$)/
    ],
    ignoreInitial: true,
    persistent: true
});

watcher.on('add', agendarAtualizacaoStage);
watcher.on('change', agendarAtualizacaoStage);
watcher.on('unlink', agendarAtualizacaoStage);
watcher.on('addDir', agendarAtualizacaoStage);
watcher.on('unlinkDir', agendarAtualizacaoStage);

watcher.on('ready', () => {
    console.log('\n======================================');
    console.log('       GERENCIADOR DE COMMITS');
    console.log('======================================');

    console.log(`Tipo de commit: ${type}`);
    console.log('Monitoramento em tempo real ativo.');

    console.log('\nComandos:');
    console.log('- Escreva a mensagem do bloco lógico.');
    console.log('- Digite "final" para confirmar.');
    console.log('- Digite "cancelar" para desistir.');
    console.log('- Digite "sair" para encerrar.\n');

    terminal.prompt();
});

watcher.on('error', error => {
    console.error('Erro no monitoramento:', error);
});

terminal.on('line', input => {
    const value = input.trim();

    if (!value) {
        terminal.prompt();
        return;
    }

    if (value.toLowerCase() === 'sair') {
        clearTimeout(stagingTimer);
        watcher.close();
        terminal.close();
        return;
    }

    if (awaitingConfirmation) {

        if (value.toLowerCase() === 'final') {
            confirmCommit();

        } else if (value.toLowerCase() === 'cancelar') {
            console.log('\nConfirmação cancelada.');
            console.log('As alterações continuam no staging.');

            pendingMessage = null;
            awaitingConfirmation = false;

        } else {
            console.log('\nDigite "final" ou "cancelar".');
        }

    } else {
        prepareCommit(value);
    }

    terminal.prompt();
});

terminal.on('close', () => {
    clearTimeout(stagingTimer);
    watcher.close();
    console.log('\nGerenciador encerrado.');
});