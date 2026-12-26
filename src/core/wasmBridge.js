/**
 * Optional WebAssembly bridge for accelerated 32-byte vertex packing (`boot_pack_vertices_32`).
 * When `./racer.wasm` is not present (e.g. pure JS/GLSL source builds), `packVertices32`
 * returns -1 so callers transparently use the bit-exact JS `packVertices32JS` implementation.
 */
import { getEmbeddedBytes, isSingleFileBuild } from './embeddedAssets.js';

export const wasmBridge = (() => {
  const api = { ready: false };
  let cachedBuffer = null;

  function syncViews() {
    const buffer = api.mem.buffer;
    if (buffer !== cachedBuffer) {
      cachedBuffer = buffer;
      api.u8 = new Uint8Array(buffer);
      api.f32 = new Float32Array(buffer);
    }
  }

  function alloc(bytes) {
    const ptr = api.e.wasm_alloc(bytes);
    syncViews();
    return ptr;
  }

  api.alloc = alloc;
  api.free = (ptr, bytes) => {
    if (ptr && bytes) {
      api.e.wasm_free(ptr, bytes);
    }
  };

  api.init = async () => {
    try {
      let result;
      const embedded = getEmbeddedBytes('racer.wasm');
      if (embedded) {
        result = await WebAssembly.instantiate(embedded, {});
      } else if (isSingleFileBuild()) {
        // Slim single-file build omits optional WASM; JS packVertices32JS is bit-exact.
        return false;
      } else {
        const res = await fetch('./racer.wasm');
        if (!res.ok) {
          return false;
        }
        if (
          typeof WebAssembly.instantiateStreaming === 'function' &&
          (res.headers.get('content-type') || '').includes('wasm')
        ) {
          result = await WebAssembly.instantiateStreaming(res, {});
        } else {
          const bytes = await res.arrayBuffer();
          result = await WebAssembly.instantiate(bytes, {});
        }
      }
      api.e = result.instance.exports;
      api.module = result.module;
      api.mem = api.e.memory;
      syncViews();
      api.ready = true;
      return true;
    } catch {
      api.ready = false;
      return false;
    }
  };

  let scratchPtr = 0;
  let scratchCap = 0;

  function ensureScratch(bytes) {
    if (bytes <= scratchCap) {
      return scratchPtr;
    }
    if (scratchPtr) {
      api.free(scratchPtr, scratchCap);
    }
    const nextCap = Math.max(bytes, scratchCap ? scratchCap * 2 : 1048576);
    scratchPtr = alloc(nextCap);
    scratchCap = nextCap;
    return scratchPtr;
  }

  api.boot = {
    releaseScratch() {
      if (scratchPtr) {
        api.free(scratchPtr, scratchCap);
        scratchPtr = 0;
        scratchCap = 0;
      }
    },
    packVertices32(mesh, dstBytes, dstOffset, matA = -1, matB = -1, matC = -1, usedMaterials = null) {
      if (!api.ready || !api.e?.boot_pack_vertices_32 || mesh.count < 64) {
        return -1;
      }
      const count = mesh.count;
      const hasUv = mesh.uv && mesh.uv.length >= count * 2;
      const align4 = (n) => (n + 3) & -4;
      const posOff = 0;
      const normOff = align4(posOff + count * 12);
      const uvOff = align4(normOff + count * 12);
      const matOff = align4(uvOff + (hasUv ? count * 8 : 0));
      const colOff = align4(matOff + count * 16);
      const outOff = align4(colOff + count * 16);
      const maskOff = usedMaterials ? align4(outOff + count * 32) : 0;
      const total = align4(usedMaterials ? maskOff + 256 : outOff + count * 32);

      const base = ensureScratch(total);
      syncViews();
      const f32 = api.f32;
      const copyF32 = (src, len, off) => {
        const idx = (base + off) >>> 2;
        if (src.length === len) {
          f32.set(src, idx);
        } else if (ArrayBuffer.isView(src)) {
          f32.set(src.subarray(0, len), idx);
        } else {
          for (let i = 0; i < len; i++) {
            f32[idx + i] = src[i];
          }
        }
      };

      copyF32(mesh.p, count * 3, posOff);
      copyF32(mesh.n, count * 3, normOff);
      if (hasUv) {
        copyF32(mesh.uv, count * 2, uvOff);
      }
      copyF32(mesh.m, count * 4, matOff);
      copyF32(mesh.c, count * 4, colOff);
      if (usedMaterials) {
        api.u8.set(usedMaterials, base + maskOff);
      }

      const matched = api.e.boot_pack_vertices_32(
        count,
        base + posOff,
        base + normOff,
        hasUv ? base + uvOff : 0,
        base + matOff,
        base + colOff,
        hasUv ? 1 : 0,
        matA,
        matB,
        matC,
        base + outOff,
        usedMaterials ? base + maskOff : 0,
      );
      syncViews();
      dstBytes.set(api.u8.subarray(base + outOff, base + outOff + count * 32), dstOffset);
      if (usedMaterials) {
        usedMaterials.set(api.u8.subarray(base + maskOff, base + maskOff + 256));
      }
      return matched;
    },
  };

  return api;
})();
