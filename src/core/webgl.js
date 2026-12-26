/**
 * WebGL 2 context bootstrap, reversed-Z clip control, async parallel shader compiler,
 * texture/framebuffer management, state cache, and PNG art asset loader.
 */
import {
  FULLSCREEN_VERTEX_SHADER as oo,
  preprocessShader as ws,
} from '../shaders/index.js';
import {
  getEmbeddedAssetBlob,
  getEmbeddedAssetUrl,
  isPerfBuild,
} from './embeddedAssets.js';

export const REQUIRED_TEXTURES = [
  'stage-stock',
  'asphalt',
  'bitumen',
  'wood',
  'concrete',
  'hide',
];
const Js = REQUIRED_TEXTURES;

export let gl = null;
export let canvas = null;
export let glExtensions = {};
export let maxAnisotropy = 0;
export let hasClipControl = false;
export let nearPlane = 0.4;
export let contextLost = false;

let a = null;
let Qe = null;
let Us = false;
const so = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
let Tn = null;
const cn = {};
let Bs = 0;
let Xn = false;

let ro = null;
const rs = new Array(15).fill(null);
const Yn = [];
const Qn = [];
const co = 4;
let xs = false;
let Rs = null;
let Cs = null;
let cs;
let Es = -1;
let As = -1;
let uo = null;
let lo = null;
const Fn = {
  depth: null,
  write: null,
  blend: null,
  cull: null,
};

const Ds = `#version 300 es
precision highp float; precision highp int; precision highp sampler2D; precision highp sampler3D; precision highp sampler2DArray; precision highp samplerCube; precision highp sampler2DShadow; precision highp sampler2DArrayShadow; precision highp usampler2D;
`;

