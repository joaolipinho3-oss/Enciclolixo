import {execFileSync} from 'node:child_process';
import path from 'node:path';
import fs from 'node:fs';
import os from 'node:os';
import readline from 'node:readline';

const LIMIT = 50; //Limite de linhas por commit
const FINAL_MARGIN = 10; //Margem de linhas para commit
const INTERVAL = 30000;

const [, , type,...args] = process.argv;

const description = args.join(' ').trim();

if (!type || !description){
    console.error("Use: node autoCommit.js <type> <description>");
    process.exit(1);
}

let processing = false;
let finished = false;
let part = 1;

function git(args, {trim = true, ...options} = {}){
    const output = execFileSync('git', args, {encoding: 'utf-8', ...options});
    return trim ? output.toString().trim() : output;
}

function countLines(base, target){
    const output = git(["diff", "--numstat", base, target]);
    if (!output) return { additions: 0, deletions: 0 };

    return output.split("\n").reduce((total, line) => {
        const [added, deleted] = line.split("\t");
        if (added !== "-") total.additions += Number(added);
        if (deleted !== "-") total.deletions += Number(deleted);
        return total;
    }, { additions: 0, deletions: 0 });
}

function parseDiff(diff) {
    const files = [];
    let file = null;
    let hunk = null;

    for (const line of diff.split("\n")) {
        if (line.startsWith("diff --git ")) {
            file = { header: [line], hunks: [] };
            files.push(file);
            hunk = null;
        } else if (line.startsWith("@@ ")) {
            hunk = [line];
            file.hunks.push(hunk);
        } else if (hunk) {
            hunk.push(line);
        } else if (file && line) {
            file.header.push(line);
        }
    }

    return files;
}
function splitHunk(lines, additionLimit, deletionLimit) {
    const match = lines[0].match(/^@@ -(\d+)(?:,(\d+))? \+(\d+)(?:,(\d+))? @@(.*)$/);
    if (!match) throw new Error(`Cabeçalho de diff inválido: ${lines[0]}`);

    const oldStart = Number(match[1]);
    const newStart = Number(match[3]);
    const heading = match[5];
    const chunks = [];
    let current = [];
    let currentAdded = 0;
    let currentDeleted = 0;
    let oldOffset = 0;
    let newOffset = 0;
    let chunkOldOffset = 0;
    let chunkNewOffset = 0;

    function flush() {
        if (current.length === 0) return;

        const oldCount = current.reduce(
            (count, line) => count + (line.startsWith("-") || line.startsWith(" ") ? 1 : 0), 0);
        const newCount = current.reduce(
            (count, line) => count + (line.startsWith("+") || line.startsWith(" ") ? 1 : 0), 0);
        const chunkHeader = `@@ -${oldStart + chunkOldOffset},${oldCount} `
                + `+${newStart + chunkNewOffset},${newCount} @@${heading}`;
        chunks.push({
            lines: [chunkHeader, ...current],
            additions: currentAdded,
            deletions: currentDeleted
        });
        current = [];
        currentAdded = 0;
        currentDeleted = 0;
        chunkOldOffset = oldOffset;
        chunkNewOffset = newOffset;
    }

    for (const line of lines.slice(1)) {
        const isAddition = line.startsWith("+");
        const isDeletion = line.startsWith("-");
        if ((isAddition && currentAdded === additionLimit)
                || (isDeletion && currentDeleted === deletionLimit)) {
            flush();
        }

        current.push(line);
        if (isAddition) {
            currentAdded++;
            newOffset++;
        } else if (isDeletion) {
            currentDeleted++;
            oldOffset++;
        } else if (line.startsWith(" ")) {
            oldOffset++;
            newOffset++;
        }
    }
    flush();
    return chunks;
}

