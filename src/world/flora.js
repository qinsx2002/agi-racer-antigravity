/**
 * Procedural Pacific-Northwest forest flora generator: fir/pine crowns,
 * broadleaf sprays, fern rosettes, grass blades, and mossy trunks.
 */
import {
  TAU as a1,
  clamp as b1,
  saturate as H1,
  lerp as Mt,
  smoothstep as B,
  fract as bs,
  vec3 as b,
  valueNoise2D as Q1,
} from '../core/math.js';
import { MAT as X1 } from '../core/geometry.js';

const Fs = (()=>{
    const t = ()=>0;
    const e = (S, _, I)=>[
            S[0] + (_[0] - S[0]) * I,
            S[1] + (_[1] - S[1]) * I,
            S[2] + (_[2] - S[2]) * I
        ];
    const n = (S, _)=>[
            S[0] * _,
            S[1] * _,
            S[2] * _
        ];
    const rosette = (S, _)=>{
        const h1 = bs(Math.sin(_ * 12.9898 + S * 78.233) * 43758.5453);
        const h2 = bs(Math.sin(_ * 39.346 + S * 11.135) * 24634.6345);
        const M = 0.3 * Math.sqrt((_ + 0.5) / 18);
        const h = _ * 2.39996 + S * 1.7 + (h2 - 0.5) * 0.5;
        const L = (0.19 + 0.07 * h1) * (1 - 0.25 * M / 0.3);
        const W = 0.4 + 0.14 * h2;
        const w = (h1 - 0.5) * 0.7;
        return {
            bx: 0.5 + M * Math.cos(h),
            by: 0.5 + M * Math.sin(h),
            dx: Math.cos(h + w),
            dy: Math.sin(h + w),
            L,
            W,
            h1,
            h2
        };
    };
    X1.LEAFCARD = 50;
    const glow = 3 / 8 + 0.5;
    function u(S, _, I, D, M, h, i, A, w, G, J = 0, Q = 0.22, dt = 0.22) {
        const j = b.norm(I);
        let Pt = b.cross(j, D);
        if (b.len(Pt) < 0.0001) {
            Pt = b.cross(j, [
                1,
                0,
                0
            ]);
        }
        Pt = b.norm(Pt);
        const jt = b.norm(b.cross(Pt, j));
        const Y = J * 2;
        const at = h * 0.5;
        const V = b.mad(b.mad(_, j, M * 0.52), jt, M * 0.06);
        const K = b.mad(b.mad(_, j, M), jt, -M * Q);
        const st = b.mad(V, Pt, -at);
        const Ot = b.mad(V, Pt, at);
        const gt = b.norm(b.add(jt, b.mul(j, -0.15)));
        const vt = b.norm(b.add(jt, b.mul(j, 0.25)));
        const Nt = typeof FLORA !== "undefined" && FLORA.at ? FLORA.at.small : 7;
        const et = S.vert(_, gt, Y + 0.5, 0.02, {
            mat: X1.LEAF,
            col: i,
            ao: w,
            aw: dt * 0.4,
            at: Nt,
            glow
        });
        const ut = S.vert(st, jt, Y + 0.02, 0.48, {
            mat: X1.LEAF,
            col: e(i, A, 0.55),
            ao: Mt(w, G, 0.55),
            aw: dt * 0.85,
            at: Nt,
            glow
        });
        const Tt = S.vert(Ot, jt, Y + 0.98, 0.48, {
            mat: X1.LEAF,
            col: e(i, A, 0.55),
            ao: Mt(w, G, 0.55),
            aw: dt * 0.85,
            at: Nt,
            glow
        });
        const tt = S.vert(K, vt, Y + 0.5, 0.98, {
            mat: X1.LEAF,
            col: A,
            ao: G,
            aw: dt,
            at: Nt,
            glow
        });
        S.tri(et, ut, tt);
        S.tri(et, tt, Tt);
    }
    function addLeafSpray(S, _, I, D, M, h, i, A, w, G, J = 1) {
        const Q = b.norm(I);
        const dt = b.norm(D);
        if (typeof X1.LEAFCARD !== "number") {
            u(S, _, Q, dt, M * 0.85, M * 0.52, n(h, 0.82), n(h, 1.12), i * 0.85, i, 1, 0.2, A);
            return;
        }
        let j = b.cross(Q, [
            0,
            1,
            0
        ]);
        if (b.len(j) < 0.0001) {
            j = b.cross(Q, [
                1,
                0,
                0
            ]);
        }
        j = b.norm(j);
        let Pt = b.norm(b.cross(j, Q));
        if (Pt[1] < 0) {
            Pt = b.mul(Pt, -1);
        }
        const jt = (G() - 0.5) * 1.1;
        const Y = Math.cos(jt);
        const at = Math.sin(jt);
        const V = b.norm(b.add(b.mul(j, Y), b.mul(Pt, at)));
        const K = b.norm(b.sub(b.mul(Pt, Y), b.mul(j, at)));
        const st = b.mad(_, Q, M * 0.16);
        const Ot = typeof FLORA !== "undefined" && FLORA.at ? FLORA.at.small : 7;
        const gt = w & 15;
        const vt = w + 5 & 15;
        const Nt = (et, ut, Tt, tt, pt, Ct, e1)=>{
            const u1 = b.norm(b.add(b.mul(Tt, 0.42), b.mul(dt, 0.58)));
            const Jt = {
                mat: X1.LEAFCARD,
                col: n(h, e1),
                ao: i,
                aw: A,
                at: Ot,
                glow
            };
            const o1 = (it, Xt)=>b.mad(b.mad(st, et, it * tt), ut, Xt * pt);
            const Zt = o1(-1, -1);
            const n1 = o1(1, -1);
            const f1 = o1(1, 1);
            const t1 = o1(-1, 1);
            const h1 = S.vert(Zt, u1, Ct, 0, Jt);
            const Qt = S.vert(n1, u1, Ct + 1, 0, Jt);
            const v = S.vert(f1, u1, Ct + 1, 1, Jt);
            const ot = S.vert(t1, u1, Ct, 1, Jt);
            if (b.dot(b.cross(b.sub(n1, Zt), b.sub(t1, Zt)), dt) >= 0) {
                S.tri(h1, Qt, v);
                S.tri(h1, v, ot);
            } else {
                S.tri(h1, v, Qt);
                S.tri(h1, ot, v);
            }
        };
        Nt(V, Q, K, M * 0.5, M * 0.5 * J, gt, 1);
        Nt(K, Q, V, M * 0.43, M * 0.46 * J, vt, 0.9);
    }
    function m(S, _, I, D, M, h, i, A, w = 4, G = 2.8, J = t) {
        for(let Q = 0; Q < w; Q++){
            const dt = Q / w * a1 + (A() - 0.5) * 0.55;
            const j = M * (G * (0.78 + 0.42 * A()));
            const Pt = _ + Math.cos(dt) * j;
            const jt = D + Math.sin(dt) * j;
            const Y = J(Pt, jt);
            const at = _ + Math.cos(dt) * j * 0.48;
            const V = D + Math.sin(dt) * j * 0.48;
            const K = Math.max(I + M * 0.25, J(at, V) + M * 0.35);
            g(S, [
                [
                    _ + Math.cos(dt) * M * 0.22,
                    I + M * (1.1 + 0.5 * A()),
                    D + Math.sin(dt) * M * 0.22
                ],
                [
                    at,
                    K,
                    V
                ],
                [
                    Pt,
                    Math.min(Y, I) - 0.85,
                    jt
                ]
            ], M * 0.52, M * 0.14, 4, X1.BARK, h, i, 0.38, 0.62, 0);
        }
    }
    function addBlade(S, _, I, D, M, h, i, A, w = X1.LEAF, G = 2) {
        const J = Math.sin(I);
        const Q = Math.cos(I);
        const dt = Q * h * 0.5;
        const j = -J * h * 0.5;
        const Pt = [
            _[0] + J * D * M * 0.38,
            _[1] + M * 0.58,
            _[2] + Q * D * M * 0.38
        ];
        const jt = [
            _[0] + J * D * M,
            _[1] + M * (1 - D * D * 0.32),
            _[2] + Q * D * M
        ];
        const Y = b.norm([
            -J * 0.25,
            0.94,
            -Q * 0.25
        ]);
        const at = w === X1.LEAF ? G * 2 : 0;
        const V = typeof FLORA !== "undefined" && FLORA.at ? FLORA.at.small : 7;
        const K = S.vert([
            _[0] - dt * 0.6,
            _[1],
            _[2] - j * 0.6
        ], Y, at + 0.22, 0.02, {
            mat: w,
            col: i,
            ao: 0.48,
            aw: 0.04,
            at: V
        });
        const st = S.vert([
            _[0] + dt * 0.6,
            _[1],
            _[2] + j * 0.6
        ], Y, at + 0.78, 0.02, {
            mat: w,
            col: i,
            ao: 0.48,
            aw: 0.04,
            at: V
        });
        const Ot = S.vert([
            Pt[0] - dt,
            Pt[1],
            Pt[2] - j
        ], Y, at + 0.06, 0.52, {
            mat: w,
            col: e(i, A, 0.55),
            ao: 0.78,
            aw: 0.22,
            at: V
        });
        const gt = S.vert([
            Pt[0] + dt,
            Pt[1],
            Pt[2] + j
        ], Y, at + 0.94, 0.52, {
            mat: w,
            col: e(i, A, 0.55),
            ao: 0.78,
            aw: 0.22,
            at: V
        });
        const vt = S.vert(jt, Y, at + 0.5, 0.98, {
            mat: w,
            col: A,
            ao: 1,
            aw: 0.38,
            at: V
        });
        S.tri(K, st, gt);
        S.tri(K, gt, Ot);
        S.tri(Ot, gt, vt);
    }
    function g(S, _, I, D, M, BARK, i, A, w = 0.55, G = 0.92, J = 0.06) {
        const Q = typeof FLORA !== "undefined" && FLORA.at ? FLORA.at.wood : 1;
        S.tube(_, (dt)=>Mt(I, D, dt) * (1 + 0.14 * (1 - dt) ** 3), M, {
            mat: BARK,
            us: 1,
            vs: 0.85,
            attr: (dt, j)=>({
                    col: e(i, A, j),
                    ao: Mt(w, G, j),
                    aw: J * j * j,
                    at: Q
                })
        });
    }
    function buildSilverBirch(S, _, I, D, M, h, i, A, w, G = t) {
        const J = (5.8 + 3.4 * h()) * i;
        const Q = (0.15 + 0.06 * h()) * i;
        const dt = (0.24 + 0.22 * h()) * J;
        const j = [
            [
                I,
                D - 1.5,
                M
            ]
        ];
        for(let et = 0; et <= 5; et++){
            const ut = et / 5;
            const Tt = ut * ut * dt;
            const tt = Math.sin(ut * 5.2 + I * 0.3) * 0.18 * i * ut;
            j.push([
                I + A * Tt - w * tt,
                D + J * ut,
                M + w * Tt + A * tt
            ]);
        }
        const Pt = typeof FLORA !== "undefined" && FLORA.at ? FLORA.at.wood : 1;
        S.tube(j, (et)=>{
            const ut = H1((et - 0.14) / 0.86);
            return Q * (1.28 * (1 - ut) ** 0.7 + 0.12) * (1 + 0.32 * (1 - et) ** 4);
        }, 6, {
            mat: X1.BARK,
            us: 1,
            vs: 1,
            attr: (et, ut)=>{
                const Tt = B(0.32, 0.1, ut);
                const tt = B(0.7, 0.86, Q1(ut * 16 + I, et * 4 + M));
                return {
                    col: e([
                        0.64,
                        0.62,
                        0.56
                    ], [
                        0.15,
                        0.13,
                        0.11
                    ], Tt * 0.85 + tt * 0.48),
                    ao: 0.44 + 0.52 * ut,
                    aw: 0.11 * ut * ut,
                    at: Pt
                };
            }
        });
        m(S, I, D, M, Q, [
            0.16,
            0.14,
            0.11
        ], [
            0.28,
            0.25,
            0.21
        ], h, 3, 2.7, G);
        const jt = j[j.length - 1];
        const Y = [
            jt[0] * 0.72 + I * 0.28,
            D + J * 0.74,
            jt[2] * 0.72 + M * 0.28
        ];
        const at = 7 + Math.floor(h() * 2);
        const V = h() < 0.34;
        const K = [
            0.075,
            0.145,
            0.046
        ];
        const st = V ? [
            0.26,
            0.28,
            0.075
        ] : [
            0.155,
            0.245,
            0.068
        ];
        const Ot = V ? [
            0.48,
            0.39,
            0.095
        ] : [
            0.255,
            0.335,
            0.092
        ];
        const gt = [
            0.26,
            0.22,
            0.18
        ];
        const vt = [
            0.18,
            0.15,
            0.12
        ];
        const Nt = (et)=>{
            const ut = 1 + et * 5;
            const Tt = Math.min(j.length - 2, Math.floor(ut));
            return b.lerp(j[Tt], j[Tt + 1], ut - Tt);
        };
        for(let et = 0; et < at; et++){
            const ut = et / (at - 1);
            const Tt = 0.38 + 0.56 * ut;
            const tt = Nt(Tt);
            const pt = et * 2.39996 + h() * 0.55;
            const Ct = (1.65 + 1.15 * h()) * i * (1.12 - 0.36 * ut);
            const e1 = Math.cos(pt) * 0.78 + A * 0.42;
            const u1 = Math.sin(pt) * 0.78 + w * 0.42;
            const Jt = [
                tt[0] + e1 * Ct * 0.52,
                tt[1] + Ct * (0.46 + 0.14 * ut),
                tt[2] + u1 * Ct * 0.52
            ];
            const o1 = [
                tt[0] + e1 * Ct,
                tt[1] + Ct * (0.3 + 0.18 * ut),
                tt[2] + u1 * Ct
            ];
            g(S, [
                tt,
                Jt,
                o1
            ], Q * 0.34 * (1 - 0.3 * ut), Q * 0.075, 4, X1.BARK, gt, vt, 0.56, 0.85, 0.18);
            for(let Zt = 0; Zt < 2; Zt++){
                const n1 = 0.45 + 0.36 * Zt;
                const f1 = b.lerp(Jt, o1, n1);
                const t1 = pt + (Zt === 0 ? 0.58 : -0.58) + (h() - 0.5) * 0.3;
                const h1 = Ct * (0.48 + 0.18 * h());
                const Qt = [
                    f1[0] + (Math.cos(t1) * 0.8 + A * 0.35) * h1,
                    f1[1] + h1 * (0.18 - 0.12 * Zt),
                    f1[2] + (Math.sin(t1) * 0.8 + w * 0.35) * h1
                ];
                g(S, [
                    f1,
                    Qt
                ], Q * 0.13, Q * 0.045, 3, X1.BARK, gt, vt, 0.65, 0.88, 0.24);
                const v = b.sub(Qt, Y);
                const ot = H1((Qt[1] - D - J * 0.35) / Math.max(1, J * 0.65));
                const it = e(K, e(st, Ot, ot * 0.75 + 0.25 * h()), 0.42 + 0.58 * ot);
                addLeafSpray(_, b.lerp(f1, Qt, 0.55), b.sub(Qt, f1), v, (1.15 + 0.48 * h()) * i, it, 0.54 + 0.42 * ot, 0.26, Math.floor(h() * 16), h, 0.92);
                addLeafSpray(_, Qt, [
                    Math.cos(t1) + A * 0.3,
                    -0.25 + 0.35 * h(),
                    Math.sin(t1) + w * 0.3
                ], v, (1.05 + 0.45 * h()) * i, e(it, Ot, 0.42), 0.62 + 0.36 * ot, 0.32, Math.floor(h() * 16), h, 1.05);
            }
            for(let Zt = 0; Zt < 2; Zt++){
                const n1 = b.lerp(Jt, o1, 0.3 + 0.68 * Zt);
                const f1 = b.sub(n1, Y);
                const t1 = H1((n1[1] - D - J * 0.35) / Math.max(1, J * 0.65));
                const h1 = e(K, e(st, Ot, t1), 0.38 + 0.62 * t1);
                addLeafSpray(_, n1, b.sub(o1, Jt), f1, (1.28 + 0.45 * h()) * i, h1, 0.52 + 0.44 * t1, 0.28, Math.floor(h() * 16), h, 0.88);
            }
        }
        for(let et = 0; et < 4; et++){
            const ut = et * Math.PI * 0.5 + h() * 0.6;
            const Tt = [
                jt[0] + Math.cos(ut) * 0.48 * i,
                jt[1] - (0.35 - 0.25 * et) * i,
                jt[2] + Math.sin(ut) * 0.48 * i
            ];
            addLeafSpray(_, Tt, [
                Math.cos(ut) * 0.5 + A * 0.3,
                0.75,
                Math.sin(ut) * 0.5 + w * 0.3
            ], [
                Math.cos(ut) * 0.4,
                0.9,
                Math.sin(ut) * 0.4
            ], (1.25 + 0.42 * h()) * i, e(st, Ot, 0.65 + 0.35 * h()), 0.82, 0.34, Math.floor(h() * 16), h, 0.95);
        }
        return Q * 1.6;
    }
    function buildBorealConifer(S, _, I, D, M, h, i, A = 0, w = 0.7, G = 0.7, J = t) {
        const Q = h() < 0.28;
        const dt = (Q ? 9.8 + 6.4 * h() : 10.5 + 7.5 * h()) * i;
        const j = (0.25 + 0.12 * h()) * i;
        const Pt = (A * 0.22 + 0.04 * h()) * dt;
        const jt = h() * a1;
        const Y = [
            [
                I,
                D - 1.5,
                M
            ]
        ];
        for(let tt = 0; tt <= 5; tt++){
            const pt = tt / 5;
            const Ct = pt * pt * Pt;
            const e1 = Math.sin(pt * Math.PI) * (Q ? 0.34 : 0.16) * i;
            Y.push([
                I + w * Ct + Math.cos(jt) * e1,
                D + dt * (Q ? 0.9 : 0.96) * pt,
                M + G * Ct + Math.sin(jt) * e1
            ]);
        }
        const at = (tt)=>{
            const pt = 1 + b1(tt, 0, 1) * 5;
            const Ct = Math.min(Y.length - 2, Math.floor(pt));
            return b.lerp(Y[Ct], Y[Ct + 1], pt - Ct);
        };
        const V = typeof FLORA !== "undefined" && FLORA.at ? FLORA.at.wood : 1;
        const K = [
            0.14,
            0.098,
            0.072
        ];
        const st = Q ? [
            0.35,
            0.18,
            0.11
        ] : [
            0.23,
            0.155,
            0.108
        ];
        S.tube(Y, (tt)=>{
            const pt = H1((tt - 0.12) / 0.88);
            return j * (1.08 * (1 - pt) ** 0.78 + (Q ? 0.22 : 0.09)) * (1 + 0.38 * (1 - tt) ** 4);
        }, 6, {
            mat: X1.BARK,
            us: 1,
            vs: 1,
            attr: (tt, pt)=>{
                const Ct = B(0.32, 0.72, pt);
                return {
                    col: e(K, st, Ct),
                    ao: 0.38 + 0.5 * pt,
                    aw: 0.06 * pt * pt,
                    at: V
                };
            }
        });
        m(S, I, D, M, j, K, e(K, st, 0.25), h, 4, 2.9, J);
        if (Q) {
            const tt = at(0.76);
            const pt = [
                0.036,
                0.088,
                0.056
            ];
            const Ct = [
                0.068,
                0.148,
                0.074
            ];
            const e1 = [
                0.125,
                0.215,
                0.082
            ];
            const u1 = 6 + Math.floor(h() * 2);
            for(let o1 = 0; o1 < u1; o1++){
                const Zt = o1 / (u1 - 1);
                const n1 = 0.52 + 0.44 * Zt;
                const f1 = at(n1);
                const t1 = o1 * 2.39996 + h() * 0.55;
                const h1 = dt * (0.28 - 0.09 * Zt) * (0.85 + 0.3 * h());
                const Qt = Math.cos(t1) + w * A * 0.42;
                const v = Math.sin(t1) + G * A * 0.42;
                const ot = [
                    f1[0] + Qt * h1 * 0.55,
                    f1[1] + h1 * (0.14 + 0.18 * Zt),
                    f1[2] + v * h1 * 0.55
                ];
                const it = [
                    f1[0] + Qt * h1,
                    f1[1] + h1 * (0.22 + 0.22 * Zt),
                    f1[2] + v * h1
                ];
                g(S, [
                    f1,
                    ot,
                    it
                ], j * (0.36 - 0.12 * Zt), j * 0.09, 4, X1.BARK, st, [
                    0.28,
                    0.15,
                    0.09
                ], 0.52, 0.84, 0.1);
                for(let Yt = 0; Yt < 2; Yt++){
                    const O = t1 + (Yt === 0 ? 0.62 : -0.62) + (h() - 0.5) * 0.28;
                    const z = b.lerp(ot, it, 0.35 + 0.4 * Yt);
                    const W = h1 * (0.45 + 0.15 * h());
                    const Z = [
                        z[0] + Math.cos(O) * W,
                        z[1] + W * 0.22,
                        z[2] + Math.sin(O) * W
                    ];
                    g(S, [
                        z,
                        Z
                    ], j * 0.15, j * 0.055, 3, X1.BARK, st, [
                        0.24,
                        0.13,
                        0.08
                    ], 0.6, 0.86, 0.14);
                    for(let ft = 0; ft < 3; ft++){
                        const _t = b.lerp(z, Z, 0.25 + 0.4 * ft);
                        const Gt = [
                            _t[0],
                            _t[1] + (ft * 0.16 - 0.08) * i,
                            _t[2]
                        ];
                        const bt = b.sub(Gt, tt);
                        const Dt = H1(0.35 + 0.45 * Zt + 0.22 * ft);
                        const Lt = ft === 0 ? e(pt, Ct, 0.5) : e(Ct, e1, Dt * 0.8 + 0.2 * h());
                        addLeafSpray(_, Gt, [
                            Math.cos(O) * 0.9,
                            0.12 + 0.16 * ft,
                            Math.sin(O) * 0.9
                        ], bt, (1.45 + 0.55 * h()) * i * (1.05 - 0.18 * Zt), Lt, 0.46 + 0.48 * Dt, 0.14, Math.floor(h() * 16), h, 0.66);
                    }
                }
                const Xt = b.sub(it, tt);
                addLeafSpray(_, it, [
                    Qt,
                    0.18,
                    v
                ], Xt, (1.65 + 0.45 * h()) * i * (1.08 - 0.22 * Zt), e(Ct, e1, 0.45 + 0.45 * Zt), 0.7 + 0.26 * Zt, 0.18, Math.floor(h() * 16), h, 0.64);
            }
            const Jt = Y[Y.length - 1];
            for(let o1 = 0; o1 < 5; o1++){
                const Zt = o1 * 2.39996 + h() * 0.5;
                const n1 = (0.4 + 0.8 * (o1 > 0 ? 1 : 0)) * i;
                const f1 = [
                    Jt[0] + Math.cos(Zt) * n1,
                    Jt[1] + (0.65 - 0.16 * o1) * i,
                    Jt[2] + Math.sin(Zt) * n1
                ];
                addLeafSpray(_, f1, [
                    Math.cos(Zt) * 0.7,
                    0.35,
                    Math.sin(Zt) * 0.7
                ], [
                    Math.cos(Zt) * 0.45,
                    0.88,
                    Math.sin(Zt) * 0.45
                ], (1.75 + 0.45 * h()) * i, e(Ct, e1, 0.68 + 0.3 * h()), 0.84, 0.18, Math.floor(h() * 16), h, 0.62);
            }
            return j * 1.5;
        }
        const Ot = at(0.56);
        const gt = [
            0.032,
            0.072,
            0.036
        ];
        const vt = [
            0.062,
            0.132,
            0.048
        ];
        const Nt = [
            0.122,
            0.212,
            0.068
        ];
        const et = 14;
        const ut = h() * a1;
        for(let tt = 0; tt < et; tt++){
            const pt = tt / (et - 1);
            const Ct = b1(0.16 + 0.78 * pt + (h() - 0.5) * 0.022, 0.14, 0.95);
            const e1 = at(Ct);
            const u1 = (1 - pt) ** 0.78 * (0.92 + 0.16 * Math.sin(pt * Math.PI));
            const Jt = dt * (0.255 * u1 + 0.042) * (0.88 + 0.24 * h());
            const o1 = pt > 0.78 ? 3 : pt > 0.48 ? 4 : 5;
            const Zt = ut + tt * 2.39996;
            for(let n1 = 0; n1 < o1; n1++){
                const f1 = Zt + n1 / o1 * a1 + (h() - 0.5) * 0.38;
                const t1 = Math.cos(f1) + w * A * 0.36;
                const h1 = Math.sin(f1) + G * A * 0.36;
                const Qt = Jt * (0.82 + 0.34 * h());
                const v = -Qt * (0.36 * (1 - pt * 0.78));
                const ot = Qt * (0.09 + 0.14 * pt);
                const it = [
                    e1[0] + t1 * Qt * 0.54,
                    e1[1] + v * 0.75,
                    e1[2] + h1 * Qt * 0.54
                ];
                const Xt = [
                    e1[0] + t1 * Qt,
                    e1[1] + v + ot,
                    e1[2] + h1 * Qt
                ];
                if (tt < 8 && n1 < (tt < 4 ? 3 : 2)) {
                    g(S, [
                        e1,
                        it,
                        Xt
                    ], j * (0.24 * (1 - 0.55 * pt)), j * 0.045, 3, X1.BARK, K, st, 0.36, 0.68, 0.09);
                }
                const Yt = b.sub(Xt, Ot);
                if (tt < 11 && n1 % 2 === 0) {
                    const ft = b.lerp(e1, it, 0.48);
                    const _t = e(gt, vt, pt * 0.45 + 0.15 * h());
                    addLeafSpray(_, ft, [
                        t1,
                        -0.26 + 0.24 * pt,
                        h1
                    ], b.sub(ft, Ot), Math.max(0.95 * i, Qt * 0.82), _t, 0.34 + 0.28 * pt, 0.08, Math.floor(h() * 16), h, 0.72);
                }
                const O = b.lerp(it, Xt, 0.52);
                const z = b.norm([
                    t1,
                    -0.28 * (1 - pt) + 0.18 * pt,
                    h1
                ]);
                const W = e(vt, Nt, b1(pt * 0.72 + 0.28 * h(), 0, 1));
                const Z = Math.max(0.88 * i, Qt * (0.76 + 0.18 * pt));
                addLeafSpray(_, O, z, Yt, Z, W, 0.56 + 0.38 * pt, 0.13 + 0.06 * pt, Math.floor(h() * 16), h, 0.68);
                if (tt < 6 && n1 % 2 === (tt & 1)) {
                    const ft = [
                        t1,
                        -0.1 + 0.24 * h(),
                        h1
                    ];
                    u(_, b.lerp(it, Xt, 0.78), ft, [
                        0,
                        1,
                        0
                    ], Qt * 0.52, Qt * 0.32, vt, Nt, 0.64 + 0.2 * pt, 0.94, 2, 0.18, 0.18);
                }
            }
        }
        const Tt = Y[Y.length - 1];
        for(let tt = 0; tt < 5; tt++){
            const pt = tt / 4;
            const Ct = ut + tt * 2.39996;
            const e1 = (1 - pt) * 0.36 * i;
            const u1 = [
                Tt[0] + Math.cos(Ct) * e1,
                Tt[1] + (-0.95 + pt * 1.45) * i,
                Tt[2] + Math.sin(Ct) * e1
            ];
            const Jt = Mt(1.25, 0.62, pt) * i;
            addLeafSpray(_, u1, [
                Math.cos(Ct) * 0.25 + w * 0.15,
                0.94,
                Math.sin(Ct) * 0.25 + G * 0.15
            ], [
                Math.cos(Ct) * 0.35,
                0.92,
                Math.sin(Ct) * 0.35
            ], Jt, e(vt, Nt, 0.55 + 0.45 * pt), 0.76 + 0.22 * pt, 0.22, Math.floor(h() * 16), h, 1.15);
        }
        for(let tt = 0; tt < 3; tt++){
            const pt = tt * a1 / 3 + h() * 0.4;
            u(_, [
                Tt[0],
                Tt[1] + 0.25 * i,
                Tt[2]
            ], [
                Math.cos(pt) * 0.18 + w * 0.12,
                1,
                Math.sin(pt) * 0.18 + G * 0.12
            ], [
                Math.sin(pt),
                0,
                -Math.cos(pt)
            ], 1.05 * i, 0.42 * i, vt, Nt, 0.8, 1, 2, 0.04, 0.24);
        }
        return j * 1.5;
    }
    function buildFernPatch(S, _, I, D, M, h, i = 7) {
        const A = [
            0.04,
            0.1,
            0.03
        ];
        const w = [
            0.14,
            0.24,
            0.055
        ];
        for(let G = 0; G < i; G++){
            const J = G / i * a1 + (M() - 0.5) * 0.45;
            const Q = (0.75 + 0.55 * M()) * h;
            const dt = [
                Math.cos(J) * 0.82,
                0.56 + 0.2 * M(),
                Math.sin(J) * 0.82
            ];
            u(S, [
                _,
                I - 0.02,
                D
            ], dt, [
                0,
                1,
                0
            ], Q, Q * 0.44, A, w, 0.44, 0.94, 1, 0.48, 0.24);
        }
    }
    return {
        buildSilverBirch,
        buildBorealConifer,
        buildFernPatch,
        addBlade,
        addLeafSpray,
        rosette
    };
})();

export { Fs as flora };