export function initWebGL(canvasEl) {
  Qe = canvasEl;
  canvas = Qe;
  a = Qe.getContext('webgl2', {
    antialias: false,
    alpha: false,
    depth: false,
    stencil: false,
    powerPreference: 'high-performance',
    preserveDrawingBuffer: false,
    desynchronized: isPerfBuild(),
  });
  gl = a;
  if (!a) {
    throw new Error('This game needs WebGL 2. Please open it in a current desktop Chrome, Edge or Firefox.');
  }

  Qe.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
    Us = true;
    contextLost = true;
    if (Tn) return;
    Tn = document.createElement('div');
    Tn.setAttribute('role', 'alert');
    Tn.id = 'gl-lost';
    const msg = document.createElement('p');
    msg.textContent = 'The browser interrupted the graphics connection. Press Reopen AGI Racer to try again.';
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.textContent = 'Reopen AGI Racer';
    btn.addEventListener('click', () => location.reload());
    Tn.append(msg, btn);
    document.body.append(Tn);
    btn.focus();
  });

  Qe.addEventListener('webglcontextrestored', () => {
    if (Tn) {
      Tn.firstChild.textContent = 'Graphics are available. Press Reopen AGI Racer to continue.';
    }
  });

  for (const name of [
    'EXT_color_buffer_float',
    'OES_texture_float_linear',
    'EXT_texture_filter_anisotropic',
    'EXT_clip_control',
    'KHR_parallel_shader_compile',
  ]) {
    cn[name] = a.getExtension(name);
  }
  glExtensions = cn;
  Bs = cn.EXT_texture_filter_anisotropic
    ? Math.min(isPerfBuild() ? 4 : 16, a.getParameter(cn.EXT_texture_filter_anisotropic.MAX_TEXTURE_MAX_ANISOTROPY_EXT) || 8)
    : 0;
  maxAnisotropy = Bs;
  if (!cn.EXT_color_buffer_float) {
    throw new Error('This game needs floating-point render targets (EXT_color_buffer_float), which this GPU/browser does not expose.');
  }
  Xn = !!cn.EXT_clip_control;
  hasClipControl = Xn;
  if (Xn) {
    cn.EXT_clip_control.clipControlEXT(
      cn.EXT_clip_control.LOWER_LEFT_EXT,
      cn.EXT_clip_control.ZERO_TO_ONE_EXT,
    );
  }
  a.depthFunc(a.GREATER);
  a.clearDepth(0);
  nearPlane = Xn ? 0.05 : 0.4;

  ro = {
    [a.SAMPLER_2D]: a.TEXTURE_2D,
    [a.SAMPLER_3D]: a.TEXTURE_3D,
    [a.SAMPLER_CUBE]: a.TEXTURE_CUBE_MAP,
    [a.SAMPLER_2D_ARRAY]: a.TEXTURE_2D_ARRAY,
    [a.SAMPLER_2D_SHADOW]: a.TEXTURE_2D,
    [a.SAMPLER_2D_ARRAY_SHADOW]: a.TEXTURE_2D_ARRAY,
    [a.UNSIGNED_INT_SAMPLER_2D]: a.TEXTURE_2D,
    [a.INT_SAMPLER_2D]: a.TEXTURE_2D,
  };

  lo = {
    r8: [a.R8, a.RED, a.UNSIGNED_BYTE],
    rg8: [a.RG8, a.RG, a.UNSIGNED_BYTE],
    rgba8: [a.RGBA8, a.RGBA, a.UNSIGNED_BYTE],
    r16f: [a.R16F, a.RED, a.HALF_FLOAT],
    rg16f: [a.RG16F, a.RG, a.HALF_FLOAT],
    rgba16f: [a.RGBA16F, a.RGBA, a.HALF_FLOAT],
    r11f: [a.R11F_G11F_B10F, a.RGB, a.UNSIGNED_INT_10F_11F_11F_REV],
    r32f: [a.R32F, a.RED, a.FLOAT],
    rg32f: [a.RG32F, a.RG, a.FLOAT],
    rgba32f: [a.RGBA32F, a.RGBA, a.FLOAT],
    r32ui: [a.R32UI, a.RED_INTEGER, a.UNSIGNED_INT],
    d32f: [a.DEPTH_COMPONENT32F, a.DEPTH_COMPONENT, a.FLOAT],
    d24: [a.DEPTH_COMPONENT24, a.DEPTH_COMPONENT, a.UNSIGNED_INT],
  };

  uo = a.createVertexArray();

  return {
    gl: a,
    canvas: Qe,
    hasClipControl: Xn,
    nearPlane,
  };
}

export function isContextLost() {
  return Us;
}

function ao() {
    if (!xs) {
        xs = true;
        (async ()=>{
            while(Yn.length){
                for(let t = Qn.length - 1; t >= 0; t--){
                    if (Qn[t].done()) {
                        Qn.splice(t, 1);
                    }
                }
                while(Qn.length < co && Yn.length){
                    Yn[0].ask();
                }
                await so(8);
            }
            xs = false;
        })();
    }
}