function createChunkPatch(diff) {
    const files = parseDiff(diff);
    const selected = [];
    let additions = 0;
    let deletions = 0;

    for (const file of files) {
        const selectedHunks = [];
        for (const hunk of file.hunks) {
            const availableAdditions = LIMIT - additions;
            const availableDeletions = LIMIT - deletions;
            if (availableAdditions === 0 || availableDeletions === 0) break;

            const hunkChunks = splitHunk(hunk, availableAdditions, availableDeletions);
            for (const chunk of hunkChunks) {
                if (chunk.additions > LIMIT - additions
                        || chunk.deletions > LIMIT - deletions) {
                    break;
                }
                selectedHunks.push(chunk.lines.join("\n"));
                additions += chunk.additions;
                deletions += chunk.deletions;
                if (additions === LIMIT || deletions === LIMIT) break;
            }
            if (additions === LIMIT || deletions === LIMIT) break;
        }

        if (selectedHunks.length > 0) {
            const header = file.header.some((line) => line.startsWith("deleted file mode "))
                ? file.header
                    .filter((line) => !line.startsWith("deleted file mode ")
                            && !line.startsWith("index "))
                    .map((line) => line === "+++ /dev/null"
                        ? file.header.find((entry) => entry.startsWith("--- a/"))
                            ?.replace(/^--- a\//, "+++ b/")
                        : line)
                    .filter(Boolean)
                : file.header;
            selected.push([...header, ...selectedHunks].join("\n"));
        }
        if (additions === LIMIT || deletions === LIMIT) break;
    }

    return additions === LIMIT || deletions === LIMIT
        ? selected.join("\n") + "\n"
        : null;
}

function commitChunk(patch, tempDirectory, base) {
    const indexPath = path.join(tempDirectory, "index");
    const env = { ...process.env, GIT_INDEX_FILE: indexPath };

    git(["read-tree", base], { env });
    execFileSync("git", ["apply", "--cached", "--unidiff-zero", "--binary", "-"], {
        input: patch,
        stdio: ["pipe", "pipe", "pipe"],
        env
    });

    const message = `${type}: ${description} (parte ${part})`;
    git(["commit", "-m", message], { env });
    console.log(`Commit realizado: ${message}`);
    part++;
}

function createCommits(isFinal = false) {
    if (processing || finished) return;

    processing = true;
    let tempDirectory;

    try {
        git(["add", "-A"]);

        const stagedFiles = git(["diff", "--cached", "--name-only"]);
        if (!stagedFiles) {
            if (isFinal) {
                console.log("Implementação finalizada; não há alterações pendentes.");
                finished = true;
                terminal.close();
            }
            return;
        }

        const target = git(["write-tree"]);
        let base = git(["rev-parse", "HEAD"]);
        tempDirectory = fs.mkdtempSync(path.join(os.tmpdir(), "auto-commit-index-"));
        let changes = countLines(base, target);

        while (changes.additions >= LIMIT || changes.deletions >= LIMIT) {
            const diff = git(
                    ["diff", "--no-ext-diff", "--unified=0", "--binary", base, target],
                    { trim: false });
            const patch = createChunkPatch(diff);
            if (!patch) break;

            commitChunk(patch, tempDirectory, base);
            git(["read-tree", target]);
            base = git(["rev-parse", "HEAD"]);
            changes = countLines(base, target);
        }

        if (isFinal) {
            const remainingFiles = git(["diff", "--cached", "--name-only"]);
            if (remainingFiles) {
                const remainder = countLines(base, target);
                if ((remainder.additions >= LIMIT - FINAL_MARGIN
                        && remainder.additions < LIMIT)
                        || (remainder.deletions >= LIMIT - FINAL_MARGIN
                            && remainder.deletions < LIMIT)) {
                    console.log(`Último bloco dentro da margem de ${FINAL_MARGIN} linhas.`);
                }
                const message = `${type}: ${description} (final)`;
                git(["commit", "-m", message]);
                console.log(`Commit realizado: ${message}`);
            }
            console.log("Implementação finalizada!");
            finished = true;
            terminal.close();
        }
    } catch (error) {
        console.error("Erro ao realizar commit:", error.stderr?.toString().trim() || error.message);
    } finally {
        if (tempDirectory) {
            fs.rmSync(tempDirectory, { recursive: true, force: true });
        }
        processing = false;
    }
}

try {
    git(["rev-parse", "--is-inside-work-tree"]);
    git(["rev-parse", "--verify", "HEAD"]);
} catch {
    console.error("Erro: diretório não é um repositório Git com ao menos um commit.");
    process.exit(1);
}

console.log("Monitoramento de commits iniciado.");
console.log(`Limite: ${LIMIT} linhas adicionadas e removidas por commit.`);
console.log(`Margem para identificar o último bloco: ${FINAL_MARGIN} linhas.`);
console.log('Digite "final" para concluir a implementação.');
console.log("Pressione Ctrl+C para interromper.\n");

const watcher = setInterval(() => createCommits(false), INTERVAL);
const terminal = readline.createInterface({
    input: process.stdin,
    output: process.stdout
});

terminal.on("line", (input) => {
    if (input.trim().toLowerCase() === "final") {
        clearInterval(watcher);
        createCommits(true);
    }
});