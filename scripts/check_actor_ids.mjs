#!/usr/bin/env node
// Checks every Actor ID the skills name against the Apify API: each one must
// exist and must not be deprecated. Actor IDs are read from inline code
// (`owner/name`) and from the first cell of Markdown table rows.
//
// Usage: node scripts/check_actor_ids.mjs [dir]   (default: skills)
// Set APIFY_TOKEN for a higher rate limit. Exits 1 when an ID is missing or
// deprecated.
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

const root = process.argv[2] ?? 'skills';
const ID = /^[a-zA-Z0-9][\w.-]*\/[a-zA-Z0-9][\w-]*[a-zA-Z0-9]$/;
// Paths and MIME types that look like owner/name.
const NOT_ACTORS =
    /^(application|text|image|references|skills|src|scripts|storage|apify-agent-skills|node_modules|my_actor|\.actor|assets|upstream)\/|^(JS\/TS|username\/name|apify\/actor-(node|python)[\w-]*)$/;

function* markdownFiles(dir) {
    for (const name of readdirSync(dir)) {
        const path = join(dir, name);
        if (statSync(path).isDirectory()) {
            if (name !== 'assets') yield* markdownFiles(path);
        } else if (name.endsWith('.md')) yield path;
    }
}

const where = new Map();
for (const file of markdownFiles(root)) {
    readFileSync(file, 'utf8')
        .split('\n')
        .forEach((line, i) => {
            const candidates = [...line.matchAll(/`([^`\s]+)`/g)].map((m) => m[1]);
            const cell = line.match(/^\|\s*([^|\s]+)\s*\|/);
            if (cell) candidates.push(cell[1]);
            for (const c of candidates) {
                if (!ID.test(c) || NOT_ACTORS.test(c)) continue;
                if (!where.has(c)) where.set(c, []);
                where.get(c).push(`${file}:${i + 1}`);
            }
        });
}

const headers = process.env.APIFY_TOKEN ? { Authorization: `Bearer ${process.env.APIFY_TOKEN}` } : {};
async function status(id) {
    for (let attempt = 0; attempt < 6; attempt++) {
        let res;
        try {
            res = await fetch(`https://api.apify.com/v2/acts/${id.replace('/', '~')}`, {
                headers,
                signal: AbortSignal.timeout(20_000),
            });
        } catch {
            await new Promise((r) => setTimeout(r, 1000 * 2 ** attempt));
            continue;
        }
        if (res.status === 404) return 'missing';
        if (res.status === 429 || res.status >= 500) {
            await new Promise((r) => setTimeout(r, 1000 * 2 ** attempt));
            continue;
        }
        if (!res.ok) return `HTTP ${res.status}`;
        return (await res.json()).data.isDeprecated ? 'deprecated' : 'ok';
    }
    return 'rate limited';
}

const ids = [...where.keys()].sort();
const bad = [];
for (let i = 0; i < ids.length; i += 4) {
    const batch = ids.slice(i, i + 4);
    const results = await Promise.all(batch.map(status));
    batch.forEach((id, j) => results[j] !== 'ok' && bad.push([id, results[j]]));
}
for (const [id, s] of bad) console.log(`${s}: ${id} (${where.get(id).join(', ')})`);
console.log(`${ids.length} Actor IDs checked, ${bad.length} failing`);
process.exit(bad.length ? 1 : 0);
