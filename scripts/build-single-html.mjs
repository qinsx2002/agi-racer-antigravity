#!/usr/bin/env node
/**
 * Builds a completely self-contained single-HTML distribution of AGI Racer:
 *
 *   Default (extreme-slim mode, `npm run build:single`):
 *     dist-single/agi-racer.html  (~0.4 MiB, >98% smaller than the 27.2 MiB lossless build)
 *     - Minified ES2022 IIFE + 39 minified GLSL shaders, compressed with deflate-raw
 *       (decompressed natively via browser DecompressionStream)
 *     - Shader-aware WebP textures (pre-collapsed to exact shader luminance/height
 *       channels on asphalt, bitumen, hide, wood, and the cloth/suede half of stage-stock)
 *     - Single mono AAC-M4A audio sprite containing only the active time windows of all
 *       15 stems (all spatial panners in stageAudio.js are mono explicit channelCount=1)
 *     - Omits optional racer.wasm (JS packVertices32JS fallback is bit-exact)
 *     - Packed into a single binary container encoded with valid-UTF-8 Base122 (+14.3%
 *       overhead vs Base64's +33.3%)
 *
 *   Lossless mode (`npm run build:single:lossless` or `--lossless`):
 *     dist-single/agi-racer-lossless.html (~27.2 MiB, raw PNG + raw MP3 + WASM)
 *
 * Works offline via both file:// (double-click) and http(s):// with zero external requests.
 */
import { execFileSync } from 'node:child_process';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import zlib from 'node:zlib';
import { build } from 'vite';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const publicDir = path.join(rootDir, 'public');
const outDir = path.join(rootDir, 'dist-single');

const IS_LOSSLESS = process.argv.includes('--lossless');
const IS_PERF = process.argv.includes('--perf');
const outFile = path.join(
  outDir,
  IS_PERF
    ? 'agi-racer-perf.html'
    : IS_LOSSLESS
      ? 'agi-racer-lossless.html'
      : 'agi-racer.html',
);

const ART_NAMES = [
  'stage-stock',
  'asphalt',
  'bitumen',
  'wood',
  'concrete',
  'hide',
];

const AUDIO_NAMES = [
  'idle',
  'power',
  'drift',
  'spray',
  'rain',
  'release',
  'rattle',
  'impact',
  'splash',
  'drive',
  'transaxle',
  'shell',
  'dogs',
  'wipe',
  'lift',
];

/**
 * Exact active [startSec, endSec] windows consumed by stageAudio.js (gt/Yt/Xt),
 * padded generously on both ends so every crossfade, slice, and duration guard passes.
 */
const AUDIO_WINDOWS = {
  idle: [0.28, 3.83],
  power: [0.96, 2.38],
  drift: [0.70, 3.85],
  spray: [0.35, 2.81],
  rain: [0.40, 1.57],
  release: [0.00, 0.58],
  rattle: [0.02, 1.40],
  impact: [0.00, 0.86],
  splash: [0.00, 0.65],
  drive: [1.42, 3.82],
  transaxle: [1.22, 3.92],
  shell: [0.20, 4.80],
  dogs: [0.19, 0.75],
  wipe: [0.16, 1.59],
  lift: [0.08, 0.51],
};

// Valid-UTF-8 Base122 illegal bytes: NUL, LF, CR, ", &, <
const BASE122_ILLEGAL = [0, 10, 13, 34, 38, 60];
const BASE122_ILLEGAL_MAP = new Map(BASE122_ILLEGAL.map((b, i) => [b, i]));

function base122Encode(buf) {
  const n = buf.length;
  const out = [];
  let bitPos = 0;

  const get7 = () => {
    const byteIdx = bitPos >> 3;
    if (byteIdx >= n) return -1;
    const bitOff = bitPos & 7;
    let val = ((buf[byteIdx] << bitOff) & 0xff) >> 1;
    if (bitOff > 1 && byteIdx + 1 < n) {
      val |= buf[byteIdx + 1] >> (9 - bitOff);
    }
    bitPos += 7;
    return val;
  };

  while (true) {
    const bits = get7();
    if (bits < 0) break;
    const idx = BASE122_ILLEGAL_MAP.get(bits);
    if (idx !== undefined) {
      const nextBits = get7();
      if (nextBits < 0) {
        out.push(0xd0, 0x80 | idx);
        break;
      }
      out.push(0xc4 + (idx << 1) + (nextBits >> 6), 0x80 | (nextBits & 0x3f));
    } else {
      out.push(bits);
    }
  }
  return Buffer.from(out).toString('utf8');
}