function vs() {
    cs = undefined;
    Es = -1;
    As = -1;
}
function io(unit, texT, n) {
    if (unit < 15) {
        if (rs[unit] === n) {
            return;
        }
        rs[unit] = n;
    }
    a.activeTexture(a.TEXTURE0 + unit);
    a.bindTexture(texT, n);
}
class Be {
    constructor(e, n, s, c = {}){
        const r = Object.entries(c.defs || {}).map(([u, p])=>`#define ${u} ${p}`).join(`
`) + `
`;
        this.vsrc = Ds + r + ws(n || oo);
        this.fsrc = Ds + r + ws(s || "void main(){}");
        this.p = a.createProgram();
        this.ready = false;
        this.held = true;
        if (isPerfBuild()) {
            // Submit immediately to KHR_parallel_shader_compile without co=4/8ms throttling
            this.ask();
        } else {
            Yn.push(this);
            ao();
        }
    }
    ask() {
        if (!this.held) {
            return;
        }
        this.held = false;
        const e = Yn.indexOf(this);
        if (e >= 0) {
            Yn.splice(e, 1);
        }
        Qn.push(this);
        const n = (s, c)=>{
            const r = a.createShader(s);
            a.shaderSource(r, c);
            a.compileShader(r);
            return r;
        };
        this.vs = n(a.VERTEX_SHADER, this.vsrc);
        this.fs = n(a.FRAGMENT_SHADER, this.fsrc);
        a.attachShader(this.p, this.vs);
        a.attachShader(this.p, this.fs);
        a.linkProgram(this.p);
    }
    done() {
        if (this.held) {
            this.ask();
            return false;
        }
        return this.ready || !cn.KHR_parallel_shader_compile || a.getProgramParameter(this.p, cn.KHR_parallel_shader_compile.COMPLETION_STATUS_KHR);
    }
    finish() {
        if (this.ready) {
            return this;
        }
        if (this.held) {
            this.ask();
        }
        if (!a.getProgramParameter(this.p, a.LINK_STATUS)) {
            throw Error("Graphics unavailable");
        }
        if (this.vs) {
            a.detachShader(this.p, this.vs);
            a.deleteShader(this.vs);
            this.vs = null;
        }
        if (this.fs) {
            a.detachShader(this.p, this.fs);
            a.deleteShader(this.fs);
            this.fs = null;
        }
        this.vsrc = "";
        this.fsrc = "";
        this.u = new Map;
        this.ready = true;
        const e = a.getProgramParameter(this.p, a.ACTIVE_UNIFORMS);
        let unit = 0;
        a.useProgram(this.p);
        Rs = this;
        for(let s = 0; s < e; s++){
            const c = a.getActiveUniform(this.p, s);
            const r = c.name.replace(/\[0\]$/, "");
            const loc = a.getUniformLocation(this.p, c.name);
            if (!loc) {
                continue;
            }
            const texT = ro[c.type];
            if (texT) {
                this.u.set(r, {
                    loc,
                    type: c.type,
                    size: c.size,
                    unit,
                    texT
                });
                a.uniform1i(loc, unit);
                unit++;
            } else {
                this.u.set(r, {
                    loc,
                    type: c.type,
                    size: c.size,
                    unit: -1,
                    texT: 0
                });
            }
        }
        return this;
    }
    use() {
        if (!this.ready) {
            this.finish();
        }
        if (Rs !== this) {
            a.useProgram(this.p);
            Rs = this;
        }
        return this;
    }
    set(e) {
        const n = this.u;
        for(const s in e){
            const c = e[s];
            if (c == null) {
                continue;
            }
            const r = n.get(s);
            if (!r) {
                continue;
            }
            if (r.unit >= 0) {
                io(r.unit, r.texT, c.t || c);
                continue;
            }
            const u = r.loc;
            switch(r.type){
                case a.FLOAT:
                    if (typeof c === "number") {
                        if (r.val === c) {
                            break;
                        }
                        r.val = c;
                        a.uniform1f(u, c);
                    } else {
                        r.val = undefined;
                        a.uniform1fv(u, c);
                    }
                    break;
                case a.FLOAT_VEC2:
                    if (r.size === 1) {
                        const p = c[0];
                        const m = c[1];
                        if (r.v0 === p && r.v1 === m) {
                            break;
                        }
                        r.v0 = p;
                        r.v1 = m;
                        a.uniform2f(u, p, m);
                    } else {
                        a.uniform2fv(u, c);
                    }
                    break;
                case a.FLOAT_VEC3:
                    if (r.size === 1) {
                        const p = c[0];
                        const m = c[1];
                        const y = c[2];
                        if (r.v0 === p && r.v1 === m && r.v2 === y) {
                            break;
                        }
                        r.v0 = p;
                        r.v1 = m;
                        r.v2 = y;
                        a.uniform3f(u, p, m, y);
                    } else {
                        a.uniform3fv(u, c);
                    }
                    break;
                case a.FLOAT_VEC4:
                    if (r.size === 1) {
                        const p = c[0];
                        const m = c[1];
                        const y = c[2];
                        const g = c[3];
                        if (r.v0 === p && r.v1 === m && r.v2 === y && r.v3 === g) {
                            break;
                        }
                        r.v0 = p;
                        r.v1 = m;
                        r.v2 = y;
                        r.v3 = g;
                        a.uniform4f(u, p, m, y, g);
                    } else {
                        a.uniform4fv(u, c);
                    }
                    break;
                case a.INT:
                case a.BOOL:
                    if (r.val === c) {
                        break;
                    }
                    r.val = c;
                    a.uniform1i(u, c);
                    break;
                case a.INT_VEC2:
                    a.uniform2iv(u, c);
                    break;
                case a.UNSIGNED_INT:
                    if (r.val === c) {
                        break;
                    }
                    r.val = c;
                    a.uniform1ui(u, c);
                    break;
                case a.FLOAT_MAT4:
                    a.uniformMatrix4fv(u, false, c);
                    break;
                case a.FLOAT_MAT3:
                    a.uniformMatrix3fv(u, false, c);
                    break;
            }
        }
        return this;
    }
}

