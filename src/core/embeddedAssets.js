/**
 * Optional inline-asset lookup for single-file HTML builds (`npm run build:single`).
 * Supports both:
 *   1. Packed binary single-file builds (`globalThis.__AGI_PACK__`, ultra-slim mode)
 *   2. Individual `<script type="text/plain" data-agi-asset="...">` tags (lossless mode)
 *
 * In normal dev / multi-file builds neither exists, so every helper returns `null`
 * and loaders fall back cleanly to normal relative URL fetches.
 */
function consumePackedBytes(key) {
  const pack = globalThis.__AGI_PACK__;
  if (!(pack instanceof Map)) {
    return null;
  }
  const bytes = pack.get(key);
  if (!bytes) {
    return null;
  }
  pack.delete(key);
  return bytes;
}

function consumeAssetBase64(key) {
  if (typeof document === 'undefined') {
    return null;
  }
  const el = document.querySelector(`script[data-agi-asset="${key}"]`);
  if (!el) {
    return null;
  }
  const b64 = el.textContent.trim();
  el.remove();
  return b64 || null;
}

function base64ToUint8Array(b64) {
  if (typeof Uint8Array.fromBase64 === 'function') {
    return Uint8Array.fromBase64(b64);
  }
  const bin = atob(b64);
  const len = bin.length;
  const out = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    out[i] = bin.charCodeAt(i);
  }
  return out;
}

export function getEmbeddedBytes(key) {
  const packed = consumePackedBytes(key);
  if (packed) {
    return packed;
  }
  const b64 = consumeAssetBase64(key);
  return b64 ? base64ToUint8Array(b64) : null;
}

export function getEmbeddedDataUrl(key, mime) {
  const b64 = consumeAssetBase64(key);
  return b64 ? `data:${mime};base64,${b64}` : null;
}

/**
 * Returns `{ url, revoke }` for an embedded image/binary asset, checking packed
 * binary entries first (zero Base64 re-encoding via Blob URL) and falling back
 * to legacy `<script data-agi-asset>` data URLs.
 */
export function getEmbeddedAssetUrl(key, mime) {
  const packed = consumePackedBytes(key);
  if (packed) {
    const url = URL.createObjectURL(new Blob([packed], { type: mime }));
    return {
      url,
      revoke: () => URL.revokeObjectURL(url),
    };
  }
  const dataUrl = getEmbeddedDataUrl(key, mime);
  return dataUrl ? { url: dataUrl, revoke: null } : null;
}

/**
 * Returns `{ bytes, map }` when a slim single-file build packs all 15 audio
 * stems into a single mono audio sprite.
 */
export function getEmbeddedAudioSprite() {
  const bytes = getEmbeddedBytes('audio/sprite');
  const mapBytes = getEmbeddedBytes('audio/map');
  if (!bytes || !mapBytes) {
    return null;
  }
  const map = JSON.parse(new TextDecoder().decode(mapBytes));
  return { bytes, map };
}

export function isSingleFileBuild() {
  return (
    typeof document !== 'undefined' &&
    document.documentElement?.dataset?.agiSinglefile === '1'
  );
}

export function isPerfBuild() {
  return (
    typeof document !== 'undefined' &&
    document.documentElement?.dataset?.agiPerf === '1'
  );
}

/**
 * Returns `{ bytes, mime }` for an embedded texture so perf builds can decode
 * off the main thread via `createImageBitmap(new Blob([bytes], { type: mime }))`.
 */
export function getEmbeddedAssetBlob(key, mime) {
  const bytes = getEmbeddedBytes(key);
  return bytes ? new Blob([bytes], { type: mime }) : null;
}