function packEntries(entries) {
  let total = 2;
  const encoded = entries.map(([key, bytes]) => {
    const kBuf = Buffer.from(key, 'utf8');
    if (kBuf.length > 255) {
      throw new Error(`Asset key too long: ${key}`);
    }
    total += 1 + kBuf.length + 4 + bytes.length;
    return [kBuf, bytes];
  });

  const out = Buffer.allocUnsafe(total);
  let off = 0;
  out.writeUInt16LE(encoded.length, off);
  off += 2;
  for (const [kBuf, bytes] of encoded) {
    out.writeUInt8(kBuf.length, off);
    off += 1;
    kBuf.copy(out, off);
    off += kBuf.length;
    out.writeUInt32LE(bytes.length, off);
    off += 4;
    bytes.copy(out, off);
    off += bytes.length;
  }
  return out;
}

function escapeInlineScript(code) {
  return code.replace(/<\/(script)/gi, '<\\/$1');
}

async function bundleAppJs() {
  const result = await build({
    root: rootDir,
    configFile: false,
    base: './',
    publicDir: false,
    logLevel: 'warn',
    esbuild: {
      legalComments: 'none',
    },
    build: {
      target: 'es2022',
      sourcemap: false,
      write: false,
      minify: 'esbuild',
      assetsInlineLimit: Number.MAX_SAFE_INTEGER,
      rollupOptions: {
        input: path.join(rootDir, 'src/main.js'),
        output: {
          format: 'iife',
          name: 'AGIRacerApp',
          inlineDynamicImports: true,
          entryFileNames: 'agi-racer.iife.js',
        },
      },
    },
  });

  const outputs = Array.isArray(result) ? result : [result];
  const bundleOutput = outputs[0]?.output ?? [];
  const jsChunk = bundleOutput.find((item) => item.type === 'chunk' && item.isEntry);
  if (!jsChunk) {
    throw new Error('Failed to locate entry JS chunk from Vite build.');
  }
  return jsChunk.code;
}

async function buildOptimizedTextures(tmpDir, highQuality = false) {
  const pyScript = `
import os, sys, math
from PIL import Image

art_dir, out_dir, hq = sys.argv[1], sys.argv[2], sys.argv[3] == "1"

# Build sRGB <-> linear LUT matching rallyLinear / rallyDisplay in rallyTransfer.glsl
srgb_to_lin = [
    (i / 255.0) / 12.92 if (i / 255.0) <= 0.04045 else ((i / 255.0 + 0.055) / 1.055) ** 2.4
    for i in range(256)
]
def lin_to_srgb_byte(v):
    if v <= 0.0: return 0
    if v >= 1.0: return 255
    s = 12.92 * v if v <= 0.0031308 else 1.055 * (v ** (1.0 / 2.4)) - 0.055
    return max(0, min(255, int(round(s * 255.0))))

def weighted_gray(im, wr, wg, wb):
    mat = (wr, wg, wb, 0,  wr, wg, wb, 0,  wr, wg, wb, 0)
    return im.convert("RGB", mat)

def linear_lum_gray(im):
    w, h = im.size
    px = im.tobytes()
    out = bytearray(w * h)
    for i in range(w * h):
        j = i * 3
        y = 0.2126 * srgb_to_lin[px[j]] + 0.7152 * srgb_to_lin[px[j+1]] + 0.0722 * srgb_to_lin[px[j+2]]
        out[i] = lin_to_srgb_byte(y)
    g = Image.frombytes("L", (w, h), bytes(out))
    return g.convert("RGB")

specs = [
    # (name, dim, quality, mode)
    ("asphalt",     1024 if hq else 512, 90 if hq else 48, "height"),
    ("bitumen",     1024 if hq else 512, 90 if hq else 48, "height"),
    ("hide",        1024 if hq else 512, 90 if hq else 45, "red"),
    ("wood",        1024 if hq else 384, 88 if hq else 45, "lin_lum"),
    ("concrete",    1024 if hq else 384, 88 if hq else 45, "rgb"),
    ("stage-stock", 1024 if hq else 512, 92 if hq else 52, "stock_split"),
]

for name, dim, q, mode in specs:
    im = Image.open(os.path.join(art_dir, f"{name}.png")).convert("RGB")
    if mode == "height":
        im = weighted_gray(im, 0.24, 0.62, 0.14)
    elif mode == "red":
        r = im.split()[0]
        im = Image.merge("RGB", (r, r, r))
    elif mode == "lin_lum":
        im = linear_lum_gray(im)
    elif mode == "stock_split":
        w, h = im.size
        top = im.crop((0, 0, w, h // 2))
        bot = weighted_gray(im.crop((0, h // 2, w, h)), 0.2126, 0.7152, 0.0722)
        im = Image.new("RGB", (w, h))
        im.paste(top, (0, 0))
        im.paste(bot, (0, h // 2))
    im = im.resize((dim, dim), Image.LANCZOS)
    im.save(os.path.join(out_dir, f"{name}.webp"), format="WEBP", quality=q, method=6)
`;

  execFileSync('python3', ['-c', pyScript, path.join(publicDir, 'art'), tmpDir, highQuality ? '1' : '0'], {
    stdio: 'inherit',
  });

  const out = [];
  for (const name of ART_NAMES) {
    const bytes = await fs.readFile(path.join(tmpDir, `${name}.webp`));
    out.push([`art/${name}`, bytes]);
  }
  return out;
}

