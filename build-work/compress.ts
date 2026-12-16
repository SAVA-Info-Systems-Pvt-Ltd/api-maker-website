/**
 * Compressed copies of the text files of the build (dist/api_maker_website/browser) : <file>.br (Brotli, best level)
 * and <file>.gz (gzip, best level) next to each one. Caddy serves them as they are (`file_server { precompressed br
 * gzip }` in the Caddyfile of server-1-sava) : no compression work on each request, and Brotli, which Caddy cannot
 * make by itself. Cloudflare keeps the copy it receives for the scripts and styles it caches : before, it handed them
 * to browsers in gzip ; in Brotli they are about a fifth smaller (Lighthouse counts every byte before the largest paint).
 *
 * A file under 1 KB, or one its compressed copy would not make smaller, gets no copy. Run it on a build folder :
 * `... build-work/compress.ts <folder>` (npm run precompress). Like llms.ts, a failure never stops a build.
 *
 * NOT part of `npm run build` (10 Dec 2026) : the Caddy of server-1-sava answered every file which had a copy with
 * "206 Partial Content" and the Brotli bytes, to every client, whatever its Accept-Encoding (Caddy 2.11 answers 200).
 * Put it back only with a Caddy that serves these copies right (check the origin with curl --resolve first).
 */
import * as fs from 'fs';
import * as path from 'path';
import * as zlib from 'zlib';
import { promisify } from 'util';

const ROOT = path.join(__dirname, '..');
const OUT = path.resolve(process.argv[2] ?? path.join(ROOT, 'dist', 'api_maker_website', 'browser'));
const TEXT = /\.(html|js|mjs|css|svg|json|txt|xml|md|webmanifest|sh)$/i;
const MIN_SIZE = 1024;

const brotli = promisify(zlib.brotliCompress);
const gzip = promisify(zlib.gzip);

function files(folder: string, found: string[] = []): string[] {
    for (const entry of fs.readdirSync(folder, { withFileTypes: true })) {
        const full = path.join(folder, entry.name);
        if (entry.isDirectory()) files(full, found);
        else if (TEXT.test(entry.name)) found.push(full);
    }
    return found;
}

async function compress(file: string): Promise<[number, number, number]> {
    const data = await fs.promises.readFile(file);
    if (data.length < MIN_SIZE) return [0, 0, 0];
    const [br, gz] = await Promise.all([
        brotli(data, {
            params: {
                [zlib.constants.BROTLI_PARAM_MODE]: zlib.constants.BROTLI_MODE_TEXT,
                [zlib.constants.BROTLI_PARAM_QUALITY]: zlib.constants.BROTLI_MAX_QUALITY,
                [zlib.constants.BROTLI_PARAM_SIZE_HINT]: data.length,
            },
        }),
        gzip(data, { level: zlib.constants.Z_BEST_COMPRESSION }),
    ]);
    if (br.length < data.length) await fs.promises.writeFile(file + '.br', br);
    if (gz.length < data.length) await fs.promises.writeFile(file + '.gz', gz);
    return [data.length, br.length, gz.length];
}

async function main(): Promise<void> {
    const started = Date.now();
    const list = files(OUT);
    const totals = [0, 0, 0];
    let next = 0;
    // A few at once : zlib works on the libuv thread pool
    const worker = async () => {
        while (next < list.length) {
            const sizes = await compress(list[next++]);
            sizes.forEach((size, i) => (totals[i] += size));
        }
    };
    await Promise.all(Array.from({ length: 4 }, worker));
    const mb = (bytes: number) => (bytes / 1048576).toFixed(1) + ' MB';
    console.log(`build-work/compress.ts : ${list.length} files, ${mb(totals[0])} -> Brotli ${mb(totals[1])}, gzip `
        + `${mb(totals[2])}, ${((Date.now() - started) / 1000).toFixed(0)} s (${OUT})`);
}

main().catch(error => console.error('build-work/compress.ts failed :', error));