function be(t, e, fmt, { data = null, filter = "linear", wrap = "clamp", mips = 1, compare = false, layers = 0, depth3 = 0, cube = false, aniso = 0 } = {}) {
    const t_1 = a.createTexture();
    const T = cube ? a.TEXTURE_CUBE_MAP : depth3 ? a.TEXTURE_3D : layers ? a.TEXTURE_2D_ARRAY : a.TEXTURE_2D;
    const [S, _, I] = lo[fmt];
    a.activeTexture(a.TEXTURE0 + 15);
    a.bindTexture(T, t_1);
    if (mips < 0) {
        mips = Math.floor(Math.log2(Math.max(t, e, depth3))) + 1;
    }
    if (depth3 || layers) {
        a.texStorage3D(T, mips, S, t, e, depth3 || layers);
    } else {
        a.texStorage2D(T, mips, S, t, e);
    }
    if (data) {
        const h = I === a.HALF_FLOAT && data instanceof Float32Array ? a.FLOAT : I;
        a.pixelStorei(a.UNPACK_ALIGNMENT, 1);
        if (depth3 || layers) {
            a.texSubImage3D(T, 0, 0, 0, 0, t, e, depth3 || layers, _, h, data);
        } else {
            a.texSubImage2D(T, 0, 0, 0, t, e, _, h, data);
        }
        if (mips > 1) {
            a.generateMipmap(T);
        }
    }
    const D = filter === "linear";
    a.texParameteri(T, a.TEXTURE_MAG_FILTER, D ? a.LINEAR : a.NEAREST);
    a.texParameteri(T, a.TEXTURE_MIN_FILTER, mips > 1 ? D ? a.LINEAR_MIPMAP_LINEAR : a.NEAREST_MIPMAP_NEAREST : D ? a.LINEAR : a.NEAREST);
    const M = wrap === "repeat" ? a.REPEAT : wrap === "mirror" ? a.MIRRORED_REPEAT : a.CLAMP_TO_EDGE;
    a.texParameteri(T, a.TEXTURE_WRAP_S, wrap === "repeatX" ? a.REPEAT : M);
    a.texParameteri(T, a.TEXTURE_WRAP_T, M);
    if (depth3) {
        a.texParameteri(T, a.TEXTURE_WRAP_R, M);
    }
    if (compare) {
        a.texParameteri(T, a.TEXTURE_COMPARE_MODE, a.COMPARE_REF_TO_TEXTURE);
        a.texParameteri(T, a.TEXTURE_COMPARE_FUNC, a.GEQUAL);
    }
    if (aniso && Bs) {
        a.texParameterf(T, cn.EXT_texture_filter_anisotropic.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(Bs, aniso >= 8 ? 16 : 8));
    }
    return {
        t: t_1,
        T,
        w: t,
        h: e,
        fmt,
        mips,
        layers,
        depth3,
        cube
    };
}
function _n(t) {
    a.activeTexture(a.TEXTURE0 + 15);
    a.bindTexture(t.T, t.t);
    a.generateMipmap(t.T);
}
function mn(t) {
    if (t) {
        for(let e = 0; e < 15; e++){
            if (rs[e] === t.t) {
                rs[e] = null;
            }
        }
        a.deleteTexture(t.t);
    }
}
function fo(colors, depth) {
    const f = a.createFramebuffer();
    a.bindFramebuffer(a.FRAMEBUFFER, f);
    cs = f;
    const s = (p, m)=>{
        const y = m.tex || m;
        const g = m.level || 0;
        if (y.layers || y.depth3) {
            a.framebufferTextureLayer(a.FRAMEBUFFER, p, y.t, g, m.layer || 0);
        } else {
            a.framebufferTexture2D(a.FRAMEBUFFER, p, y.cube ? a.TEXTURE_CUBE_MAP_POSITIVE_X + (m.face || 0) : a.TEXTURE_2D, y.t, g);
        }
    };
    colors.forEach((p, m)=>s(a.COLOR_ATTACHMENT0 + m, p));
    if (depth) {
        s(a.DEPTH_ATTACHMENT, depth);
    }
    a.drawBuffers(colors.length ? colors.map((p, m)=>a.COLOR_ATTACHMENT0 + m) : [
        a.NONE
    ]);
    const c = colors[0] || depth;
    const r = c.tex || c;
    const u = c.level || 0;
    return {
        f,
        w: Math.max(1, r.w >> u),
        h: Math.max(1, r.h >> u),
        colors,
        depth
    };
}
function Xe(t, e, n) {
    const s = t ? t.f : null;
    const c = e || (t ? t.w : Qe.width);
    const r = n || (t ? t.h : Qe.height);
    if (cs !== s) {
        a.bindFramebuffer(a.FRAMEBUFFER, s);
        cs = s;
    }
    if (Es !== c || As !== r) {
        a.viewport(0, 0, c, r);
        Es = c;
        As = r;
    }
}