async function buildAudioSprite(tmpDir, bitrate = '24k') {
  const sampleRate = 32000;
  const guardSec = 0.02;
  const aacPrimingSec = 0.009; // Compensates for AAC-LC decoder priming offset
  const guardWav = path.join(tmpDir, '_guard.wav');

  execFileSync('ffmpeg', [
    '-v', 'error', '-y',
    '-f', 'lavfi', '-i', `anullsrc=r=${sampleRate}:cl=mono`,
    '-t', String(guardSec),
    '-c:a', 'pcm_s16le',
    guardWav,
  ]);

  const concatLines = [];
  const spriteMap = {};
  let cursorSec = 0;

  for (const name of AUDIO_NAMES) {
    const [origStart, origEnd] = AUDIO_WINDOWS[name];
    const wavPath = path.join(tmpDir, `${name}.wav`);
    execFileSync('ffmpeg', [
      '-v', 'error', '-y',
      '-i', path.join(publicDir, 'audio', `${name}.mp3`),
      '-ss', origStart.toFixed(4),
      '-to', origEnd.toFixed(4),
      '-ac', '1',
      '-ar', String(sampleRate),
      '-c:a', 'pcm_s16le',
      wavPath,
    ]);

    const durStr = execFileSync('ffprobe', [
      '-v', 'error',
      '-show_entries', 'format=duration',
      '-of', 'csv=p=0',
      wavPath,
    ], { encoding: 'utf8' }).trim();
    const sliceDur = Number.parseFloat(durStr);

    spriteMap[name] = [
      Number((cursorSec + aacPrimingSec).toFixed(4)),
      Number(sliceDur.toFixed(4)),
      Number(origStart.toFixed(4)),
    ];

    concatLines.push(`file '${wavPath}'`);
    concatLines.push(`file '${guardWav}'`);
    cursorSec += sliceDur + guardSec;
  }

  const listPath = path.join(tmpDir, 'concat.txt');
  const spriteWav = path.join(tmpDir, 'sprite.wav');
  const spriteM4a = path.join(tmpDir, 'sprite.m4a');
  await fs.writeFile(listPath, concatLines.join('\n') + '\n', 'utf8');

  execFileSync('ffmpeg', [
    '-v', 'error', '-y',
    '-f', 'concat', '-safe', '0', '-i', listPath,
    '-c', 'copy',
    spriteWav,
  ]);

  execFileSync('ffmpeg', [
    '-v', 'error', '-y',
    '-i', spriteWav,
    '-ac', '1',
    '-ar', String(sampleRate),
    '-c:a', 'aac',
    '-b:a', bitrate,
    '-movflags', '+faststart',
    spriteM4a,
  ]);

  const spriteBytes = await fs.readFile(spriteM4a);
  const mapBytes = Buffer.from(JSON.stringify(spriteMap), 'utf8');
  return { spriteBytes, mapBytes };
}

