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