function gn(t) {
    if (Cs !== t) {
        a.bindVertexArray(t);
        Cs = t;
    }
}
function ho() {
    gn(uo);
    a.drawArrays(a.TRIANGLES, 0, 3);
}

function Ue(t) {
    const e = t.depth ?? false;
    const n = t.write ?? false;
    const s = t.blend || "none";
    const c = t.cull || "none";
    if (e !== Fn.depth) {
        if (e) {
            a.enable(a.DEPTH_TEST);
        } else {
            a.disable(a.DEPTH_TEST);
        }
        Fn.depth = e;
    }
    if (n !== Fn.write) {
        a.depthMask(n);
        Fn.write = n;
    }
    if (s !== Fn.blend) {
        if (s === "none") {
            a.disable(a.BLEND);
        } else {
            a.enable(a.BLEND);
            switch(s){
                case "add":
                    a.blendFunc(a.ONE, a.ONE);
                    break;
                case "premul":
                    a.blendFunc(a.ONE, a.ONE_MINUS_SRC_ALPHA);
                    break;
                case "alpha":
                    a.blendFuncSeparate(a.SRC_ALPHA, a.ONE_MINUS_SRC_ALPHA, a.ONE, a.ONE_MINUS_SRC_ALPHA);
                    break;
                default:
                    if (s === "multiply") {
                        a.blendFunc(a.DST_COLOR, a.ZERO);
                    }
            }
        }
        Fn.blend = s;
    }
    if (c !== Fn.cull) {
        if (c === "none") {
            a.disable(a.CULL_FACE);
        } else {
            a.enable(a.CULL_FACE);
            a.cullFace(c === "back" ? a.BACK : a.FRONT);
        }
        Fn.cull = c;
    }
}
function En(t, e, n, s, c) {
    Xe(e, s, c);
    t.use();
    if (n) {
        t.set(n);
    }
    ho();
}

const preloadedImages = new Map();