function buildSlimBootstrapScript() {
  // Decodes Base122 #p -> unpacks binary table -> inflates deflate-raw JS -> runs app
  return `(()=>{const e=document.getElementById("p"),s=e.textContent;e.remove();const I=[0,10,13,34,38,60],o=[];let c=0,b=0;const p=v=>{c=(c<<7)|v;b+=7;if(b>=8){b-=8;o.push((c>>b)&255);c&=(1<<b)-1}};for(let i=0;i<s.length;i++){const x=s.charCodeAt(i);if(x<128)p(x);else if(x>=1024)p(I[x-1024]);else{const v=x-256;p(I[v>>7]);p(v&127)}}const u=new Uint8Array(o),dv=new DataView(u.buffer),td=new TextDecoder,m=new Map,n=dv.getUint16(0,!0);let a=2;for(let i=0;i<n;i++){const l=u[a++];const k=td.decode(u.subarray(a,a+l));a+=l;const z=dv.getUint32(a,!0);a+=4;m.set(k,u.subarray(a,a+z));a+=z}globalThis.__AGI_PACK__=m;const j=m.get("j");m.delete("j");new Response(new Blob([j]).stream().pipeThrough(new DecompressionStream("deflate-raw"))).text().then(t=>(0,eval)(t))})();`;
}

async function buildLossless() {
  const t0 = performance.now();
  const jsCode = escapeInlineScript(await bundleAppJs());

  const assetPaths = [
    'racer.wasm',
    ...ART_NAMES.map((name) => `art/${name}.png`),
    ...AUDIO_NAMES.map((name) => `audio/${name}.mp3`),
  ];
  const assets = await Promise.all(
    assetPaths.map(async (relPath) => {
      const buf = await fs.readFile(path.join(publicDir, relPath));
      return {
        rawBytes: buf.length,
        tag: `<script type="text/plain" data-agi-asset="${relPath}">${buf.toString('base64')}</script>`,
      };
    }),
  );

  const templateHtml = await fs.readFile(path.join(rootDir, 'index.html'), 'utf8');
  let html = templateHtml
    .replace('<html lang="en">', '<html lang="en" data-agi-singlefile="1">')
    .replace(/\s*<script\s+type="module"\s+src="\/src\/main\.js"><\/script>\s*/i, '\n');

  const payload = [...assets.map((a) => a.tag), `<script>${jsCode}</script>`].join('\n');
  html = html.replace('</body>', () => `${payload}\n</body>`);

  await fs.mkdir(outDir, { recursive: true });
  await fs.writeFile(outFile, html, 'utf8');

  const outStat = await fs.stat(outFile);
  const elapsed = Math.round(performance.now() - t0);
  console.log(`[build-single-html:lossless] Built ${path.relative(rootDir, outFile)} in ${elapsed} ms`);
  console.log(`  Single HTML: ${(outStat.size / (1024 * 1024)).toFixed(2)} MiB`);
}

async function buildSlim() {
  const t0 = performance.now();
  const tmpDir = await fs.mkdtemp(path.join(os.tmpdir(), 'agi-slim-'));

  try {
    // 1. Bundle JS + all 39 verbatim GLSL shaders and deflate-raw compress
    const jsCode = await bundleAppJs();
    const jsRawBuf = Buffer.from(jsCode, 'utf8');
    const jsDeflated = zlib.deflateRawSync(jsRawBuf, { level: 9, memLevel: 9 });

    // 2. Build shader-aware WebP textures & single mono AAC audio sprite in parallel
    const [textures, audio] = await Promise.all([
      buildOptimizedTextures(tmpDir),
      buildAudioSprite(tmpDir),
    ]);

    // 3. Pack everything into one binary buffer and encode with valid-UTF-8 Base122
    const entries = [
      ['j', jsDeflated],
      ...textures,
      ['audio/sprite', audio.spriteBytes],
      ['audio/map', audio.mapBytes],
    ];
    const packedBuf = packEntries(entries);
    const b122Payload = base122Encode(packedBuf);

    // 4. Assemble compact single HTML
    const templateHtml = await fs.readFile(path.join(rootDir, 'index.html'), 'utf8');
    let html = templateHtml
      .replace('<html lang="en">', '<html lang="en" data-agi-singlefile="1">')
      .replace(/\s*<script\s+type="module"\s+src="\/src\/main\.js"><\/script>\s*/i, '\n');

    const bootScript = buildSlimBootstrapScript();
    const payload = `<script type="text/plain" id="p">${b122Payload}</script><script>${bootScript}</script>`;
    html = html.replace('</body>', () => `${payload}</body>`);

    await fs.mkdir(outDir, { recursive: true });
    await fs.writeFile(outFile, html, 'utf8');

    const outStat = await fs.stat(outFile);
    const texTotal = textures.reduce((s, [, b]) => s + b.length, 0);
    const elapsed = Math.round(performance.now() - t0);

    console.log(`[build-single-html:slim] Built ${path.relative(rootDir, outFile)} in ${elapsed} ms`);
    console.log(
      `  JS+GLSL (deflate-raw) : ${(jsRawBuf.length / 1024).toFixed(1)} KiB -> ${(jsDeflated.length / 1024).toFixed(1)} KiB\n` +
        `  6 WebP textures       : ${(texTotal / 1024).toFixed(1)} KiB (${textures.map(([k, b]) => `${k.slice(4)}=${(b.length / 1024).toFixed(1)}K`).join(', ')})\n` +
        `  15-stem audio sprite  : ${(audio.spriteBytes.length / 1024).toFixed(1)} KiB (mono 24k AAC-M4A) + ${audio.mapBytes.length} B map\n` +
        `  Packed binary         : ${(packedBuf.length / 1024).toFixed(1)} KiB -> Base122 ${(Buffer.byteLength(b122Payload, 'utf8') / 1024).toFixed(1)} KiB\n` +
        `  Single HTML total     : ${(outStat.size / 1024).toFixed(1)} KiB (${(outStat.size / (1024 * 1024)).toFixed(3)} MiB)`,
    );
  } finally {
    await fs.rm(tmpDir, { recursive: true, force: true });
  }
}

