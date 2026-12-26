/**
 * Procedural MeshBuilder (surfaces, lofts, ribbons, tubes, boxes, rocks),
 * 32-byte interleaved vertex packing, glass-pane triangle sorting, and VAO uploader.
 */
import {
  TAU as a1,
  saturate as H1,
  vec3 as b,
  valueNoise3D as eo,
} from './math.js';
import { gl as a, bindVAO as gn } from './webgl.js';
import { wasmBridge as os } from './wasmBridge.js';

const X1 = {
    PAVE: 4,
    CLOTH: 7,
    LEAF: 8,
    BARK: 9,
    ROCK: 10,
    GROUND: 11,
    METAL: 12
};
const Ts = [
    1,
    1,
    1
];
const ks = [];
function Is(t) {
    if (ks[t]) {
        return ks[t];
    }
    const e = new Float64Array(2 * t);
    const n = 1 / t;
    for(let s = 0; s < t; ++s){
        const c = s * n * a1;
        e[s * 2] = Math.cos(c);
        e[s * 2 + 1] = Math.sin(c);
    }
    if (t <= 256) {
        ks[t] = e;
    }
    return e;
}
class Y1 {
    constructor(){
        this.p = [];
        this.n = [];
        this.uv = [];
        this.m = [];
        this.c = [];
        this.i = [];
    }
    get count() {
        return this.p.length / 3;
    }
    vert(e, n, s, c, r) {
        const u = this.p.length / 3;
        this.p.push(e[0], e[1], e[2]);
        this.n.push(n[0], n[1], n[2]);
        this.uv.push(s, c);
        this.m.push(r.mat ?? 0, r.ao ?? 1, r.aw ?? 0, r.at ?? 0);
        const p = r.col || Ts;
        this.c.push(p[0], p[1], p[2], r.glow ?? 0);
        return u;
    }
    tri(e, n, s) {
        this.i.push(e, n, s);
    }
    surf(e, n, s, c = {}) {
        const r = e + 1;
        const u = new Array(r * (n + 1));
        const p = 1 / e;
        const m = 1 / n;
        const y = !!c.closeU;
        const g = !!c.closeV;
        for(let K = 0; K <= n; K++){
            const st = K * m;
            const Ot = K * r;
            for(let gt = 0; gt <= e; gt++){
                u[Ot + gt] = y && gt === e ? u[Ot] : s(gt * p, st);
            }
        }
        const U = this.p.length / 3;
        const k = c.flip ? -1 : 1;
        const c_uvs = c.uvs;
        const S = c_uvs ? c_uvs[0] : 1;
        const _ = c_uvs ? c_uvs[1] : 1;
        const I = c.attr || null;
        const D = I && I.length >= 4;
        const M = c.uvf || null;
        const h = c.mat ?? 0;
        const i = c.ao ?? 1;
        const A = c.aw ?? 0;
        const w = c.at ?? 0;
        const G = c.col || Ts;
        const J = c.glow ?? 0;
        const Q = this.p;
        const dt = this.n;
        const j = this.uv;
        const Pt = this.m;
        const jt = this.c;
        const Y = [
            0,
            0,
            0
        ];
        for(let K = 0; K <= n; K++){
            const st = K * m;
            const Ot = K * r;
            const gt = (g ? (K - 1 + n) % n : K > 0 ? K - 1 : 0) * r;
            const vt = (g ? (K + 1) % n : K < n ? K + 1 : n) * r;
            for(let Nt = 0; Nt <= e; Nt++){
                const et = y ? (Nt - 1 + e) % e : Nt > 0 ? Nt - 1 : 0;
                const ut = y ? (Nt + 1) % e : Nt < e ? Nt + 1 : e;
                let Tt = u[Ot + et];
                let tt = u[Ot + ut];
                let pt = u[gt + Nt];
                let Ct = u[vt + Nt];
                let e1 = tt[0] - Tt[0];
                let u1 = tt[1] - Tt[1];
                let Jt = tt[2] - Tt[2];
                let o1 = Ct[0] - pt[0];
                let Zt = Ct[1] - pt[1];
                let n1 = Ct[2] - pt[2];
                let f1 = u1 * n1 - Jt * Zt;
                let t1 = Jt * o1 - e1 * n1;
                let h1 = e1 * Zt - u1 * o1;
                let Qt = f1 * f1 + t1 * t1 + h1 * h1;
                if (Qt < 1e-18) {
                    const Xt = K === 0 ? n > 0 ? 1 : 0 : K === n ? n > 0 ? n - 1 : 0 : K;
                    const Yt = Xt * r;
                    const O = (Xt > 0 ? Xt - 1 : 0) * r;
                    const z = (Xt < n ? Xt + 1 : n) * r;
                    Tt = u[Yt + et];
                    tt = u[Yt + ut];
                    pt = u[O + Nt];
                    Ct = u[z + Nt];
                    e1 = tt[0] - Tt[0];
                    u1 = tt[1] - Tt[1];
                    Jt = tt[2] - Tt[2];
                    o1 = Ct[0] - pt[0];
                    Zt = Ct[1] - pt[1];
                    n1 = Ct[2] - pt[2];
                    f1 = u1 * n1 - Jt * Zt;
                    t1 = Jt * o1 - e1 * n1;
                    h1 = e1 * Zt - u1 * o1;
                    Qt = f1 * f1 + t1 * t1 + h1 * h1;
                }
                const v = Qt > 1e-18 ? k / Math.sqrt(Qt) : 0;
                f1 *= v;
                t1 *= v;
                h1 *= v;
                const ot = u[Ot + Nt];
                const it = Nt * p;
                Q.push(ot[0], ot[1], ot[2]);
                dt.push(f1, t1, h1);
                if (M) {
                    const Xt = M(it, st, ot);
                    j.push(Xt[0], Xt[1]);
                } else {
                    j.push(it * S, st * _);
                }
                if (I) {
                    let Xt;
                    if (D) {
                        Y[0] = f1;
                        Y[1] = t1;
                        Y[2] = h1;
                        Xt = I(it, st, ot, Y);
                    } else {
                        Xt = I(it, st, ot);
                    }
                    Pt.push(Xt.mat ?? h, Xt.ao ?? i, Xt.aw ?? A, Xt.at ?? w);
                    const Yt = Xt.col || G;
                    jt.push(Yt[0], Yt[1], Yt[2], Xt.glow ?? J);
                } else {
                    Pt.push(h, i, A, w);
                    jt.push(G[0], G[1], G[2], J);
                }
            }
        }
        const at = c.skip || null;
        const V = this.i;
        if (c.flip) {
            for(let K = 0; K < n; K++){
                const st = (K + 0.5) * m;
                const Ot = K * r;
                for(let gt = 0; gt < e; gt++){
                    if (at && at((gt + 0.5) * p, st, u[Ot + gt])) {
                        continue;
                    }
                    const vt = U + Ot + gt;
                    const Nt = vt + 1;
                    const et = vt + r;
                    const ut = et + 1;
                    V.push(vt, ut, Nt, vt, et, ut);
                }
            }
        } else {
            for(let K = 0; K < n; K++){
                const st = (K + 0.5) * m;
                const Ot = K * r;
                for(let gt = 0; gt < e; gt++){
                    if (at && at((gt + 0.5) * p, st, u[Ot + gt])) {
                        continue;
                    }
                    const vt = U + Ot + gt;
                    const Nt = vt + 1;
                    const et = vt + r;
                    const ut = et + 1;
                    V.push(vt, Nt, ut, vt, ut, et);
                }
            }
        }
        return this;
    }
    ringFaces(e, n, s, c, r, u) {
        const p = n + 1;
        const m = p * 3;
        const y = this.p;
        const g = this.n;
        const U = c.mat ?? 0;
        const k = c.ao ?? 1;
        const N = c.aw ?? 0;
        const S = c.at ?? 0;
        const _ = c.col || Ts;
        const I = c.glow ?? 0;
        const D = u ? c.us ?? 1 : c.uvs ? c.uvs[0] : 1;
        const M = u ? c.vs ?? 1 : c.uvs ? c.uvs[1] : 1;
        const h = 1 / n;
        const i = 1 / s;
        const A = this.i;
        for(let w = 0; w <= s; w++){
            const G = e + p * w;
            const J = (u ? u[w] : w * i) * M;
            for(let Q = 0; Q <= n; Q++){
                const dt = G + Q;
                const j = 3 * dt;
                const Pt = Q === 0 ? m - 6 : -3;
                const jt = Q === n ? 6 - m : 3;
                let Y;
                let at;
                let V;
                let K;
                let st = w;
                while(true){
                    const gt = j + (st - w) * m;
                    const vt = gt + Pt;
                    const Nt = gt + jt;
                    const et = st === 0 ? gt : gt - m;
                    const ut = st === s ? gt : gt + m;
                    const Tt = y[Nt] - y[vt];
                    const tt = y[Nt + 1] - y[vt + 1];
                    const pt = y[Nt + 2] - y[vt + 2];
                    const Ct = y[ut] - y[et];
                    const e1 = y[ut + 1] - y[et + 1];
                    const u1 = y[ut + 2] - y[et + 2];
                    Y = tt * u1 - pt * e1;
                    at = pt * Ct - Tt * u1;
                    V = Tt * e1 - tt * Ct;
                    K = Y * Y + at * at + V * V;
                    if (!(K < 1e-18) || st !== w || w > 0 && w < s) {
                        break;
                    }
                    st = w === 0 ? 1 : s - 1;
                }
                const Ot = K > 1e-18 ? r / Math.sqrt(K) : 0;
                g.push(Y * Ot, at * Ot, V * Ot);
                this.uv.push(Q * h * D, J);
                this.m.push(U, k, N, S);
                this.c.push(_[0], _[1], _[2], I);
                if (Q < n && w < s) {
                    if (r < 0) {
                        A.push(dt, dt + p + 1, dt + 1, dt, dt + p, dt + p + 1);
                    } else {
                        A.push(dt, dt + 1, dt + p + 1, dt, dt + p + 1, dt + p);
                    }
                }
            }
        }
        return this;
    }
    tube(e, n, s, c = {}) {
        const c_closed = c.closed;
        if (c_closed && b.dist(e[0], e[e.length - 1]) > 0.0001) {
            e = [
                ...e,
                e[0]
            ];
        }
        const e_length = e.length;
        const p = e_length - 1;
        const m = [];
        const y = [];
        const g = [];
        for(let D = 0; D < e_length; D++){
            const M = c_closed ? e[(D - 1 + p) % p] : e[Math.max(0, D - 1)];
            const h = c_closed ? e[(D + 1) % p] : e[Math.min(e_length - 1, D + 1)];
            m.push(b.norm(b.sub(h, M)));
        }
        let U = b.cross(m[0], Math.abs(m[0][1]) < 0.9 ? [
            0,
            1,
            0
        ] : [
            1,
            0,
            0
        ]);
        U = b.norm(U);
        for(let D = 0; D < e_length; D++){
            U = b.norm(b.sub(U, b.mul(m[D], b.dot(U, m[D]))));
            y.push(U);
            g.push(b.cross(m[D], U));
        }
        if (c_closed) {
            const D = Math.atan2(b.dot(b.cross(y[p], y[0]), m[0]), b.dot(y[p], y[0]));
            for(let M = 1; M < e_length; M++){
                const h = Math.cos(D * M / p);
                const i = Math.sin(D * M / p);
                y[M] = b.add(b.mul(y[M], h), b.mul(b.cross(m[M], y[M]), i));
                g[M] = b.cross(m[M], y[M]);
            }
        }
        const k = typeof n === "function" ? n : ()=>n;
        let N = 0;
        const S = e.map((D, M)=>{
            if (M) {
                return N += b.dist(D, e[M - 1]);
            }
            return 0;
        });
        const _ = Is(s);
        const I = (D)=>Math.round(D * (e_length - 1));
        if (typeof n === "number" && p > 0 && Number.isInteger(s) && s >= 3 && !c.mod && !c.attr && !c.skip && !c.uvf && !c.closeV && this.surf === Y1.prototype.surf) {
            const D = this.p;
            const M = D.length / 3;
            const h = c.flat ?? 1;
            for(let i = 0; i < e_length; ++i){
                const A = e[i];
                const w = y[i];
                const G = g[i];
                const J = D.length;
                for(let Q = 0; Q < 2 * s; Q += 2){
                    const dt = _[Q] * n;
                    const j = _[Q + 1] * n * h;
                    D.push(A[0] + w[0] * dt + G[0] * j, A[1] + w[1] * dt + G[1] * j, A[2] + w[2] * dt + G[2] * j);
                }
                D.push(D[J], D[J + 1], D[J + 2]);
            }
            return this.ringFaces(M, s, p, c, c.flip ? -1 : 1, S);
        }
        return this.surf(s, e_length - 1, (D, M)=>{
            const h = I(M);
            const i = D * a1;
            const A = k(M) * (c.mod ? c.mod(i, M) : 1);
            const w = 2 * Math.round(D * s);
            const G = _[w] * A;
            const J = _[w + 1] * A * (c.flat ?? 1);
            return [
                e[h][0] + y[h][0] * G + g[h][0] * J,
                e[h][1] + y[h][1] * G + g[h][1] * J,
                e[h][2] + y[h][2] * G + g[h][2] * J
            ];
        }, {
            ...c,
            closeU: true,
            uvf: c.uvf || ((D, M)=>[
                    D * (c.us ?? 1),
                    S[I(M)] * (c.vs ?? 1)
                ])
        });
    }
    sphere(e, n, s, c, r = {}) {
        const u = Array.isArray(n) ? n : [
            n,
            n,
            n
        ];
        const p = Is(s);
        if (Number.isInteger(c) && c > 0 && Number.isInteger(s) && s >= 3 && !r.disp && !r.attr && !r.skip && !r.uvf && !r.closeV && this.surf === Y1.prototype.surf) {
            const U = this.p;
            const k = U.length / 3;
            const N = 1 / c;
            for(let S = 0; S <= c; ++S){
                const _ = S * N * Math.PI;
                const I = e[1] - Math.cos(_) * u[1];
                const D = Math.sin(_);
                const M = U.length;
                for(let h = 0; h < 2 * s; h += 2){
                    U.push(e[0] + p[h + 1] * D * u[0], I, e[2] + p[h] * D * u[2]);
                }
                U.push(U[M], U[M + 1], U[M + 2]);
            }
            return this.ringFaces(k, s, c, r, 1, null);
        }
        let m = -1;
        let y;
        let g;
        return this.surf(s, c, (U, k)=>{
            const N = 2 * Math.round(U * s);
            const S = U * a1;
            const _ = k * Math.PI;
            if (m !== k) {
                m = k;
                y = Math.sin(_);
                g = Math.cos(_);
            }
            const I = r.disp ? 1 + r.disp(S, _) : 1;
            return [
                e[0] + p[N + 1] * y * u[0] * I,
                e[1] - g * u[1] * I,
                e[2] + p[N] * y * u[2] * I
            ];
        }, {
            ...r,
            closeU: true,
            flip: false
        });
    }
    add(e, n, s) {
        const count = this.count;
        const { n: n_1, p: p_1 } = e;
        const p_1_length = p_1.length;
        const m = n || null;
        let y = 1;
        if (m) {
            const M = m[0];
            const h = m[1];
            const i = m[2];
            const A = m[4];
            const w = m[5];
            const G = m[6];
            const J = m[8];
            const Q = m[9];
            const dt = m[10];
            const j = m[12];
            const Pt = m[13];
            const jt = m[14];
            const Y = w * dt - G * Q;
            const at = G * J - A * dt;
            const V = A * Q - w * J;
            const K = Q * i - dt * h;
            const st = dt * M - J * i;
            const Ot = J * h - Q * M;
            const gt = h * G - i * w;
            const vt = i * A - M * G;
            const Nt = M * w - h * A;
            y = M * Y + A * K + J * gt;
            const et = y < 0 ? -1 : 1;
            const ut = this.p;
            const Tt = this.n;
            for(let tt = 0; tt < p_1_length; tt += 3){
                const pt = p_1[tt];
                const Ct = p_1[tt + 1];
                const e1 = p_1[tt + 2];
                ut.push(M * pt + A * Ct + J * e1 + j, h * pt + w * Ct + Q * e1 + Pt, i * pt + G * Ct + dt * e1 + jt);
                const u1 = n_1[tt];
                const Jt = n_1[tt + 1];
                const o1 = n_1[tt + 2];
                const Zt = Y * u1 + K * Jt + gt * o1;
                const n1 = at * u1 + st * Jt + vt * o1;
                const f1 = V * u1 + Ot * Jt + Nt * o1;
                const t1 = et / (Math.sqrt(Zt * Zt + n1 * n1 + f1 * f1) || 1);
                Tt.push(Zt * t1, n1 * t1, f1 * t1);
            }
        } else {
            const M = this.p;
            const h = this.n;
            for(let i = 0; i < p_1_length; i += 3){
                M.push(p_1[i], p_1[i + 1], p_1[i + 2]);
                h.push(n_1[i], n_1[i + 1], n_1[i + 2]);
            }
        }
        const { uv, m: m_1, c: c_1, i: i_1 } = e;
        const S = this.uv;
        const _ = this.m;
        const I = this.c;
        const D = this.i;
        for(let M = 0, h = uv.length; M < h; M++){
            S.push(uv[M]);
        }
        for(let M = 0, h = m_1.length; M < h; M++){
            _.push(m_1[M]);
        }
        for(let M = 0, h = c_1.length; M < h; M++){
            I.push(c_1[M]);
        }
        if (s) {
            const M = count * 4;
            for(let h = M; h < _.length; h += 4){
                if (s.mat != null) {
                    _[h] = s.mat;
                }
                if (s.ao != null) {
                    _[h + 1] *= s.ao;
                }
                if (s.aw != null) {
                    _[h + 2] = s.aw;
                }
                if (s.at != null) {
                    _[h + 3] = s.at;
                }
                if (s.col) {
                    I[h] = s.col[0];
                    I[h + 1] = s.col[1];
                    I[h + 2] = s.col[2];
                }
                if (s.glow != null) {
                    I[h + 3] = s.glow;
                }
            }
        }
        if (y < 0) {
            for(let M = 0, h = i_1.length; M < h; M += 3){
                D.push(i_1[M] + count, i_1[M + 2] + count, i_1[M + 1] + count);
            }
        } else {
            for(let M = 0, h = i_1.length; M < h; M++){
                D.push(i_1[M] + count);
            }
        }
        return this;
    }
    bounds() {
        let e = 0;
        let y0 = 1000000000;
        let y1 = -1000000000;
        let c = 0;
        const r = this.p;
        for(let p = 0; p < r.length; p += 3){
            const m = r[p];
            const y = r[p + 1];
            const g = r[p + 2];
            if (y < y0) {
                y0 = y;
            }
            if (y > y1) {
                y1 = y;
            }
            const U = m * m + g * g;
            if (U > c) {
                c = U;
            }
        }
        const cy = (y0 + y1) / 2;
        for(let p = 0; p < r.length; p += 3){
            const m = r[p];
            const y = r[p + 1] - cy;
            const g = r[p + 2];
            const U = m * m + y * y + g * g;
            if (U > e) {
                e = U;
            }
        }
        return {
            r: Math.sqrt(e),
            cy,
            y0,
            y1,
            rx: Math.sqrt(c)
        };
    }
}
function po(t, e, n, s, c = {}) {
    const r = new Y1;
    const u = (p, m, y)=>{
        let g = 0;
        let U = 0.5;
        for(let k = 0; k < 4; k++){
            g += U * (1 - Math.abs(2 * eo(p + t * 13.1, m + 7, y + t * 3.7) - 1));
            p *= 2.1;
            m *= 2.1;
            y *= 2.1;
            U *= 0.5;
        }
        return g;
    };
    r.surf(e, n, (p, m)=>{
        const y = p * a1;
        const g = m * Math.PI;
        const U = Math.sin(g);
        const k = [
            Math.sin(y) * U,
            -Math.cos(g),
            Math.cos(y) * U
        ];
        const N = 0.55 + 0.7 * u(k[0] * 1.3, k[1] * 1.3, k[2] * 1.3);
        return [
            k[0] * N,
            k[1] * N * s,
            k[2] * N
        ];
    }, {
        closeU: true,
        mat: X1.ROCK,
        uvf: (p, m)=>[
                p * 4,
                m * 2
            ],
        ...c
    });
    return r;
}
function mo(t, e, n, s, { count, p: p_1, n: n_1, uv, m: m_1, c }, r, u, p, m, y = -1) {
    const I = uv.length > 0;
    let D = false;
    for(let M = 0; M < count; M++){
        const h = (s + M) * 8;
        const i = h * 4;
        const A = M * 3;
        const w = M * 4;
        t[h] = p_1[A];
        t[h + 1] = p_1[A + 1];
        t[h + 2] = p_1[A + 2];
        const G = n_1[A];
        const J = n_1[A + 1];
        const Q = n_1[A + 2];
        const dt = Math.round((G < -1 ? -1 : G > 1 ? 1 : G) * 511) & 1023;
        const j = Math.round((J < -1 ? -1 : J > 1 ? 1 : J) * 511) & 1023;
        const Pt = Math.round((Q < -1 ? -1 : Q > 1 ? 1 : Q) * 511) & 1023;
        e[h + 3] = dt | j << 10 | Pt << 20;
        if (I) {
            const gt = M * 2;
            t[h + 4] = uv[gt];
            t[h + 5] = uv[gt + 1];
        }
        const jt = m_1[w];
        const Y = m_1[w + 1];
        const at = m_1[w + 2];
        const V = c[w];
        const K = c[w + 1];
        const st = c[w + 2];
        const Ot = c[w + 3];
        if (!D && (jt === r || jt === u || jt === p || jt === y)) {
            D = true;
        }
        n[i + 24] = jt;
        m[jt & 255] = 1;
        n[i + 25] = (Y < 0 ? 0 : Y > 1 ? 1 : Y) * 255;
        n[i + 26] = (at < 0 ? 0 : at > 1 ? 1 : at) * 255;
        n[i + 27] = m_1[w + 3];
        n[i + 28] = (V < 0 ? 0 : V > 1 ? 1 : V) * 255;
        n[i + 29] = (K < 0 ? 0 : K > 1 ? 1 : K) * 255;
        n[i + 30] = (st < 0 ? 0 : st > 1 ? 1 : st) * 255;
        n[i + 31] = (Ot < 0 ? 0 : Ot > 1 ? 1 : Ot) * 255;
    }
    return D;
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

function wo(t, e, n, s) {
    const c = e.map((p)=>b.add(p, n));
    function r(p) {
        const t_count = t.count;
        const y = b.norm(b.cross(b.sub(p[1], p[0]), b.sub(p[2], p[0])));
        for (const g of p){
            t.vert(g, y, 0, 0, s);
        }
        for(let g = 2; g < p.length; g++){
            t.tri(t_count, t_count + g - 1, t_count + g);
        }
    }
    if (b.dot(n, b.cross(b.sub(e[1], e[0]), b.sub(e[2], e[0]))) < 0) {
        e = e.slice().reverse();
        c.reverse();
    }
    r(c);
    for(let p = 0; p < e.length; p++){
        const m = (p + 1) % e.length;
        r([
            e[p],
            e[m],
            c[m],
            c[p]
        ]);
    }
    r(e.slice().reverse());
}
function js(t) {
    const vertices = t.reduce((acc, item)=>acc + item.count, 0);
    const n = new Uint32Array(t.reduce((acc, item)=>acc + item.i.length, 0));
    const s = new Uint8Array(vertices * 32);
    const c = new Uint8Array(256);
    const vao = a.createVertexArray();
    const u = a.createBuffer();
    const p = a.createBuffer();
    const release = ()=>{
        a.deleteVertexArray(vao);
        a.deleteBuffer(u);
        a.deleteBuffer(p);
    };
    let y = 0;
    let g = 0;
    try {
        if (!vao || !u || !p) {
            throw Error("Mesh buffer allocation failed");
        }
        const parts = t.map((N)=>{
            const S = Gs(N, 20);
            for(let M = 0; M < N.c.length; M += 4){
                for(let h = 0; h < 3; h++){
                    N.c[M + h] = Math.sqrt(H1(N.c[M + h]));
                }
                N.c[M + 3] /= 8;
            }
            if (os.boot.packVertices32(N, s, g * 32, -1, -1, -1, c) < 0) {
                mo(new Float32Array(s.buffer), new Int32Array(s.buffer), s, g, N, -1, -1, -1, c);
            }
            const start = y;
            const D = N.i.length - S;
            for(let M = 0; M < N.i.length; M++){
                n[y++] = g + N.i[M];
            }
            g += N.count;
            return {
                mesh: {
                    vao,
                    vbo: u,
                    ebo: p,
                    start,
                    count: D
                },
                panes: S ? {
                    vao,
                    vbo: u,
                    ebo: p,
                    start: start + D,
                    count: S
                } : null
            };
        });
        gn(vao);
        a.bindBuffer(a.ARRAY_BUFFER, u);
        a.bufferData(a.ARRAY_BUFFER, s, a.STATIC_DRAW);
        a.bindBuffer(a.ELEMENT_ARRAY_BUFFER, p);
        a.bufferData(a.ELEMENT_ARRAY_BUFFER, n, a.STATIC_DRAW);
        [
            [
                3,
                a.FLOAT,
                false,
                0
            ],
            [
                4,
                a.INT_2_10_10_10_REV,
                true,
                12
            ],
            [
                2,
                a.FLOAT,
                false,
                16
            ],
            [
                4,
                a.UNSIGNED_BYTE,
                true,
                24
            ],
            [
                4,
                a.UNSIGNED_BYTE,
                true,
                28
            ]
        ].forEach(([N, S, _, I], D)=>{
            a.enableVertexAttribArray(D);
            a.vertexAttribPointer(D, N, S, _, 32, I);
        });
        if (a.getError() !== a.NO_ERROR) {
            throw Error("Mesh upload failed");
        }
        return {
            parts,
            release,
            vertices,
            triangles: y / 3,
            bytes: s.byteLength + n.byteLength
        };
    } catch (error) {
        release();
        throw error;
    } finally{
        gn(null);
        os.boot.releaseScratch?.();
    }
}

export {
  X1 as MAT,
  Y1 as MeshBuilder,
  po as buildRockMesh,
  mo as packVertices32JS,
  Gs as splitMaterialTriangles,
  wo as extrudePolygon,
  js as uploadPackedMeshes,
};
