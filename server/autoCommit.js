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