async function buildPerf() {
  const t0 = performance.now();
  const tmpDir = await fs.mkdtemp(path.join(os.tmpdir(), 'agi-perf-'));

  try {
    // 1. Uncompressed IIFE JS (zero decompression startup delay) + Rust WASM + fast-decode HQ 1024 WebP + 48k mono AAC sprite
    const [jsCodeRaw, wasmBytes, textures, audio] = await Promise.all([
      bundleAppJs(),
      fs.readFile(path.join(publicDir, 'racer.wasm')),
      buildOptimizedTextures(tmpDir, true),
      buildAudioSprite(tmpDir, '48k'),
    ]);
    const jsCode = escapeInlineScript(jsCodeRaw);

    const tag = (key, buf) =>
      `<script type="text/plain" data-agi-asset="${key}">${buf.toString('base64')}</script>`;

    const assetTags = [
      tag('racer.wasm', wasmBytes),
      ...textures.map(([key, buf]) => tag(key, buf)),
      tag('audio/sprite', audio.spriteBytes),
      tag('audio/map', audio.mapBytes),
    ];

    const templateHtml = await fs.readFile(path.join(rootDir, 'index.html'), 'utf8');
    let html = templateHtml
      .replace('<html lang="en">', '<html lang="en" data-agi-singlefile="1" data-agi-perf="1">')
      .replace(/\s*<script\s+type="module"\s+src="\/src\/main\.js"><\/script>\s*/i, '\n');

    const payload = [...assetTags, `<script>${jsCode}</script>`].join('\n');
    html = html.replace('</body>', () => `${payload}\n</body>`);

    await fs.mkdir(outDir, { recursive: true });
    await fs.writeFile(outFile, html, 'utf8');

    const outStat = await fs.stat(outFile);
    const texTotal = textures.reduce((s, [, b]) => s + b.length, 0);
    const elapsed = Math.round(performance.now() - t0);

    console.log(`[build-single-html:perf] Built ${path.relative(rootDir, outFile)} in ${elapsed} ms`);
    console.log(
      `  JS+GLSL (uncompressed): ${(Buffer.byteLength(jsCode) / 1024).toFixed(1)} KiB\n` +
        `  Rust/WASM packer      : ${(wasmBytes.length / 1024).toFixed(1)} KiB\n` +
        `  6 HQ 1024px WebP      : ${(texTotal / 1024).toFixed(1)} KiB\n` +
        `  15-stem 48k AAC sprite: ${(audio.spriteBytes.length / 1024).toFixed(1)} KiB\n` +
        `  Perf Single HTML      : ${(outStat.size / (1024 * 1024)).toFixed(2)} MiB`,
    );
  } finally {
    await fs.rm(tmpDir, { recursive: true, force: true });
  }
}

(IS_PERF ? buildPerf() : IS_LOSSLESS ? buildLossless() : buildSlim()).catch((err) => {
  console.error('[build-single-html] Failed:', err);
  process.exit(1);
});
