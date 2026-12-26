/**
 * Scalar math helpers, 3D vector/matrix/quaternion libraries, seeded PRNG,
 * hash value noise, FBM, and Catmull-Rom spline evaluation.
 */
const a1 = Math.PI * 2;
const to = 1 / a1;
const b1 = (t, e, n)=>{
    if (t > e) {
        if (t < n) {
            return t;
        }
        return n;
    }
    return e;
};
const H1 = (t)=>b1(t, 0, 1);
const Mt = (t, e, n)=>t + (e - t) * n;
const B = (t, e, n)=>{
    const s = H1((n - t) / (e - t));
    return s * s * (3 - 2 * s);
};
const bs = (t)=>t - Math.floor(t);
const No = (t)=>t - a1 * Math.round(t * to);
const Uo = (t, e)=>Math.sqrt(t * t + e * e);
const Bo = (t, e, n)=>Math.sqrt(t * t + e * e + n * n);
const ys = [
    0,
    1,
    0
];
const b = {
    add: (t, e)=>[
            t[0] + e[0],
            t[1] + e[1],
            t[2] + e[2]
        ],
    addTo: (t, e, n)=>{
        t[0] = e[0] + n[0];
        t[1] = e[1] + n[1];
        t[2] = e[2] + n[2];
        return t;
    },
    sub: (t, e)=>[
            t[0] - e[0],
            t[1] - e[1],
            t[2] - e[2]
        ],
    subTo: (t, e, n)=>{
        t[0] = e[0] - n[0];
        t[1] = e[1] - n[1];
        t[2] = e[2] - n[2];
        return t;
    },
    mul: (t, e)=>[
            t[0] * e,
            t[1] * e,
            t[2] * e
        ],
    mulTo: (t, e, n)=>{
        t[0] = e[0] * n;
        t[1] = e[1] * n;
        t[2] = e[2] * n;
        return t;
    },
    mad: (t, e, n)=>[
            t[0] + e[0] * n,
            t[1] + e[1] * n,
            t[2] + e[2] * n
        ],
    madTo: (t, e, n, s)=>{
        t[0] = e[0] + n[0] * s;
        t[1] = e[1] + n[1] * s;
        t[2] = e[2] + n[2] * s;
        return t;
    },
    dot: (t, e)=>t[0] * e[0] + t[1] * e[1] + t[2] * e[2],
    cross: (t, e)=>[
            t[1] * e[2] - t[2] * e[1],
            t[2] * e[0] - t[0] * e[2],
            t[0] * e[1] - t[1] * e[0]
        ],
    crossTo: (t, e, n)=>{
        const s = e[0];
        const c = e[1];
        const r = e[2];
        const u = n[0];
        const p = n[1];
        const m = n[2];
        t[0] = c * m - r * p;
        t[1] = r * u - s * m;
        t[2] = s * p - c * u;
        return t;
    },
    len: (t)=>Math.sqrt(t[0] * t[0] + t[1] * t[1] + t[2] * t[2]),
    norm: (t)=>{
        const e = t[0];
        const n = t[1];
        const s = t[2];
        const c = Math.sqrt(e * e + n * n + s * s) || 1;
        const r = 1 / c;
        return [
            e * r,
            n * r,
            s * r
        ];
    },
    normTo: (t, e)=>{
        const n = e[0];
        const s = e[1];
        const c = e[2];
        const r = Math.sqrt(n * n + s * s + c * c) || 1;
        const u = 1 / r;
        t[0] = n * u;
        t[1] = s * u;
        t[2] = c * u;
        return t;
    },
    lerp: (t, e, n)=>[
            t[0] + (e[0] - t[0]) * n,
            t[1] + (e[1] - t[1]) * n,
            t[2] + (e[2] - t[2]) * n
        ],
    lerpTo: (t, e, n, s)=>{
        t[0] = e[0] + (n[0] - e[0]) * s;
        t[1] = e[1] + (n[1] - e[1]) * s;
        t[2] = e[2] + (n[2] - e[2]) * s;
        return t;
    },
    dist: (t, e)=>{
        const n = t[0] - e[0];
        const s = t[1] - e[1];
        const c = t[2] - e[2];
        return Math.sqrt(n * n + s * s + c * c);
    }
};
const Z1 = {
    ident: ()=>new Float32Array([
            1,
            0,
            0,
            0,
            0,
            1,
            0,
            0,
            0,
            0,
            1,
            0,
            0,
            0,
            0,
            1
        ]),
    mulTo (t, [s, c, r, u, p, m, y, g, U, k, N, S, _, I, D, M], n) {
        let h = n[0];
        let i = n[1];
        let A = n[2];
        let w = n[3];
        t[0] = s * h + p * i + U * A + _ * w;
        t[1] = c * h + m * i + k * A + I * w;
        t[2] = r * h + y * i + N * A + D * w;
        t[3] = u * h + g * i + S * A + M * w;
        h = n[4];
        i = n[5];
        A = n[6];
        w = n[7];
        t[4] = s * h + p * i + U * A + _ * w;
        t[5] = c * h + m * i + k * A + I * w;
        t[6] = r * h + y * i + N * A + D * w;
        t[7] = u * h + g * i + S * A + M * w;
        h = n[8];
        i = n[9];
        A = n[10];
        w = n[11];
        t[8] = s * h + p * i + U * A + _ * w;
        t[9] = c * h + m * i + k * A + I * w;
        t[10] = r * h + y * i + N * A + D * w;
        t[11] = u * h + g * i + S * A + M * w;
        h = n[12];
        i = n[13];
        A = n[14];
        w = n[15];
        t[12] = s * h + p * i + U * A + _ * w;
        t[13] = c * h + m * i + k * A + I * w;
        t[14] = r * h + y * i + N * A + D * w;
        t[15] = u * h + g * i + S * A + M * w;
        return t;
    },
    mul (t, e) {
        return Z1.mulTo(new Float32Array(16), t, e);
    },
    lookTo (t, e, [c, r, u], s) {
        let p = Math.sqrt(c * c + r * r + u * u) || 1;
        c /= p;
        r /= p;
        u /= p;
        let m = r * s[2] - u * s[1];
        let y = u * s[0] - c * s[2];
        let g = c * s[1] - r * s[0];
        let U = Math.sqrt(m * m + y * y + g * g) || 1;
        m /= U;
        y /= U;
        g /= U;
        const k = y * u - g * r;
        const N = g * c - m * u;
        const S = m * r - y * c;
        const _ = e[0];
        const I = e[1];
        const D = e[2];
        t[0] = m;
        t[1] = k;
        t[2] = -c;
        t[3] = 0;
        t[4] = y;
        t[5] = N;
        t[6] = -r;
        t[7] = 0;
        t[8] = g;
        t[9] = S;
        t[10] = -u;
        t[11] = 0;
        t[12] = -(m * _ + y * I + g * D);
        t[13] = -(k * _ + N * I + S * D);
        t[14] = c * _ + r * I + u * D;
        t[15] = 1;
        return t;
    },
    look (t, e, n) {
        return Z1.lookTo(new Float32Array(16), t, e, n);
    },
    invRigidTo (t, e) {
        t[0] = e[0];
        t[1] = e[4];
        t[2] = e[8];
        t[3] = 0;
        t[4] = e[1];
        t[5] = e[5];
        t[6] = e[9];
        t[7] = 0;
        t[8] = e[2];
        t[9] = e[6];
        t[10] = e[10];
        t[11] = 0;
        t[12] = -(e[0] * e[12] + e[1] * e[13] + e[2] * e[14]);
        t[13] = -(e[4] * e[12] + e[5] * e[13] + e[6] * e[14]);
        t[14] = -(e[8] * e[12] + e[9] * e[13] + e[10] * e[14]);
        t[15] = 1;
        return t;
    },
    invRigid (t) {
        return Z1.invRigidTo(new Float32Array(16), t);
    },
    projTo (t, e, n, s, c, r = 0, u = 0) {
        const p = 1 / Math.tan(e * 0.5);
        t.fill(0);
        t[0] = p / n;
        t[5] = p;
        t[8] = r;
        t[9] = u;
        t[11] = -1;
        if (c) {
            t[10] = 0;
            t[14] = s;
        } else {
            t[10] = 1;
            t[14] = 2 * s;
        }
        return t;
    },
    proj (t, e, n, s, c = 0, r = 0) {
        return Z1.projTo(new Float32Array(16), t, e, n, s, c, r);
    },
    orthoTo (t, e, n, s, c, r, u, p) {
        t.fill(0);
        const m = 1 / (n - e);
        const y = 1 / (c - s);
        const g = 1 / (u - r);
        const U = u * g;
        t[0] = 2 * m;
        t[5] = 2 * y;
        t[12] = -(n + e) * m;
        t[13] = -(c + s) * y;
        t[15] = 1;
        if (p) {
            t[10] = g;
            t[14] = U;
        } else {
            t[10] = 2 * g;
            t[14] = 2 * U - 1;
        }
        return t;
    },
    ortho (t, e, n, s, c, r, u) {
        return Z1.orthoTo(new Float32Array(16), t, e, n, s, c, r, u);
    },
    trsTo (t, e, [c, r, u, p], s) {
        const m = s[0];
        const y = s[1];
        const g = s[2];
        const U = c + c;
        const k = r + r;
        const N = u + u;
        const S = c * U;
        const _ = c * k;
        const I = c * N;
        const D = r * k;
        const M = r * N;
        const h = u * N;
        const i = p * U;
        const A = p * k;
        const w = p * N;
        t[0] = (1 - (D + h)) * m;
        t[1] = (_ + w) * m;
        t[2] = (I - A) * m;
        t[3] = 0;
        t[4] = (_ - w) * y;
        t[5] = (1 - (S + h)) * y;
        t[6] = (M + i) * y;
        t[7] = 0;
        t[8] = (I + A) * g;
        t[9] = (M - i) * g;
        t[10] = (1 - (S + D)) * g;
        t[11] = 0;
        t[12] = e[0];
        t[13] = e[1];
        t[14] = e[2];
        t[15] = 1;
        return t;
    },
    trs (t, e, n) {
        return Z1.trsTo(new Float32Array(16), t, e, n);
    },
    xf (t, [n, s, c]) {
        return [
            t[0] * n + t[4] * s + t[8] * c + t[12],
            t[1] * n + t[5] * s + t[9] * c + t[13],
            t[2] * n + t[6] * s + t[10] * c + t[14]
        ];
    },
    xfTo (t, e, [s, c, r]) {
        t[0] = e[0] * s + e[4] * c + e[8] * r + e[12];
        t[1] = e[1] * s + e[5] * c + e[9] * r + e[13];
        t[2] = e[2] * s + e[6] * c + e[10] * r + e[14];
        return t;
    },
    xfw (t, [n, s, c]) {
        const r = t[3] * n + t[7] * s + t[11] * c + t[15];
        return [
            t[0] * n + t[4] * s + t[8] * c + t[12],
            t[1] * n + t[5] * s + t[9] * c + t[13],
            t[2] * n + t[6] * s + t[10] * c + t[14],
            r
        ];
    },
    invert (t) {
        const e = t;
        const n = new Float32Array(16);
        const s = e[0] * e[5] - e[1] * e[4];
        const c = e[0] * e[6] - e[2] * e[4];
        const r = e[0] * e[7] - e[3] * e[4];
        const u = e[1] * e[6] - e[2] * e[5];
        const p = e[1] * e[7] - e[3] * e[5];
        const m = e[2] * e[7] - e[3] * e[6];
        const y = e[8] * e[13] - e[9] * e[12];
        const g = e[8] * e[14] - e[10] * e[12];
        const U = e[8] * e[15] - e[11] * e[12];
        const k = e[9] * e[14] - e[10] * e[13];
        const N = e[9] * e[15] - e[11] * e[13];
        const S = e[10] * e[15] - e[11] * e[14];
        const _ = 1 / (s * S - c * N + r * k + u * U - p * g + m * y);
        n[0] = (e[5] * S - e[6] * N + e[7] * k) * _;
        n[1] = (e[2] * N - e[1] * S - e[3] * k) * _;
        n[2] = (e[13] * m - e[14] * p + e[15] * u) * _;
        n[3] = (e[10] * p - e[9] * m - e[11] * u) * _;
        n[4] = (e[6] * U - e[4] * S - e[7] * g) * _;
        n[5] = (e[0] * S - e[2] * U + e[3] * g) * _;
        n[6] = (e[14] * r - e[12] * m - e[15] * c) * _;
        n[7] = (e[8] * m - e[10] * r + e[11] * c) * _;
        n[8] = (e[4] * N - e[5] * U + e[7] * y) * _;
        n[9] = (e[1] * U - e[0] * N - e[3] * y) * _;
        n[10] = (e[12] * p - e[13] * r + e[15] * s) * _;
        n[11] = (e[9] * r - e[8] * p - e[11] * s) * _;
        n[12] = (e[5] * g - e[4] * k - e[6] * y) * _;
        n[13] = (e[0] * k - e[1] * g + e[2] * y) * _;
        n[14] = (e[13] * c - e[12] * u - e[14] * s) * _;
        n[15] = (e[8] * u - e[9] * c + e[10] * s) * _;
        return n;
    }
};
const i1 = {
    X: (t)=>[
            Math.sin(t * 0.5),
            0,
            0,
            Math.cos(t * 0.5)
        ],
    Y: (t)=>[
            0,
            Math.sin(t * 0.5),
            0,
            Math.cos(t * 0.5)
        ],
    Z: (t)=>[
            0,
            0,
            Math.sin(t * 0.5),
            Math.cos(t * 0.5)
        ],
    axis (t, e) {
        const n = e * 0.5;
        const s = Math.sin(n);
        const c = t[0];
        const r = t[1];
        const u = t[2];
        const p = Math.sqrt(c * c + r * r + u * u) || 1;
        const m = s / p;
        return [
            c * m,
            r * m,
            u * m,
            Math.cos(n)
        ];
    },
    axisTo (t, e, n) {
        const s = n * 0.5;
        const c = Math.sin(s);
        const r = e[0];
        const u = e[1];
        const p = e[2];
        const m = Math.sqrt(r * r + u * u + p * p) || 1;
        const y = c / m;
        t[0] = r * y;
        t[1] = u * y;
        t[2] = p * y;
        t[3] = Math.cos(s);
        return t;
    },
    mul ([n, s, c, r], e) {
        const u = e[0];
        const p = e[1];
        const m = e[2];
        const y = e[3];
        return [
            r * u + n * y + s * m - c * p,
            r * p - n * m + s * y + c * u,
            r * m + n * p - s * u + c * y,
            r * y - n * u - s * p - c * m
        ];
    },
    mulTo (t, [s, c, r, u], n) {
        const p = n[0];
        const m = n[1];
        const y = n[2];
        const g = n[3];
        t[0] = u * p + s * g + c * y - r * m;
        t[1] = u * m - s * y + c * g + r * p;
        t[2] = u * y + s * m - c * p + r * g;
        t[3] = u * g - s * p - c * m - r * y;
        return t;
    },
    rot ([n, s, c, r], e) {
        const u = e[0];
        const p = e[1];
        const m = e[2];
        const y = 2 * (s * m - c * p);
        const g = 2 * (c * u - n * m);
        const U = 2 * (n * p - s * u);
        return [
            u + r * y + (s * U - c * g),
            p + r * g + (c * y - n * U),
            m + r * U + (n * g - s * y)
        ];
    },
    rotTo (t, [s, c, r, u], n) {
        const p = n[0];
        const m = n[1];
        const y = n[2];
        const g = 2 * (c * y - r * m);
        const U = 2 * (r * p - s * y);
        const k = 2 * (s * m - c * p);
        t[0] = p + u * g + (c * k - r * U);
        t[1] = m + u * U + (r * g - s * k);
        t[2] = y + u * k + (s * U - c * g);
        return t;
    },
    look ([n, s, c], e = ys) {
        let r = Math.sqrt(n * n + s * s + c * c) || 1;
        n /= r;
        s /= r;
        c /= r;
        let u = e[1] * c - e[2] * s;
        let p = e[2] * n - e[0] * c;
        let m = e[0] * s - e[1] * n;
        let y = Math.sqrt(u * u + p * p + m * m);
        if (y < 0.0001) {
            u = 0;
            p = -c;
            m = s;
            y = Math.sqrt(p * p + m * m) || 1;
        }
        u /= y;
        p /= y;
        m /= y;
        const g = s * m - c * p;
        const U = c * u - n * m;
        const k = n * p - s * u;
        const N = u + U + c;
        if (N > 0) {
            const _ = Math.sqrt(N + 1) * 2;
            return [
                (k - s) / _,
                (n - m) / _,
                (p - g) / _,
                _ * 0.25
            ];
        }
        if (u > U && u > c) {
            const _ = Math.sqrt(1 + u - U - c) * 2;
            return [
                _ * 0.25,
                (g + p) / _,
                (n + m) / _,
                (k - s) / _
            ];
        }
        if (U > c) {
            const _ = Math.sqrt(1 + U - u - c) * 2;
            return [
                (g + p) / _,
                _ * 0.25,
                (s + k) / _,
                (n - m) / _
            ];
        }
        const S = Math.sqrt(1 + c - u - U) * 2;
        return [
            (n + m) / S,
            (s + k) / S,
            S * 0.25,
            (p - g) / S
        ];
    },
    fromBasis (t, e, n) {
        const s = t[0];
        const c = e[1];
        const r = n[2];
        const u = s + c + r;
        if (u > 0) {
            const m = Math.sqrt(u + 1) * 2;
            return [
                (e[2] - n[1]) / m,
                (n[0] - t[2]) / m,
                (t[1] - e[0]) / m,
                m * 0.25
            ];
        }
        if (s > c && s > r) {
            const m = Math.sqrt(1 + s - c - r) * 2;
            return [
                m * 0.25,
                (e[0] + t[1]) / m,
                (n[0] + t[2]) / m,
                (e[2] - n[1]) / m
            ];
        }
        if (c > r) {
            const m = Math.sqrt(1 + c - s - r) * 2;
            return [
                (e[0] + t[1]) / m,
                m * 0.25,
                (n[1] + e[2]) / m,
                (n[0] - t[2]) / m
            ];
        }
        const p = Math.sqrt(1 + r - s - c) * 2;
        return [
            (n[0] + t[2]) / p,
            (n[1] + e[2]) / p,
            p * 0.25,
            (t[1] - e[0]) / p
        ];
    },
    up2 (t) {
        const e = t[1];
        if (e < -0.9999) {
            return [
                1,
                0,
                0,
                0
            ];
        }
        const n = Math.sqrt((1 + e) * 2);
        const s = 1 / n;
        return [
            t[2] * s,
            0,
            -t[0] * s,
            n * 0.5
        ];
    }
};
function Ze(t) {
    let e = t >>> 0;
    return ()=>{
        e = e + 1831565813 | 0;
        let n = Math.imul(e ^ e >>> 15, 1 | e);
        n = n + Math.imul(n ^ n >>> 7, 61 | n) ^ n;
        return ((n ^ n >>> 14) >>> 0) / 4294967296;
    };
}
const ns = 2.3283064365386963e-10;
function Do(t, e) {
    let n = Math.imul(t | 0, 374761393) + Math.imul(e | 0, 668265263) | 0;
    n = Math.imul(n ^ n >>> 13, 1274126177);
    return ((n ^ n >>> 16) >>> 0) * ns;
}
function Co(t, e, n) {
    let s = Math.imul(t | 0, 374761393) + Math.imul(e | 0, 668265263) + Math.imul(n | 0, 506952113) | 0;
    s = Math.imul(s ^ s >>> 13, 1274126177);
    return ((s ^ s >>> 16) >>> 0) * ns;
}
function Q1(t, e) {
    const n = Math.floor(t);
    const s = Math.floor(e);
    let c = t - n;
    let r = e - s;
    c = c * c * (3 - 2 * c);
    r = r * r * (3 - 2 * r);
    const u = Math.imul(n | 0, 374761393);
    const p = u + 374761393 | 0;
    const m = Math.imul(s | 0, 668265263);
    const y = m + 668265263 | 0;
    let g = u + m | 0;
    g = Math.imul(g ^ g >>> 13, 1274126177);
    const U = (g ^ g >>> 16) >>> 0;
    g = p + m | 0;
    g = Math.imul(g ^ g >>> 13, 1274126177);
    const k = U + (((g ^ g >>> 16) >>> 0) - U) * c;
    g = u + y | 0;
    g = Math.imul(g ^ g >>> 13, 1274126177);
    const N = (g ^ g >>> 16) >>> 0;
    g = p + y | 0;
    g = Math.imul(g ^ g >>> 13, 1274126177);
    const S = N + (((g ^ g >>> 16) >>> 0) - N) * c;
    return (k + (S - k) * r) * ns;
}
function eo(t, e, n) {
    const s = Math.floor(t);
    const c = Math.floor(e);
    const r = Math.floor(n);
    let u = t - s;
    let p = e - c;
    let m = n - r;
    u = u * u * (3 - 2 * u);
    p = p * p * (3 - 2 * p);
    m = m * m * (3 - 2 * m);
    const y = Math.imul(s | 0, 374761393);
    const g = y + 374761393 | 0;
    const U = Math.imul(c | 0, 668265263);
    const k = U + 668265263 | 0;
    const N = Math.imul(r | 0, 506952113);
    const S = N + 506952113 | 0;
    const _ = U + N | 0;
    const I = k + N | 0;
    const D = U + S | 0;
    const M = k + S | 0;
    let h = y + _ | 0;
    h = Math.imul(h ^ h >>> 13, 1274126177);
    const i = (h ^ h >>> 16) >>> 0;
    h = g + _ | 0;
    h = Math.imul(h ^ h >>> 13, 1274126177);
    const A = i + (((h ^ h >>> 16) >>> 0) - i) * u;
    h = y + I | 0;
    h = Math.imul(h ^ h >>> 13, 1274126177);
    const w = (h ^ h >>> 16) >>> 0;
    h = g + I | 0;
    h = Math.imul(h ^ h >>> 13, 1274126177);
    const G = w + (((h ^ h >>> 16) >>> 0) - w) * u;
    h = y + D | 0;
    h = Math.imul(h ^ h >>> 13, 1274126177);
    const J = (h ^ h >>> 16) >>> 0;
    h = g + D | 0;
    h = Math.imul(h ^ h >>> 13, 1274126177);
    const Q = J + (((h ^ h >>> 16) >>> 0) - J) * u;
    h = y + M | 0;
    h = Math.imul(h ^ h >>> 13, 1274126177);
    const dt = (h ^ h >>> 16) >>> 0;
    h = g + M | 0;
    h = Math.imul(h ^ h >>> 13, 1274126177);
    const j = dt + (((h ^ h >>> 16) >>> 0) - dt) * u;
    const Pt = A + (G - A) * p;
    const jt = Q + (j - Q) * p;
    return (Pt + (jt - Pt) * m) * ns;
}
function no(t, e, n = 4) {
    let s = 0.5;
    let c = 0;
    for(let r = 0; r < n; r++){
        c += s * Q1(t, e);
        t = t * 2.03 + 17.1;
        e = e * 2.03 + 9.2;
        s *= 0.5;
    }
    return c;
}
function Zn(t, e, n = false) {
    const t_length = t.length;
    const c = n ? t_length : t_length - 1;
    let r = n ? (e % 1 + 1) % 1 * c : b1(e, 0, 1) * c;
    const u = Math.min(Math.floor(r), c - 1);
    r -= u;
    const p = n ? ((u - 1) % t_length + t_length) % t_length : u > 0 ? u - 1 : 0;
    const m = n ? (u % t_length + t_length) % t_length : u;
    const y = n ? (u + 1) % t_length : u + 1 < t_length ? u + 1 : t_length - 1;
    const g = n ? (u + 2) % t_length : u + 2 < t_length ? u + 2 : t_length - 1;
    const U = t[p];
    const k = t[m];
    const N = t[y];
    const S = t[g];
    const _ = r * r;
    const I = _ * r;
    const k_length = k.length;
    const M = new Array(k_length);
    for(let h = 0; h < k_length; h++){
        M[h] = 0.5 * (2 * k[h] + (-U[h] + N[h]) * r + (2 * U[h] - 5 * k[h] + 4 * N[h] - S[h]) * _ + (-U[h] + 3 * k[h] - 3 * N[h] + S[h]) * I);
    }
    return M;
}
function Io(t, e, n = false) {
    const t_length = t.length;
    const c = n ? t_length : t_length - 1;
    let r = n ? (e % 1 + 1) % 1 * c : b1(e, 0, 1) * c;
    const u = Math.min(Math.floor(r), c - 1);
    r -= u;
    const p = t[n ? ((u - 1) % t_length + t_length) % t_length : u > 0 ? u - 1 : 0];
    const m = t[n ? (u % t_length + t_length) % t_length : u];
    const y = t[n ? (u + 1) % t_length : u + 1 < t_length ? u + 1 : t_length - 1];
    const g = t[n ? (u + 2) % t_length : u + 2 < t_length ? u + 2 : t_length - 1];
    const U = r * r;
    return 0.5 * (2 * m + (-p + y) * r + (2 * p - 5 * m + 4 * y - g) * U + (-p + 3 * m - 3 * y + g) * U * r);
}

export {
  a1 as TAU,
  to as INV_TAU,
  b1 as clamp,
  H1 as saturate,
  Mt as lerp,
  B as smoothstep,
  bs as fract,
  No as wrapAngle,
  Uo as hypot2,
  Bo as hypot3,
  ys as UP,
  b as vec3,
  Z1 as mat4,
  i1 as quat,
  Ze as mulberry32,
  Do as hash2,
  Co as hash3,
  Q1 as valueNoise2D,
  eo as valueNoise3D,
  no as fbm2D,
  Zn as catmullRomVec,
  Io as catmullRomScalar,
};