function decodeArtSource(t) {
    if (isPerfBuild() && typeof createImageBitmap === 'function') {
        const blob =
            getEmbeddedAssetBlob(`art/${t}`, 'image/webp') ||
            getEmbeddedAssetBlob(`art/${t}.png`, 'image/png');
        if (blob) {
            return createImageBitmap(blob, {
                premultiplyAlpha: 'none',
                colorSpaceConversion: 'none',
            }).then((bmp) => ({
                source: bmp,
                width: bmp.width,
                height: bmp.height,
                release: () => bmp.close?.(),
            }));
        }
    }
    return (async () => {
        const e = new Image;
        const embedded =
            getEmbeddedAssetUrl(`art/${t}`, 'image/webp') ||
            getEmbeddedAssetUrl(`art/${t}.png`, 'image/png');
        e.src = embedded ? embedded.url : `./art/${t}.png`;
        try {
            await e.decode();
        } catch {
            throw Error(`Cannot decode required texture art/${t}.png`);
        } finally {
            embedded?.revoke?.();
        }
        return {
            source: e,
            width: e.width,
            height: e.height,
            release: null,
        };
    })();
}

export function preloadArtTextures(names = Js) {
    for (const t of names) {
        if (Js.includes(t) && !preloadedImages.has(t)) {
            preloadedImages.set(t, decodeArtSource(t));
        }
    }
}

async function _s(t) {
    if (!Js.includes(t)) {
        throw Error(`Missing required texture art/${t}.png`);
    }
    const pending = preloadedImages.get(t) || decodeArtSource(t);
    preloadedImages.delete(t);
    const decoded = await pending;
    try {
        if (Math.max(decoded.width, decoded.height) > a.getParameter(a.MAX_TEXTURE_SIZE)) {
            throw Error(`Texture art/${t}.png exceeds the device texture limit.`);
        }
        const n = t === "asphalt" ? "repeat" : [
            "concrete",
            "wood",
            "hide",
            "bitumen"
        ].includes(t) ? "mirror" : "clamp";
        const s = be(decoded.width, decoded.height, "rgba8", {
            mips: -1,
            aniso: 8,
            wrap: n
        });
        a.texSubImage2D(s.T, 0, 0, 0, a.RGBA, a.UNSIGNED_BYTE, decoded.source);
        _n(s);
        if (a.getError() !== a.NO_ERROR) {
            throw Error(`Failed to upload required texture art/${t}.png`);
        }
        return s;
    } finally {
        decoded.release?.();
    }
}
function Gs(t, e) {
    const n = t.i;
    const s = [];
    let c = 0;
    for(let r = 0; r < n.length; r += 3){
        if (t.m[n[r] * 4] === e) {
            s.push(n[r], n[r + 1], n[r + 2]);
        } else if (c === r) {
            c += 3;
        } else {
            n[c++] = n[r];
            n[c++] = n[r + 1];
            n[c++] = n[r + 2];
        }
    }
    for (const r of s){
        n[c++] = r;
    }
    return s.length;
}
function yo() {
    const t = a.getError();
    if (t !== a.NO_ERROR) {
        for(let e = 0; e < 12 && a.getError() !== a.NO_ERROR; e++);
    }
    return t;
}
function an(t, e, n) {
    const s = fo(t, e);
    const c = a.checkFramebufferStatus(a.FRAMEBUFFER);
    const r = yo();
    if (c === a.FRAMEBUFFER_COMPLETE && r === a.NO_ERROR) {
        return s;
    }
    a.deleteFramebuffer(s.f);
    vs();
    throw Error(`${n} framebuffer unavailable (status ${c}, GL ${r})`);
}

export {
  Be as ShaderProgram,
  be as createTexture,
  _n as generateMipmaps,
  mn as deleteTexture,
  fo as createFramebuffer,
  an as createCheckedFramebuffer,
  Xe as bindFramebuffer,
  vs as resetViewportCache,
  gn as bindVAO,
  ho as drawFullscreenTriangle,
  Ue as setRenderState,
  En as drawFullscreenPass,
  _s as loadArtTexture,
  yo as drainGLErrors,
};
