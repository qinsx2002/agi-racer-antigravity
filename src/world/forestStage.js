/**
 * Exterior 2048m rain-soaked forest circuit:
 * road spline, wet asphalt & puddle reflection pass, birch/conifer groves,
 * fern/moss understorey, wooden bridges/gates/barriers, contact AO, and stratus sky.
 */
import {
  TAU as a1,
  clamp as b1,
  lerp as Mt,
  smoothstep as B,
  UP as ys,
  vec3 as b,
  mat4 as Z1,
  mulberry32 as Ze,
  valueNoise2D as Q1,
  fbm2D as no,
} from '../core/math.js';
import { isPerfBuild } from '../core/embeddedAssets.js';
import {
  gl as a,
  hasClipControl as Xn,
  nearPlane,
  ShaderProgram as Be,
  createTexture as be,
  generateMipmaps as _n,
  deleteTexture as mn,
  createCheckedFramebuffer as an,
  bindFramebuffer as Xe,
  resetViewportCache as vs,
  bindVAO as gn,
  setRenderState as Ue,
  drawFullscreenPass as En,
  loadArtTexture as _s,
} from '../core/webgl.js';
import {
  MAT as X1,
  MeshBuilder as Y1,
  buildRockMesh as po,
  uploadPackedMeshes as js,
} from '../core/geometry.js';
import {
  getShaderSource as N1,
  GRAVEL_RELIEF_FRAG as Mo,
  CONTACT_AO_FRAG as zs,
  FOLIAGE_SHADING_SNIPPET as xo,
  RALLY_TRANSFER_SNIPPET as as,
} from '../shaders/index.js';
import { flora as Fs } from './flora.js';
import {
  SURVEY_SHAKE_X as Xs,
  SURVEY_SHAKE_Y as Ls,
} from '../simulation/stageSurveyData.js';
import {
  surveyStation as is,
  stationToSurveyFrame as Hn,
} from '../simulation/paceProfile.js';

function qs(t, e) {
    const n = Math.min(e, t * 9 / 16);
    return {
        focusDistance: 1.32,
        aperture: 1.06 * n / 1080,
        focalPixels: 0.5 * n / Math.tan(0.52)
    };
}
function Ro() {
    const t = new Be("Stage lens aperture", null, `
#include <math>
${as}${N1(13)}`);
    return (world, inside, s)=>{
        const stepUV = [
            0.25 / s.w,
            0.25 / s.h
        ];
        a.colorMask(false, false, false, true);
        try {
            En(t, s, {
                world,
                inside,
                stepUV
            });
        } finally{
            a.colorMask(true, true, true, true);
        }
        Xe(null);
        _n(s.colors[0]);
    };
}

export {
  qs as computeLensParams,
  Ro as createAperturePass,
};

export async function createForestStage(stock) {
  return Ao(stock);
}

async function Ao(stock) {
    const perfMode = isPerfBuild();
    let t = Ze(120219);
    const { sin, cos, abs, max, min, floor } = Math;
    const length = 2048;
    const m = (f)=>{
        const R = f - length * floor(f / length);
        if (R < length) {
            return R;
        }
        return 0;
    };
    const y = (f)=>m(f + 40) - 40;
    const g = (f, R, d, E = 12)=>B(R - E, R, f) * B(d + E, d, f);
    function U(f, R) {
        if (f <= 1900) {
            return R(f);
        }
        return Mt(R(f), R(f - length), B(1900, 1984, f));
    }
    const k = (f)=>is(f / 30);
    const gateStation = k(109) + 5.32;
    const crossing = k(228) + 10.4;
    const spill = k(465) + 4;
    const poolSite = [
        k(569) + 1.55,
        -0.8,
        1.42,
        0.65
    ];
    const D = [
        [
            -18,
            33,
            -0.24
        ],
        [
            31,
            69,
            0.075
        ],
        [
            65,
            91,
            0.05
        ],
        [
            88,
            132,
            0.394
        ],
        [
            133,
            177,
            0.37
        ],
        [
            173,
            220,
            -0.69
        ],
        [
            218,
            258,
            -0.29
        ],
        [
            252,
            313,
            0.45
        ],
        [
            320,
            366,
            0.364
        ],
        [
            362,
            399,
            -0.318
        ],
        [
            394,
            424,
            0.15
        ],
        [
            417,
            441,
            0.189
        ],
        [
            434,
            471,
            -0.519
        ],
        [
            469,
            527,
            -0.346
        ],
        [
            535,
            578,
            0.084
        ],
        [
            582,
            645,
            0.404
        ]
    ].map(([f, R, d])=>[
            f < 0 ? f : k(f),
            k(R),
            d
        ]);
    const M = k(645) + 95;
    D.push([
        k(645),
        M,
        -0.68
    ]);
    const h = [
        [
            M,
            D.reduce((acc, item)=>acc + item[2], 0)
        ],
        [
            821,
            -1.53
        ],
        [
            939,
            -3.27
        ],
        [
            1000,
            -3.65
        ],
        [
            1092,
            -2.74
        ],
        [
            1158,
            -3.1
        ],
        [
            1213,
            -3.68
        ],
        [
            1324,
            -2.74
        ],
        [
            1371,
            -2.66
        ],
        [
            1434,
            -3.43
        ],
        [
            1510,
            -3.27
        ],
        [
            1575,
            -2.61
        ],
        [
            1641,
            -3.14
        ],
        [
            1698,
            -3.49
        ],
        [
            1748,
            -3.23
        ],
        [
            1885,
            -5.18
        ],
        [
            1993,
            -a1
        ]
    ];
    const i = (f)=>g(f, 1050, 1670, 105);
    const A = (f)=>g(f, 841, 841, 98) - g(f, 1875, 1875, 119);
    const w = (f)=>g(f, 918, 1770, 180);
    let G = 0;
    let J = 0;
    let Q = 0;
    function dt(f) {
        if (f >= M) {
            return Y(h, f) + G * i(f) + J * A(f);
        }
        let R = 0;
        for (const [d, E, L] of D){
            R += B(d, E, f) * L;
        }
        return R;
    }
    const heading = (f)=>dt(y(f)) - a1 * floor((f + 40) / length);
    const turn = (f)=>b1((heading(f + 6) - heading(f - 3)) * 4.2, -1, 1);
    const jt = [
        [
            -20,
            0.083
        ],
        [
            0,
            0.129
        ],
        [
            6,
            0.073
        ],
        [
            10.8,
            0.144
        ],
        [
            22,
            0.112
        ],
        [
            32,
            0.082
        ],
        [
            40,
            0.005
        ],
        [
            50,
            -0.132
        ],
        [
            56,
            -0.174
        ],
        [
            72,
            -0.154
        ],
        [
            82,
            -0.079
        ],
        [
            98,
            0.014
        ],
        [
            122,
            0.076
        ],
        [
            167,
            0.064
        ],
        [
            190,
            -0.028
        ],
        [
            213,
            0.003
        ],
        [
            236,
            0.021
        ],
        [
            281,
            0.042
        ],
        [
            309,
            0.017
        ],
        [
            335,
            0.014
        ],
        [
            368,
            -0.065
        ],
        [
            392,
            -0.08
        ],
        [
            427,
            -0.027
        ],
        [
            451,
            0.122
        ],
        [
            463,
            0.016
        ],
        [
            481,
            0.094
        ],
        [
            501,
            -0.01
        ],
        [
            511,
            0.036
        ],
        [
            538,
            0.04
        ],
        [
            552,
            0.049
        ],
        [
            577,
            -0.046
        ],
        [
            603,
            -0.013
        ],
        [
            650,
            0.041
        ]
    ].map(([f, R])=>[
            f < 0 ? f : k(f),
            R
        ]);
    jt.push([
        760,
        -0.042
    ], [
        810,
        0.091
    ], [
        902,
        0.11
    ], [
        972,
        0.04
    ], [
        1024,
        -0.058
    ], [
        1105,
        -0.123
    ], [
        1192,
        -0.042
    ], [
        1240,
        0.05
    ], [
        1338,
        0.103
    ], [
        1394,
        -0.018
    ], [
        1454,
        -0.078
    ], [
        1519,
        -0.05
    ], [
        1603,
        0.022
    ], [
        1642,
        0.018
    ], [
        1720,
        -0.051
    ], [
        1819,
        -0.112
    ], [
        1890,
        -0.032
    ], [
        1941,
        0.037
    ], [
        1985,
        0.083
    ]);
    function Y(f, R) {
        for(let d = 1; d < f.length; d++){
            if (R <= f[d][0]) {
                const [E, L] = f[d - 1];
                const [x, T] = f[d];
                return Mt(L, T, B(E, x, R));
            }
        }
        return f[f.length - 1][1];
    }
    const at = (f)=>0.003 * sin(f * 0.21) + 0.001 * sin(f * 0.63);
    const V = (f)=>Y(jt, f) + U(f, at) + Q * w(f);
    const grade = (f)=>V(y(f));
    const st = (f)=>0.006 * sin(f * 0.088);
    const Ot = (f)=>-0.031 * turn(f) + U(y(f), st);
    const gt = new Array(length * 2);
    for(let f = 0; f < 6; f++){
        let R = 0;
        let d = 0;
        let E = 0;
        let L = 0;
        let x = 0;
        let T = 0;
        let H = 0;
        let ht = 0;
        for(let lt = 0; lt < gt.length; lt++){
            gt[lt] = [
                R,
                d,
                E
            ];
            const wt = lt * 0.5 - 39.75;
            const Rt = V(wt);
            const $ = dt(wt);
            const xt = 0.5 / Math.hypot(1, Rt);
            const l1 = xt * sin($);
            const Et = -xt * cos($);
            R += l1;
            d += xt * Rt;
            E += Et;
            if (wt < M) {
                continue;
            }
            const Bt = i(wt);
            const kt = A(wt);
            L -= Bt * Et;
            x += Bt * l1;
            T -= kt * Et;
            H += kt * l1;
            ht += w(wt) * xt / (1 + Rt * Rt);
        }
        if (Math.hypot(R, d, E) < 1e-9) {
            break;
        }
        if (f === 5) {
            throw Error("Forest survey did not close");
        }
        const Ft = L * H - x * T;
        G -= (R * H - E * T) / Ft;
        J -= (E * L - R * x) / Ft;
        Q -= d / ht;
    }
    function vt(f, R = 0, d = 0) {
        const E = m(f + 40) * 2;
        const L = floor(E);
        const x = dt(E * 0.5 - 40);
        const gt_length = gt.length;
        const H = E - L;
        const ht = gt[L];
        const Ft = gt[(L + 1) % gt_length];
        const lt = gt[(L + gt_length - 1) % gt_length];
        const wt = gt[(L + 2) % gt_length];
        const Rt = ($)=>ht[$] + H * (Ft[$] - ht[$] + 0.5 * (1 - H) * ((1 - H) * (2 * ht[$] - Ft[$] - lt[$]) + H * (2 * Ft[$] - ht[$] - wt[$])));
        return [
            Rt(0) + cos(x) * R,
            Rt(1) + d + Ot(f) * R,
            Rt(2) + sin(x) * R
        ];
    }
    const Nt = [
        [
            0,
            -1.02
        ],
        [
            36,
            0.16
        ],
        [
            56,
            0.14
        ],
        [
            89,
            -0.42
        ],
        [
            105,
            -0.21
        ],
        [
            135,
            1.12
        ],
        [
            161,
            0.51
        ],
        [
            194,
            -0.78
        ],
        [
            226,
            -0.72
        ],
        [
            261,
            0.55
        ],
        [
            310,
            -0.4
        ],
        [
            346,
            0.52
        ],
        [
            380,
            0.34
        ],
        [
            413,
            -0.05
        ],
        [
            457,
            -1.18
        ],
        [
            476,
            -1.02
        ],
        [
            541,
            0.59
        ],
        [
            603,
            -0.46
        ],
        [
            647,
            0.5
        ]
    ].map(([f, R])=>[
            k(f),
            R
        ]);
    Nt.push([
        745,
        -0.68
    ], [
        808,
        0.51
    ], [
        890,
        -0.65
    ], [
        979,
        -0.36
    ], [
        1044,
        0.62
    ], [
        1129,
        -0.3
    ], [
        1184,
        -0.72
    ], [
        1268,
        0.71
    ], [
        1400,
        -0.61
    ], [
        1542,
        0.56
    ], [
        1611,
        -0.44
    ], [
        1724,
        0.58
    ], [
        1821,
        -0.58
    ], [
        1884,
        0.31
    ], [
        1951,
        -0.5
    ], [
        2000,
        -1.02
    ]);
    const line = (f)=>Y(Nt, y(f));
    function ut(f, R, d = true) {
        const E = f.w / f.h;
        const L = min(1, E / (16 / 9));
        const x = L * (0.552 + (f.shakeX || 0) / 540);
        const T = L * (-0.36 + (f.shakeY || 0) / 540);
        const proj = Z1.proj(2 * Math.atan(Math.tan(0.52) / L), E, nearPlane, Xn, -x / E, T);
        const ht = line(R) + (f.x || 0);
        const Ft = (f.yaw || 0) + 0.65 * (line(R + 2) - line(R - 2)) * 0.25;
        const lt = heading(R);
        const wt = lt + Ft;
        const Rt = (grade(R - 1.5) + grade(R + 1.5)) * 0.5;
        const $ = Ot(R);
        const xt = b.norm([
            sin(wt),
            Rt * cos(Ft) + $ * sin(Ft),
            -cos(wt)
        ]);
        const l1 = b.norm([
            -Rt * sin(lt) - $ * cos(lt),
            1,
            Rt * cos(lt) - $ * sin(lt)
        ]);
        const Et = b.cross(xt, l1);
        const Bt = f.ridePitch || 0;
        const kt = f.rideRoll || 0;
        const St = b.mad(b.mul(xt, cos(Bt)), l1, sin(Bt));
        const Kt = b.mad(b.mul(b.cross(Et, St), cos(kt)), Et, -sin(kt));
        const eye = b.mad(b.mad(vt(R, ht), l1, 0.46), Kt, 0.75);
        const view = Z1.look(eye, St, Kt);
        const k1 = Z1.mul(proj, view);
        if (!d) {
            return {
                vp: k1
            };
        }
        const D1 = b.sub(vt(R + 6), vt(R - 1));
        const A1 = b.sub(vt(R, 1), vt(R));
        const W1 = b.norm(b.cross(A1, D1));
        const C1 = b.mad(eye, W1, -2 * b.dot(b.sub(eye, vt(R)), W1));
        const mirrored = Z1.look(C1, b.mad(St, W1, -2 * b.dot(St, W1)), b.mad(b.mul(Kt, -1), W1, 2 * b.dot(Kt, W1)));
        const mirrorProj = Z1.proj(2 * Math.atan(Math.tan(0.525) / L), E, nearPlane, Xn, proj[8], -proj[9]);
        return {
            eye,
            view,
            proj,
            vp: k1,
            probe: C1,
            mirrored,
            mirrorProj,
            mirrorVP: Z1.mul(mirrorProj, mirrored)
        };
    }
    let Tt;
    function tt(f, R) {
        const d = f.s - f.speed * R;
        if (f.manual || abs(f.x || 0) > 0.001) {
            return ut(f, d, false).vp;
        }
        const E = b1(Hn(f.s), 0, 599);
        const L = b1(Hn(d), 0, 599);
        const x = (H, ht)=>Mt(H[floor(ht)], H[Math.ceil(ht)], ht - floor(ht));
        const T = (H)=>x(H, L) - x(H, E);
        return ut({
            ...f,
            shakeX: (f.shakeX || 0) + T(Xs),
            shakeY: (f.shakeY || 0) + T(Ls)
        }, d, false).vp;
    }
    function pt(f, R) {
        const d = Tt ? f.t - Tt.t : Infinity;
        const E = !f.snap && d >= 0 && d <= 0.25 && f.w === Tt.w && f.h === Tt.h && abs(f.s - Tt.s) <= 80 * d;
        if (E && d === 0) {
            return Tt.motion;
        }
        const L = 1 / 44;
        const x = E ? d : 1 / 30;
        const T = E ? Tt.vp : tt(f, x);
        const previousClip = Z1.mul(T, Z1.invRigid(R.view));
        for(let Ft = 0; Ft < 16; Ft++){
            previousClip[Ft] = Mt(R.proj[Ft], previousClip[Ft], L / x);
        }
        const motion = {
            previousClip,
            shutter: B(0, 1, abs(f.speed))
        };
        Tt = {
            t: f.t,
            s: f.s,
            w: f.w,
            h: f.h,
            vp: R.vp,
            motion
        };
        return motion;
    }
    const Ct = (f, R)=>{
        if (R < 0) {
            return max(g(f, k(27), gateStation - 7), g(f, crossing - 16, k(269)), g(f, 675, 738), g(f, 858, 902), g(f, 1040, 1082, 21), g(f, 1364, 1423), g(f, 1797, 1854));
        }
        return max(g(f, k(151), k(202)), g(f, k(383), k(420)), g(f, k(574), k(628)), g(f, 753, 823), g(f, 1153, 1190), g(f, 1490, 1536), g(f, 1710, 1762));
    };
    function e1(f, R) {
        return max(g(f, k(18), k(49), 17) * (R < 0 ? 0.38 : 0.94), g(f, crossing + 5, k(277), 15) * (R < 0 ? 0.97 : 0.76), g(f, k(338), k(369), 12) * (R < 0 ? 0.58 : 0.53), g(f, spill - 23, spill + 13, 16) * (R < 0 ? 0.94 : 0.61), g(f, k(562), k(596), 10) * (R < 0 ? 1 : 0.65), g(f, k(610), k(656), 15) * (R < 0 ? 0.34 : 0.81), g(f, 952, 1053, 32) * (R < 0 ? 0.98 : 0.65), g(f, 1350, 1401, 26) * (R < 0 ? 0.84 : 0.44), g(f, 1491, 1540, 17) * (R < 0 ? 0.24 : 0.94), g(f, 1806, 1849, 22) * (R < 0 ? 0.85 : 0.41));
    }
    const u1 = (f)=>2.49 + 0.07 * sin(f * 0.09) + 0.055 * sin(f * 0.267);
    const Jt = (f)=>U(y(f), u1);
    function o1(f, R) {
        f = y(f);
        const d = Jt(f);
        const E = abs(R);
        const L = max(0, E - d);
        const x = -0.012 * min(d, E) ** 1.65;
        if (L === 0) {
            return x;
        }
        const T = max(Ct(f, R), R < 0 ? g(f, 947, 1050, 26) : 0);
        const H = B(0, 1.9, L);
        const ht = B(0, 6, L);
        const Ft = U(f, ($)=>0.27 + 0.19 * sin($ * 0.075 + Math.sign(R) * 1.8) + 0.17 * sin($ * 0.033));
        const lt = Mt(Ft * (1 - e1(f, R) * 0.81), -0.34, T);
        const wt = U(f, ($)=>2.3 * (no($ * 0.078, R * 0.136) - 0.45) + 0.16 * (Q1($ * 1.9, R * 1.3) - 0.5));
        const Rt = R < 0 ? g(f, gateStation - 8, gateStation - 1, 4.7) * B(13, 6.7, E) : 0;
        return x - 0.064 * B(0, 0.55, L) + (1 - Rt) * (-0.12 * H + wt * H * 0.63 + min(L, 14) * lt * ht - 0.57 * max(0, L - 14) * B(14, 26, L));
    }
    function Zt(f, R) {
        return 36 - 10 * B(0.017, 0.026, R * (heading(f + 0.5) - heading(f - 0.5)));
    }
    const n1 = (f, R, d = 0)=>vt(f, R, o1(f, R) + d);
    const f1 = [];
    const t1 = [];
    function h1(f) {
        return js([
            f
        ]).parts[0].mesh;
    }
    const Qt = [];
    const v = [];
    const ot = [];
    const it = [];
    const Xt = [];
    const Yt = [];
    const O = [];
    const z = [];
    function W({ p, n, m, c, uv, count }, R) {
        const ht = [];
        const Ft = [];
        if (R) {
            const lt = [
                1,
                2,
                3,
                4,
                5,
                6
            ].map((Rt)=>[
                    0,
                    1,
                    2
                ].map(($)=>0.5 * (p[Rt * 21 + $] + p[Rt * 21 + $ + 9])));
            const wt = lt[5][1];
            for(let Rt = 0; Rt < count; Rt++){
                const $ = 3 * Rt;
                const xt = b1(5 * p[$ + 1] / wt, 0, 4.999);
                const l1 = floor(xt);
                const Et = b.lerp(lt[l1], lt[l1 + 1], xt - l1);
                const Bt = p[$] - Et[0];
                const kt = p[$ + 2] - Et[2];
                const St = Math.hypot(Bt, kt);
                const Kt = B(0.45, 2.7, St) * B(0.35, 1.9, p[$ + 1]);
                const g1 = Q1(0.46 * Bt + 0.31 * p[$ + 1], 0.48 * kt - 0.11 * wt);
                p[$ + 1] += Kt * (1.58 * (g1 - 0.54) - 0.071 * St);
            }
            for(let Rt = 0; Rt < count; Rt++){
                if (m[4 * Rt] === 50) {
                    const $ = (Kt)=>p.slice(3 * Kt, 3 * Kt + 3);
                    const xt = b.lerp($(Rt + 4), $(Rt + 5), 0.5);
                    const l1 = b.lerp($(Rt + 6), $(Rt + 7), 0.5);
                    const Et = b1(5 * xt[1] / wt, 0, 4.999);
                    const Bt = floor(Et);
                    const kt = b.lerp(lt[Bt], lt[Bt + 1], Et - Bt);
                    if (b.dist(kt, xt) > 0.49 && Et < 4.87) {
                        const Kt = Q1(xt[0] * 3, xt[2] * 3);
                        const g1 = Mt(0.44, 0.94, Kt);
                        const $t = b.lerp(xt, kt, g1);
                        $t[1] += (xt[1] - l1[1]) * 0.26;
                        const k1 = b.mul(b.sub($(Rt + 5), $(Rt + 4)), 0.27 + 0.18 * Kt);
                        for(let D1 = 0; D1 < 2; D1++){
                            const A1 = b.mad($t, k1, D1 ? 1 : -1);
                            const W1 = Rt + 4 + D1;
                            for(let C1 = 0; C1 < 3; C1++){
                                p[3 * W1 + C1] = A1[C1];
                            }
                            m[4 * W1 + 1] *= 0.69;
                            m[4 * W1 + 2] *= 0.57;
                        }
                    }
                    Rt += 7;
                }
            }
        }
        for(let lt = 0; lt < count; lt++){
            if (m[4 * lt] !== 50 && m[4 * lt] !== 8) {
                continue;
            }
            const wt = m[4 * lt] === 8;
            const Rt = floor(uv[2 * lt]);
            const $ = wt ? 32 + (lt >> 2) % 4 : Rt + (R ? 16 : 0);
            const xt = (kt)=>p.slice(3 * kt, 3 * kt + 3);
            const l1 = xt(lt);
            const Et = xt(lt + 1);
            const Bt = xt(lt + 2);
            if (!wt) {
                const kt = 0.5 * b.dist(l1, Et);
                const St = b.lerp(l1, Bt, 0.5);
                ht.push([
                    ...St,
                    kt * kt
                ]);
                const Kt = (R ? 0.41 : 0.54) * (0.34 + 0.66 * Q1(St[0] * 2, St[1] * 3));
                for(let $t = lt; $t < lt + 4; $t++){
                    const k1 = b.sub(xt($t), St);
                    const D1 = uv[2 * $t + 1] - 0.31;
                    const A1 = 0.52 / max(0.1, kt);
                    p[$t * 3 + 1] -= kt * Kt * D1 * (1 + 0.42 * k1[0] * A1);
                    const W1 = b.norm([
                        n[$t * 3] + A1 * k1[0],
                        n[$t * 3 + 1] + A1 * k1[1] - 0.5 * Kt * D1,
                        n[$t * 3 + 2] + A1 * k1[2]
                    ]);
                    for(let C1 = 0; C1 < 3; C1++){
                        n[$t * 3 + C1] = W1[C1];
                    }
                }
                const g1 = 2 * kt * b.dist(Et, Bt);
                if (g1 > 1.7) {
                    for(let $t = lt; $t < lt + 4; $t++){
                        Ft.push(...b.lerp(St, xt($t), 0.5), g1 * 0.25);
                    }
                } else {
                    Ft.push(...St, g1);
                }
            }
            for(let kt = lt; kt < lt + 4; kt++){
                uv[kt * 2] -= Rt;
                m[kt * 4] = wt ? 51 : R ? 52 : 50;
                c[kt * 4 + 3] = $ / 8;
            }
            lt += 3;
        }
        for(let lt = 0; lt < count; lt++){
            let wt = 0;
            const Rt = p[lt * 3];
            const $ = p[lt * 3 + 1];
            const xt = p[lt * 3 + 2];
            for (const [l1, Et, Bt, kt] of ht){
                const St = Et - $;
                if (St <= 0) {
                    continue;
                }
                const Kt = (Rt - l1) ** 2 + St * St + (xt - Bt) ** 2 + kt;
                wt += kt * St / (Kt * Math.sqrt(Kt));
            }
            m[lt * 4 + 1] *= 0.49 + 0.51 * Math.exp(-0.23 * wt);
        }
        return new Float32Array(Ft);
    }
    const Z = 34;
    const ft = 14;
    function _t(f, R, reach) {
        const sprigs = f === O || f === v || f === Qt || f === ot || f === z ? W(R, f !== O && f !== v) : null;
        const { rx: radius, cy, y0, y1 } = R.bounds();
        const Ft = {
            mesh: h1(R),
            radius,
            cy,
            height: (y1 - y0) * 0.5,
            reach,
            sprigs,
            start: reach * (reach < 80 ? 0.45 : 0.63),
            positions: [],
            buffer: a.createBuffer()
        };
        t1.push(Ft);
        f.push(Ft);
    }
    const Gt = (f)=>f[floor(t() * f.length)];
    function bt(f, R, d, E, L = 1, x = 0, T = 1, H = 0) {
        if (f === Qt && E < 0.57 && Q1(R * 0.21, d * 0.36) > 0.43) {
            f = v;
            L *= 1.37;
        }
        const ht = Gt(f);
        const Ft = t() * a1;
        const lt = d < 0 ? g(R, k(347), k(379), 9) : 0;
        const wt = f === Qt || f === v && E < 0.92 ? 2.96 : f === O ? 2.86 : f === Xt ? 2.6 : 0;
        if (wt) {
            d = Math.sign(d) * max(abs(d), wt + ht.radius * E);
        }
        if (f === O) {
            const $ = Q1(R * 0.117, d * 0.1);
            L *= 0.14 + B(0.34, 0.69, $);
            E *= 0.54 + 0.53 * $;
            d += Math.sign(d) * 0.37 * (1 - $);
        }
        if (f === O || f === Xt || f === it) {
            const $ = e1(R, d);
            T = Mt(T, 0.97, 0.79 * $);
            const xt = Q1(R * 0.28, d * 0.9);
            if (f === O) {
                L *= (1 - 0.28 * $) * (1 - 0.78 * lt);
                x = max(x, 0.53 * B(0.68, 0.92, xt));
            } else if (f === Xt) {
                x = max(x, 0.87 * B(0.53, 0.82, xt + 0.129 * $));
                L *= 0.69 + 0.58 * Q1(R * 1.35, d * 0.32);
            } else {
                const l1 = Math.sign(d);
                const Et = abs(d) - Jt(R);
                const Bt = Q1(R * 2.12, l1 * 16);
                d += l1 * (0.37 * (Bt - 0.48) + 0.14 * (xt - 0.5)) * (1 - B(0.1, 0.8, Et));
                d = l1 * max(Jt(R) - 0.115, abs(d));
                L *= Mt(0.41, 1, B(-0.09, 0.32, abs(d) - Jt(R))) * (0.77 + 0.68 * xt);
                x = max(0.8 * x, 0.89 * B(0.56, 0.88, xt + 0.09 * $));
            }
        }
        if (f === Qt || f === ot || f === v) {
            const $ = e1(R, d);
            const xt = g(R, k(594), k(664), 24);
            L *= 1 - xt * (0.41 + 0.22 * Q1(R * 0.073, d * 0.19));
            const l1 = Q1(R * 0.146, d * 0.22);
            L *= 0.73 + 0.43 * l1;
            if (f === v) {
                const St = Q1(R * 0.48, d * 0.76);
                x = max(x, B(0.72, 0.94, St));
                L *= 0.79 + 0.49 * St;
            }
            if (d < 0) {
                L *= 1 - 0.46 * g(R, k(553), k(594), 12) * B(4, 6.4, abs(d));
            }
            const Et = g(R, k(77), gateStation + 2, 7);
            const Bt = B(0.46, 0.75, E);
            const kt = $ * $ * Bt * (6.1 + 5.4 * Q1(R * 0.18, d * 0.31));
            d += Math.sign(d) * kt;
            L *= 1 - 0.53 * $ * Bt;
            if (abs(d) > 8) {
                L *= 1 - 0.23 * Et;
            }
            if (Ct(R, d) > 0.25 && abs(d) > 10) {
                L *= 0.53 + 0.38 * Q1(R * 0.062, d * 0.23);
            }
            if (f === v || f === Qt) {
                d -= (13 - min(13, abs(d))) * lt;
            }
            if (f === ot) {
                L *= 1 + 0.35 * lt;
            }
        }
        const Rt = 0.76 + 0.41 * t();
        if (abs(d) < 23 || abs(d) < Zt(R, Math.sign(d)) - 1) {
            ht.positions.push({
                s: R,
                x: d,
                data: [
                    ...n1(R, d, -H),
                    E,
                    sin(Ft),
                    cos(Ft),
                    L,
                    x,
                    T,
                    Rt
                ]
            });
        }
        return d;
    }
    function Dt(f, R, d, E, L, x = 0, T = 1) {
        const H = Q1(R * 0.83, d * 2.21);
        const ht = f[min(f.length - 1, floor(H * f.length))];
        const Ft = a1 * Q1(d * 0.8, R * 1.45);
        const lt = L / ht.radius;
        const wt = E / (lt * (ht.height + ht.cy));
        if (f !== z) {
            d = Math.sign(d) * max(abs(d), 2.81 + L);
        }
        ht.positions.push({
            s: R,
            x: d,
            data: [
                ...n1(R, d, -0.09),
                lt,
                sin(Ft),
                cos(Ft),
                wt,
                x,
                T,
                0.9 + 0.25 * H
            ]
        });
        v1(R, d, 1.3 * L + 0.64, 0.67);
        v1(R, d, L * 0.62, 0.98);
    }
    function Lt() {
        const f = k(135);
        for (const [d, E, L, x] of [
            [
                7,
                5.1,
                4.4,
                1.7
            ],
            [
                9,
                7.5,
                7.8,
                2.6
            ],
            [
                12,
                5.2,
                6.1,
                2.2
            ],
            [
                15,
                8.3,
                10.2,
                3.4
            ],
            [
                17,
                5.8,
                8.1,
                2.9
            ],
            [
                21,
                6.4,
                7.2,
                2.7
            ],
            [
                26,
                5.2,
                5.8,
                2.3
            ],
            [
                31,
                6.6,
                4.9,
                2.1
            ],
            [
                36,
                5.8,
                5.2,
                2.5
            ]
        ]){
            Dt(v, f + d, E, L, x, 0.12, 1.16);
        }
        for (const [d, E, L] of [
            [
                10,
                1,
                15
            ],
            [
                k(45) + 10,
                -1,
                12
            ],
            [
                f + 6,
                1,
                24
            ],
            [
                crossing + 1,
                -1,
                18
            ],
            [
                crossing + 3,
                1,
                11
            ],
            [
                spill + 3,
                -1,
                12
            ],
            [
                spill + 8,
                1,
                13
            ],
            [
                k(599) + 8,
                1,
                23
            ]
        ]){
            for(let x = 0; x < L; x += 2.37){
                const T = d + x;
                const H = Q1(T * 0.54, E * 5.12);
                Dt(O, T, E * (4.26 + 1.46 * H), 1.31 + 2.59 * H, 1.18 + 1.17 * H, 0.24 * H, 1.24);
            }
        }
        for (const [d, E] of [
            [
                9,
                -5.6
            ],
            [
                12,
                -6.3
            ],
            [
                15,
                -5.3
            ],
            [
                20,
                -6.1
            ],
            [
                25,
                -5.4
            ],
            [
                31,
                -5.2
            ],
            [
                36,
                -6.1
            ]
        ]){
            Dt(ot, k(345) + d, E, 11.4 + 2.8 * sin(d), 3.24, 0, 0.82);
        }
        Dt(v, spill + 6, -5.38, 4.8, 2.36, 0.26, 1.24);
        Dt(v, spill + 10, -6.32, 5.2, 2.75, 0.48, 1.09);
        Dt(v, poolSite[0] + 9, -6.19, 7.6, 3.35, 0.96, 1.47);
        Dt(v, poolSite[0] + 14, -5.71, 7.1, 2.86, 0.83, 1.42);
        Dt(O, poolSite[0] + 8, -4.82, 3.25, 1.91, 0.52, 1.37);
        const R = k(599);
        Dt(v, R + 10, -5.32, 5.5, 2.46, 0.48, 1.28);
        Dt(v, R + 14, 6.22, 5.6, 2.78, 0.38, 1.19);
        Dt(v, R + 19, 5.38, 5.2, 2.53, 0.19, 1.17);
        Dt(z, R + 28, -6.17, 15.3, 6.66, 0, 0.67);
        Dt(z, R + 34, -6.07, 17.2, 6.62, 0, 0.69);
    }
    function Vt(f) {
        const R = new Y1;
        for(let d = 0; d < f.count; d += 4){
            const E = ($)=>f.p.slice(3 * ($ + d), 3 * ($ + d) + 3);
            const L = E(0);
            const x = E(3);
            const T = b.lerp(E(1), E(2), 0.5);
            const H = b.mul(b.sub(E(2), E(1)), 0.5);
            const ht = b.sub(x, L);
            const Ft = b.sub(T, b.lerp(L, x, 0.5));
            const lt = Q1(T[0] * 4, T[2] * 4);
            const wt = 36 + (d >> 2) % 4;
            const Rt = ($)=>b.add(b.mad(b.mad(L, ht, $), Ft, 4 * $ * (1 - $)), [
                    0,
                    $ * (0.58 * lt + 0.18 - 0.29 * $ * $ * $),
                    0
                ]);
            for(let $ = 0; $ <= 4; $++){
                const xt = $ / 4;
                const l1 = Rt(xt);
                const Et = 0.18 + sin(Math.PI * xt);
                const Bt = b.sub(Rt(xt + 0.01), Rt(xt - 0.01));
                const kt = b.norm(b.cross(H, Bt));
                for (const St of [
                    -1,
                    1
                ]){
                    const Kt = b.mad(l1, H, Et * St);
                    Kt[1] += Et * St * 0.076 * (lt - 0.49 + sin(d + xt * 3));
                    const g1 = b.norm(b.mad(kt, H, 1.2 * St));
                    const $t = R.vert(Kt, g1, 0.5 + 0.5 * St * Et, xt, {
                        mat: 53,
                        col: b.lerp(f.c.slice(4 * d, 4 * d + 3), f.c.slice(4 * d + 12, 4 * d + 15), xt),
                        ao: 0.43 + 0.56 * xt,
                        aw: 0.21 * xt,
                        glow: wt / 8
                    });
                    if ($ && St > 0) {
                        R.tri($t - 3, $t - 2, $t);
                        R.tri($t - 3, $t, $t - 1);
                    }
                }
            }
        }
        return R;
    }
    function y1(f, R) {
        const d = Ze(523 + 87 * R);
        for(let E = 0; E < 5; E++){
            const L = a1 * d();
            const x = 0.16 * Math.sqrt(d());
            const T = x * sin(L);
            const H = x * cos(L);
            const ht = 0.28 + 0.24 * d();
            const Ft = d();
            const lt = [
                0.103 + 0.089 * Ft,
                0.208 + 0.067 * Ft,
                0.051 + 0.032 * Ft
            ];
            for(let wt = 0; wt < 7; wt++){
                const Rt = L + wt * 2.4 + d() * 0.39;
                const $ = 0.18 + 0.14 * wt + 0.17 * d();
                const xt = ht * (0.66 + 0.43 * d());
                const l1 = 0.009 + 0.011 * d();
                const Et = [
                    T + 0.022 * sin(Rt),
                    -0.041,
                    H + 0.022 * cos(Rt)
                ];
                const Bt = f.count;
                Fs.addBlade(f, Et, Rt, $, xt, l1, [
                    0.037,
                    0.046,
                    0.014
                ], lt);
                for(let kt = 0; kt < 5; kt++){
                    const St = f.uv[(Bt + kt) * 2 + 1];
                    const Kt = kt === 4 ? 0 : kt % 2 ? 1 : -1;
                    const g1 = Rt + Kt * (0.37 + 0.44 * St) + 0.29 * St;
                    const $t = b.norm([
                        -sin(g1),
                        0.18 + $ * St * 1.7,
                        -cos(g1)
                    ]);
                    for(let k1 = 0; k1 < 3; k1++){
                        f.n[3 * (Bt + kt) + k1] = $t[k1];
                    }
                    f.m[4 * (Bt + kt) + 2] = 0.31 * St * St;
                }
            }
        }
    }
    function _1() {
        const { buildSilverBirch, buildBorealConifer, buildFernPatch, addLeafSpray } = Fs;
        for(let L = 0; L < 12; L++){
            const x = new Y1;
            const T = Ze(1574 + L * 37);
            const H = T() < 0.28;
            buildBorealConifer(x, x, 0, 0, 0, Ze(1574 + L * 37), 1, 0.23);
            const ht = [
                1,
                2,
                3,
                4
            ].map((lt)=>[
                    0,
                    1,
                    2
                ].map((wt)=>0.5 * (x.p[lt * 21 + wt] + x.p[lt * 21 + wt + 9])));
            const Ft = H ? 27 : 5;
            for(let lt = 0; lt < Ft; lt++){
                const wt = lt * 2.4 + T() * 0.49;
                const Rt = (0.054 + (H ? 0.49 : 0.13) * (lt + T()) / Ft) * 5;
                const $ = b.lerp(ht[floor(Rt)], ht[1 + floor(Rt)], Rt % 1);
                const xt = 0.48 + T() ** 0.64 * (H ? 2.23 : 1.27);
                const l1 = 0.09 + T() * 0.26;
                const Et = b.add($, [
                    sin(wt) * xt * 0.62,
                    -xt * l1,
                    cos(wt) * xt * 0.62
                ]);
                const Bt = wt + 0.49 * (T() - 0.5);
                const kt = b.add(Et, [
                    sin(Bt) * xt * 0.38,
                    xt * (T() * 0.19 - 0.08),
                    cos(Bt) * xt * 0.38
                ]);
                const St = {
                    mat: X1.BARK,
                    col: [
                        0.262,
                        0.239,
                        0.186
                    ],
                    ao: 0.63 + 0.33 * T()
                };
                x.tube([
                    $,
                    Et,
                    kt
                ], (Kt)=>(0.035 + 0.009 * xt) * (1 - 0.92 * Kt), 3, St);
                for(let Kt = 0; Kt < 3; Kt++){
                    const g1 = Kt < 2 ? b.lerp($, Et, 0.57 + 0.41 * T()) : b.lerp(Et, kt, T() * 0.73);
                    const $t = wt + (Kt % 2 ? 1 : -1) * (0.4 + T() * 0.87);
                    const k1 = xt * (0.21 + 0.16 * T());
                    const D1 = b.add(g1, [
                        sin($t) * k1,
                        k1 * (T() * 0.83 - 0.66),
                        cos($t) * k1
                    ]);
                    x.tube([
                        g1,
                        D1
                    ], (A1)=>0.018 - 0.014 * A1, 3, St);
                    if (Kt === 0 && xt > 1.75) {
                        const A1 = b.lerp(g1, D1, 0.47);
                        x.tube([
                            A1,
                            b.add(A1, [
                                sin(wt) * 0.27,
                                -0.125,
                                cos(wt) * 0.27
                            ])
                        ], 0.006, 3, St);
                    }
                }
            }
            _t(H ? ot : Qt, x, 172);
        }
        for (const L of [
            155,
            467,
            1099
        ]){
            const x = new Y1;
            buildBorealConifer(x, x, 0, 0, 0, Ze(L), 1, 0.24);
            for(let T = 0; T < x.p.length; T += 3){
                const H = Math.hypot(x.p[T], x.p[T + 2]);
                const ht = Mt(min(1, 2.4 / max(0.01, H)), 1.31, B(3.05, 5.32, x.p[T + 1]));
                x.p[T] *= ht;
                x.p[T + 2] *= ht;
            }
            _t(z, x, 172);
        }
        if (!ot.length) {
            ot.push(...Qt);
        }
        for(let L = 0; L < 5; L++){
            const x = new Y1;
            buildSilverBirch(x, x, 0, 0, 0, Ze(442 + L), 1, 0.37, 0.14);
            const T = Ze(966 + L);
            const H = x.count;
            for(let ht = 0; ht < H; ht++){
                if (x.m[4 * ht] === 50) {
                    const Ft = ($)=>x.p.slice($ * 3, $ * 3 + 3);
                    const lt = b.lerp(Ft(ht), Ft(ht + 2), 0.5);
                    ht += 7;
                    if (T() > 0.44 || Math.hypot(lt[0], lt[2]) < 1.4) {
                        continue;
                    }
                    const wt = [
                        0.13 * lt[0],
                        -0.59 - T() * 0.72,
                        0.13 * lt[2]
                    ];
                    const Rt = b.add(lt, wt);
                    x.tube([
                        lt,
                        Rt
                    ], ($)=>0.012 - 0.009 * $, 3, {
                        mat: X1.BARK,
                        col: [
                            0.15,
                            0.12,
                            0.085
                        ]
                    });
                    addLeafSpray(x, Rt, wt, lt, 0.68 + 0.42 * T(), [
                        0.113,
                        0.188,
                        0.059
                    ], 0.73, 0.32, floor(16 * T()), T, 1.32);
                }
            }
            _t(v, x, 172);
        }
        for(let L = 0; L < 4; L++){
            const x = new Y1;
            const T = new Y1;
            const H = new Y1;
            const ht = Ze(711 + L * 9);
            buildFernPatch(T, 0, 0, 0, ht, 1, 10);
            _t(Xt, Vt(T), 68);
            y1(H, L);
            _t(it, H, 56);
            for(let Ft = 0; Ft < 14; Ft++){
                const lt = a1 * ht();
                const wt = 0.78 * ht();
                const Rt = [
                    cos(lt) * wt,
                    0.26 + ht() * 0.76,
                    sin(lt) * wt
                ];
                const $ = [
                    0.075 + ht() * 0.068,
                    0.133 + ht() * 0.084,
                    0.057 + ht() * 0.046
                ];
                x.tube([
                    [
                        0,
                        -0.18,
                        0
                    ],
                    Rt
                ], (xt)=>0.016 - 0.01 * xt, 3, {
                    mat: X1.BARK,
                    col: [
                        0.15,
                        0.13,
                        0.095
                    ]
                });
                addLeafSpray(x, Rt, Rt, Rt, 0.66 + ht() * 0.52, $, 0.55 + Rt[1] * 0.36, 0.11, floor(16 * ht()), ht);
            }
            _t(O, x, 112);
            _t(Yt, po(400 + L, 10, 7, 0.62, {
                col: [
                    0.185,
                    0.174,
                    0.135
                ]
            }), 112);
        }
    }
    const x1 = length * 2;
    const O1 = new Float32Array(x1 * 160);
    function v1(f, R, d, E) {
        const L = m(f) * 2;
        const x = R * 4 + 80;
        for(let T = floor(L - 2 * d); T <= L + 2 * d; T++){
            const H = (T + x1) % x1 * 160;
            for(let ht = max(0, floor(x - 4 * d)); ht <= min(159, x + 4 * d); ht++){
                const Ft = 1 - ((T - L) ** 2 * 0.25 + (ht - x) ** 2 * 0.0625) / (d * d);
                if (Ft > 0) {
                    O1[H + ht] += E * Ft * Ft;
                }
            }
        }
    }
    function openness(f, R) {
        const d = m(f) * 2;
        const E = b1(R * 4 + 80, 0, 158.999);
        const L = floor(d) * 160 + floor(E);
        const x = (L + 160) % O1.length;
        const T = Mt(O1[L], O1[L + 1], E % 1);
        const H = Mt(O1[x], O1[x + 1], E % 1);
        return 0.25 + 0.75 * Math.exp(-Mt(T, H, d % 1));
    }
    function V1(f) {
        for (const R of [
            -1,
            1
        ]){
            for(let d = 0; d < 8; d++){
                for(let E = f ? 1016 : -12; E < (f ? length - 12 : 1016); E += 2.3 + t() * 3.6 + d * 0.22){
                    const L = Ct(E, R);
                    const x = max(g(E, k(284), k(333)), g(E, k(490), k(551)), g(E, 1110, 1150), g(E, 1575, 1641), g(E, 1910, 1978));
                    let T = (6.21 + d * 3.39 + t() * 2.4 - x * 0.82) * R;
                    if (R < 0 && E > gateStation - 13 && E < gateStation + 3 && abs(T) < 10 || E < k(23) && R > 0 && d < 2 || L > 0.24 && t() < L * (d < 2 ? 0.91 : 0.32)) {
                        continue;
                    }
                    const ht = R < 0 ? E < k(22) || E > gateStation && E < k(192) || E > k(328) && E < k(393) || E > k(505) && E < k(554) || E > 1280 && E < 1440 || E > 1920 : E > k(39) && E < k(79) || E > 1040 && E < 1110 || E > 1700 && E < 1825;
                    const Ft = ht && d < 3 ? ot : t() < 0.22 ? v : t() < 0.18 ? ot : Qt;
                    const lt = (0.74 + t() * 0.54) * (L > 0.2 ? 0.49 : 1);
                    const wt = lt * (ht ? 0.59 + 0.26 * Q1(E * 0.213, T * 0.76) : 1);
                    T = bt(Ft, E, T, wt, 1.14 + t() * 0.42, Ft === v && t() < 0.18 ? 0.82 : 0, 0.65 + 0.35 * t(), 0.16);
                    v1(E, T, 12.1 * lt, ht ? 0.66 : 0.72);
                    v1(E, T, 1.8 * lt, 1.35);
                }
            }
            for(let d = f ? 1013 : -10; d < (f ? length - 10 : 1013); d += 0.67 + 0.96 * t()){
                if (R < 0 && d > gateStation - 11 && d < gateStation + 1) {
                    continue;
                }
                const E = R * (3.34 + t() * 3.76);
                const L = Ct(d, R);
                const x = t() < 0.079 ? 0.79 : 0;
                if (t() < 0.38) {
                    const T = (0.35 + t() * 0.86) * min(1, (abs(E) - 2.66) * 0.58);
                    bt(Yt, d, E, T, 0.54 + t() * 0.85, 0, openness(d, E), 0.14 * T);
                    v1(d, E, T * 1.84, 1.36);
                }
                if (Q1(d * 0.075, R * 8) > 0.31 && t() < 0.86) {
                    const T = 0.61 + t() * 0.95;
                    bt(O, d, E, T, 1, x, openness(d, E), 0.14);
                    v1(d, E, T * 1.45, 0.53);
                }
                if (abs(E) > 4.25 && t() < 0.45 && L < 0.7) {
                    const T = 0.25 + 0.43 * t();
                    bt(t() < 0.74 ? v : Qt, d, E, T, 0.88 + t() * 0.46, x, openness(d, E), 0.14);
                    v1(d, E, T * 4, 0.46);
                }
            }
            for(let d = f ? 1015 : -8; d < (f ? length - 8 : 1015); d += 0.055 + 0.061 * t()){
                if (R < 0 && d > gateStation - 10 && d < gateStation) {
                    continue;
                }
                const E = t() ** 1.76 * 2.9;
                const L = Q1(d * 0.81, R * 3.67);
                const x = (Jt(d) + 0.03 + 0.29 * (L - 0.53) + E) * R;
                const T = openness(d, x);
                const H = B(0.48, 0.85, Q1(d * 0.143, x * 0.4));
                if (E > 0.61 && t() < 0.36) {
                    bt(Xt, d, x, 0.41 + 0.57 * t(), 1, H * 0.75, T, 0.035);
                } else {
                    const ht = 0.27 + 0.54 * B(0, 1.3, E) + t() * 0.41;
                    bt(it, d, x, ht, (0.52 + t() * 0.82) * (0.5 + 0.93 * L), H * 0.75, T);
                }
            }
        }
        for (const R of [
            -1,
            1
        ]){
            for(let d = f ? 1015 : -8; d < (f ? length - 8 : 1015); d += 0.48 + 0.54 * t()){
                if (R < 0 && d > gateStation - 9 && d < gateStation) {
                    continue;
                }
                const E = R * (4.5 + t() * 7.1);
                const L = Q1(d * 0.16, E * 0.21);
                const x = openness(d, E);
                bt(L > 0.43 ? Xt : O, d, E, 0.65 + t() * 0.99, 1.3, L ** 3, x + 0.09, 0.084);
            }
        }
    }
    function K1() {
        V1(false);
        for (const [E, L, x] of [
            [
                k(45) + 9,
                -6,
                0.33
            ],
            [
                k(45) + 13,
                -7.3,
                0.42
            ],
            [
                k(135) + 12,
                5.7,
                0.52
            ],
            [
                k(465) + 8,
                -6.8,
                0.29
            ],
            [
                k(558) + 8,
                -5.8,
                0.48
            ],
            [
                k(558) + 15,
                -7.1,
                0.54
            ],
            [
                k(599) + 16,
                5.8,
                0.43
            ]
        ]){
            bt(v, E, L, x, 1.23, 0.51, 0.89, 0.09);
            v1(E, L, 3.7, 0.62);
        }
        for(let E = 0; E < 102; E++){
            const L = gateStation - 8 + 7.7 * t();
            const x = -2.68 - 4.92 * t();
            const T = 0.027 + 0.12 * t() ** 3;
            bt(Yt, L, x, T, 0.41, 0, 0.54 + 0.27 * t(), 0.076 * T);
        }
        for (const E of [
            -6.88,
            -5.55,
            -4.77
        ]){
            v1(gateStation - 8, E, 0.83, 1.6);
            v1(gateStation - 4, E, 0.67, 0.69);
            v1(gateStation - 1, E, 0.58, 0.93);
        }
        for (const E of [
            -1,
            1
        ]){
            v1(crossing, E * 3.36, 2.21, 1.51);
        }
        for (const [E, L, x] of [
            [
                -5,
                20,
                -1
            ],
            [
                46,
                70,
                1
            ],
            [
                114,
                148,
                -1
            ],
            [
                287,
                322,
                1
            ],
            [
                503,
                563,
                -1
            ],
            [
                514,
                555,
                1
            ],
            [
                595,
                622,
                -1
            ],
            [
                682,
                697,
                1
            ]
        ]){
            for(let T = k(E); T < k(L); T += 3.61 + 2.12 * t()){
                const H = x * (5.91 + t() * 0.91);
                bt(z, T, H, 0.925 + 0.14 * t(), 1.17, 0, 0.48, 0.1);
                v1(T, H, 9.5, 0.59);
            }
        }
        const f = t;
        t = Ze(264701);
        V1(true);
        for (const [E, L, x] of [
            [
                780,
                855,
                -1
            ],
            [
                1092,
                1150,
                1
            ],
            [
                1132,
                1166,
                -1
            ],
            [
                1252,
                1283,
                1
            ],
            [
                1568,
                1647,
                -1
            ],
            [
                1588,
                1621,
                1
            ],
            [
                1906,
                1980,
                1
            ],
            [
                1935,
                1951,
                -1
            ]
        ]){
            for(let T = E; T < L; T += 3.8 + 2.9 * t()){
                const H = x * (5.99 + t() * 0.87);
                bt(z, T, H, 0.91 + 0.17 * t(), 1.22, 0, 0.53, 0.12);
                v1(T, H, 9.4, 0.65);
            }
        }
        t = f;
        Lt();
        const R = new Set([
            ...Qt,
            ...v,
            ...ot,
            ...z
        ]);
        const d = new Set([
            ...O,
            ...Xt,
            ...it
        ]);
        for (const E of t1){
            if (R.has(E)) {
                for (const x of E.positions){
                    const H = 0.55 * openness(x.s, x.x * 0.5) + 0.45 * openness(x.s, 0);
                    x.data[8] *= 0.45 + 0.64 * H + 0.39 * e1(x.s, x.x);
                }
            } else if (d.has(E)) {
                for (const x of E.positions){
                    const T = openness(x.s, x.x);
                    const H = openness(x.s, x.x * 0.45);
                    const ht = 0.61 * T + 0.39 * H;
                    x.data[8] = Mt(ht, 0.97, 0.63 * e1(x.s, x.x));
                }
            }
            const L = [];
            for (const x of E.positions){
                x.s = m(x.s);
                const T = x.data[3];
                const H = T * x.data[6];
                x.y = x.data[1] + E.cy * H;
                x.r = Math.hypot(E.radius * T, E.height * H) + 0.17;
                if (x.s < E.reach) {
                    L.push({
                        ...x,
                        s: x.s + length
                    });
                }
                if (x.s >= length - Z) {
                    L.push({
                        ...x,
                        s: x.s - length
                    });
                }
            }
            E.positions.push(...L);
            E.positions.sort((x, T)=>x.s - T.s);
            E.poses = new Float32Array(E.positions.length * 11);
            if (perfMode) {
                E.tailPoses = new Float32Array(E.positions.length * 11);
                E.solidBufs = [a.createBuffer(), a.createBuffer()];
                E.tailBufs = [a.createBuffer(), a.createBuffer()];
                E.solidVaos = [null, null];
                E.tailVaos = [null, null];
                const { vbo, ebo } = E.mesh;
                const makeInstancedVao = (instBuf) => {
                    const vao = a.createVertexArray();
                    gn(vao);
                    a.bindBuffer(a.ARRAY_BUFFER, vbo);
                    a.bindBuffer(a.ELEMENT_ARRAY_BUFFER, ebo);
                    a.enableVertexAttribArray(0); a.vertexAttribPointer(0, 3, a.FLOAT, false, 32, 0);
                    a.enableVertexAttribArray(1); a.vertexAttribPointer(1, 4, a.INT_2_10_10_10_REV, true, 32, 12);
                    a.enableVertexAttribArray(2); a.vertexAttribPointer(2, 2, a.FLOAT, false, 32, 16);
                    a.enableVertexAttribArray(3); a.vertexAttribPointer(3, 4, a.UNSIGNED_BYTE, true, 32, 24);
                    a.enableVertexAttribArray(4); a.vertexAttribPointer(4, 4, a.UNSIGNED_BYTE, true, 32, 28);
                    a.bindBuffer(a.ARRAY_BUFFER, instBuf);
                    a.bufferData(a.ARRAY_BUFFER, E.poses.byteLength, a.STREAM_DRAW);
                    for (let L2 = 0; L2 < 3; L2++) {
                        a.enableVertexAttribArray(L2 + 5);
                        a.vertexAttribPointer(L2 + 5, L2 === 2 ? 3 : 4, a.FLOAT, false, 44, 16 * L2);
                        a.vertexAttribDivisor(L2 + 5, 1);
                    }
                    gn(null);
                    return vao;
                };
                for (let sl = 0; sl < 2; sl++) {
                    E.solidVaos[sl] = makeInstancedVao(E.solidBufs[sl]);
                    E.tailVaos[sl] = makeInstancedVao(E.tailBufs[sl]);
                }
            } else {
                a.bindBuffer(a.ARRAY_BUFFER, E.buffer);
                a.bufferData(a.ARRAY_BUFFER, E.poses.byteLength, a.DYNAMIC_DRAW);
            }
        }
        t1.sort((E, L)=>L.reach - E.reach);
    }
    const groveMin = [
        -220,
        -844,
        -22
    ];
    const groveSpan = [
        320,
        1008,
        80
    ];
    function Le() {
        const f = a.getParameter(a.MAX_3D_TEXTURE_SIZE);
        const R = perfMode
            ? (f * 2 >= groveSpan[1] ? 2 : 4)
            : (f >= groveSpan[1] ? 1 : f * 2 >= groveSpan[1] ? 2 : 4);
        const [d, E, L] = groveSpan.map((ht)=>ht / R);
        const x = d * E;
        const T = new Uint8Array(x * L);
        for (const ht of t1){
            const Ft = ht.sprigs;
            if (Ft) {
                for (const lt of ht.positions){
                    if (lt.s < 0 || lt.s >= length) {
                        continue;
                    }
                    const [wt, Rt, $, xt, l1, Et, Bt] = lt.data;
                    const kt = 7.4 * xt * xt * (0.5 + 0.5 * Bt) / (R * R);
                    for(let St = 0; St < Ft.length; St += 4){
                        const Kt = floor((wt - groveMin[0] + xt * (Et * Ft[St] - l1 * Ft[St + 2])) / R);
                        const g1 = floor(($ - groveMin[1] + xt * (l1 * Ft[St] + Et * Ft[St + 2])) / R);
                        const $t = floor((Rt - groveMin[2] + xt * Bt * Ft[St + 1]) / R);
                        const k1 = Kt + d * g1 + x * $t;
                        T[k1] = min(255, T[k1] + floor(0.5 + kt * Ft[St + 3]));
                    }
                }
                ht.sprigs = null;
            }
        }
        const H = Float32Array.from({
            length: 256
        }, (ht, Ft)=>Math.exp(-Ft / 64) / 16);
        T.fill(255, x * (L - 1));
        for(let ht = L - 2; ht >= 0; ht--){
            const Ft = x * ht;
            T.fill(255, Ft, Ft + 2 * d);
            T.fill(255, Ft + x - 2 * d, Ft + x);
            for(let lt = Ft + 2 * d; lt < Ft + x - 2 * d; lt += d){
                T[lt] = T[lt + 1] = T[lt + d - 2] = T[lt + d - 1] = 255;
                for(let wt = lt + 2; wt < lt + d - 2; wt++){
                    const Rt = wt + x;
                    const $ = 4 * T[Rt] + 2 * (T[Rt - 1] + T[Rt + 1] + T[Rt - d] + T[Rt + d]) + T[Rt - 2] + T[Rt + 2] + T[Rt - 2 * d] + T[Rt + 2 * d];
                    T[wt] = 0.5 + $ * H[T[wt]];
                }
            }
        }
        return be(d, E, "r8", {
            depth3: L,
            data: T
        });
    }
    function ve(f, R, d, E) {
        const L = E ? [
            0,
            0.27,
            0.58,
            1,
            1.5,
            2.05,
            2.65,
            3.35,
            4.1,
            5,
            6,
            7.4,
            9,
            11,
            14,
            18,
            23,
            30,
            40
        ] : [
            -1,
            -0.92,
            -0.79,
            -0.59,
            -0.44,
            -0.32,
            -0.17,
            0,
            0.17,
            0.32,
            0.44,
            0.59,
            0.79,
            0.92,
            1
        ];
        const L_length = L.length;
        for(let T = 0; T <= (d - R) * 2; T++){
            const H = R + 0.5 * T;
            const glow = Jt(H);
            const Ft = E ? Zt(H, E) - glow : 0;
            const lt = E ? undefined : [
                B(0.012, 0.038, grade(H - 5) - grade(H + 5)),
                B(0.006, 0.071, grade(H + 5) - grade(H - 5)),
                0
            ];
            for(let wt = 0; wt < L_length; wt++){
                const Rt = L[wt];
                const $ = E ? E * (glow + min(14, Rt) + max(0, Rt - 14) * (Ft - 14) / 26) : Rt * glow;
                const xt = n1(H, $);
                const l1 = b.sub(n1(H, $ + 0.045), n1(H, $ - 0.045));
                const Et = b.sub(n1(H + 0.11, $), n1(H - 0.11, $));
                const Bt = b.norm(b.cross(l1, Et));
                const kt = f.vert(xt, Bt, $, H, {
                    mat: E ? X1.GROUND : X1.PAVE,
                    col: lt,
                    ao: openness(H, $),
                    glow
                });
                if (wt && T) {
                    f.tri(kt - L_length - 1, kt - L_length, kt);
                    f.tri(kt - L_length - 1, kt, kt - 1);
                }
            }
        }
    }
    function Te() {
        const f = new Y1;
        const R = {
            mat: X1.METAL,
            col: [
                0.31,
                0.324,
                0.301
            ]
        };
        const d = {
            mat: X1.BARK,
            col: [
                0.22,
                0.196,
                0.151
            ]
        };
        const E = {
            mat: X1.ROCK,
            col: [
                0.81,
                0.83,
                0.74
            ]
        };
        const L = {
            mat: X1.METAL,
            col: [
                0.81,
                0.044,
                0.032
            ]
        };
        const x = (Et, Bt, kt, St = R)=>f.tube([
                Et,
                Bt
            ], kt, 5, St);
        const T = (Et)=>-4.91 - 0.36 * sin(Et * 0.22) - 1.64 * g(Et, gateStation - 9, gateStation, 4);
        for (const [Et, Bt] of [
            [
                k(27),
                gateStation - 9
            ],
            [
                gateStation,
                k(151)
            ],
            [
                648,
                734
            ],
            [
                863,
                915
            ]
        ]){
            let kt;
            for(let St = 0, Kt = Math.ceil((Bt - Et) / 3.8); St <= Kt; St++){
                const g1 = Mt(Et, Bt, St / Kt);
                const $t = T(g1);
                const k1 = n1(g1, $t, -0.21);
                const D1 = b.add(k1, [
                    0.12 * t(),
                    1.88 + 0.19 * t(),
                    0.08 * t()
                ]);
                x(k1, D1, 0.064, d);
                for(let A1 = 0; A1 < 7 && kt; A1++){
                    const W1 = 0.23 + 0.12 * A1;
                    const C1 = b.lerp(kt[0], kt[1], W1);
                    const ee = b.lerp(k1, D1, W1);
                    const se = b.add(b.lerp(C1, ee, 0.5), [
                        0,
                        -0.059,
                        0
                    ]);
                    f.tube([
                        C1,
                        se,
                        ee
                    ], 0.007, 3, R);
                    if (St % 8 === 0 && A1 === 0) {
                        x(C1, D1, 0.043, d);
                    }
                }
                kt = [
                    k1,
                    D1
                ];
            }
        }
        const H = n1(gateStation, -4.77, 1.33);
        x(b.add(H, [
            0,
            -1.62,
            0
        ]), H, 0.025, d);
        const ht = vt(gateStation, 1);
        const Ft = b.norm(b.sub(ht, vt(gateStation)));
        const lt = b.mad(b.mad(H, Ft, -0.285), ys, -0.265);
        const wt = b.add(b.mul(ys, 0.53), b.mul(Ft, 0.32));
        f.surf(1, 1, (Et, Bt)=>b.mad(b.mad(lt, Ft, 0.25 * Et), wt, Bt), L);
        const Rt = n1(gateStation - 8, -6, 0.71);
        const $ = b.add(H, [
            0,
            -0.57,
            0
        ]);
        f.surf(25, 1, (Et, Bt)=>b.add(b.lerp(Rt, $, Et), [
                0,
                0.105 * Bt - 0.13 * abs(sin(Math.PI * Et * 2)),
                0
            ]), {
            mat: X1.CLOTH,
            col: [
                0.73,
                0.7,
                0.59
            ]
        });
        for (const Et of [
            0,
            0.5
        ]){
            x(b.lerp(Rt, $, Et), b.add(b.lerp(Rt, $, Et), [
                0,
                -1,
                0
            ]), 0.019, d);
        }
        const xt = (Et, Bt)=>n1(gateStation - 8 + Et * 6, -6.88, Bt);
        for (const Et of [
            0,
            0.5,
            1
        ]){
            x(xt(Et, -0.25), xt(Et, 1.78), 0.055);
        }
        for(let Et = 0; Et < 10; Et++){
            x(xt(0, 0.15 + Et * 0.18), xt(1, 0.15 + Et * 0.18), Et === 9 ? 0.037 : 0.011);
        }
        x(xt(0, 1.68), xt(1, 0.17), 0.034);
        for (const Et of [
            -1,
            1
        ]){
            const Bt = Et < 0 ? -3.13 : 3.48;
            for(let kt = 0; kt < (Et < 0 ? 4 : 3); kt++){
                for(let St = 0; St < 3; St++){
                    const Kt = crossing - 1.27 + St * 1.06 + kt % 2 * 0.25 + 0.04 * t();
                    const g1 = vt(Kt, Bt + 0.067 * (t() - 0.5), 0.217 * kt - 0.014);
                    const $t = heading(Kt) + 0.061 * (t() - 0.5);
                    const k1 = 0.84 + 0.13 * t();
                    f.surf(20, 10, (D1, A1)=>{
                        const W1 = (Ie)=>Math.sign(Ie) * abs(Ie) ** 0.29;
                        const C1 = W1(sin(A1 * Math.PI));
                        const ee = 0.57 * C1 * W1(cos(D1 * a1));
                        const se = 0.294 * C1 * W1(sin(D1 * a1));
                        const xe = -0.126 * W1(cos(A1 * Math.PI));
                        const nn = Q1(11 * (se + ee) + Kt, 11 * (xe - ee) + kt) - 0.5;
                        const He = 1 + nn * 0.13;
                        return b.add(g1, [
                            He * (se * cos($t) + ee * sin($t)),
                            xe + 0.051 * nn,
                            He * (se * sin($t) - ee * cos($t))
                        ]);
                    }, {
                        mat: X1.ROCK,
                        col: [
                            k1,
                            k1 + 0.024,
                            k1 - 0.033
                        ],
                        closeU: true,
                        ao: min(1, 0.52 + 0.23 * kt),
                        glow: 1 + kt
                    });
                }
            }
        }
        for (const [Et, Bt, kt] of [
            [
                k(180) + 14,
                -1,
                1
            ],
            [
                k(345) + 12.4,
                1,
                1
            ],
            [
                spill - 0.9,
                1
            ],
            [
                spill + 7.55,
                1
            ],
            [
                740,
                1
            ],
            [
                788,
                -1
            ],
            [
                986,
                -1
            ],
            [
                986,
                1
            ],
            [
                1118,
                1
            ],
            [
                1160,
                1
            ],
            [
                1205,
                1
            ],
            [
                1274,
                -1,
                1
            ],
            [
                1344,
                -1,
                1
            ],
            [
                1482,
                1
            ],
            [
                1515,
                1
            ],
            [
                1548,
                1
            ],
            [
                1746,
                -1,
                1
            ],
            [
                1859,
                1
            ],
            [
                1892,
                1
            ],
            [
                1925,
                1
            ],
            [
                1997,
                -1,
                1
            ]
        ]){
            const St = n1(Et, Bt * (Jt(Et) + 0.27));
            const Kt = (g1)=>b.add(St, [
                    0,
                    g1,
                    0
                ]);
            x(Kt(-0.21), Kt(0.93), kt ? 0.038 : 0.083, kt ? L : E);
            x(Kt(0.63), Kt(0.84), kt ? 0.042 : 0.087, kt ? E : {
                mat: X1.METAL,
                col: [
                    0.035,
                    0.042,
                    0.041
                ]
            });
            if (!kt) {
                x(Kt(0.73), Kt(0.79), 0.091, E);
            }
        }
        const l1 = {
            mat: X1.BARK,
            col: [
                0.39,
                0.315,
                0.226
            ]
        };
        for (const [Et, Bt, kt] of [
            [
                938,
                1046,
                -1
            ],
            [
                1355,
                1421,
                -1
            ],
            [
                1800,
                1860,
                -1
            ]
        ]){
            let St;
            for(let Kt = Et; Kt <= Bt; Kt += 3){
                const g1 = kt * (Jt(Kt) + 1.04);
                const $t = (A1)=>n1(Kt, g1, A1);
                const k1 = (A1)=>n1(Kt, g1 - kt * 0.119, A1);
                x($t(-0.33), $t(1.06 + 0.05 * t()), 0.102, l1);
                const D1 = [
                    k1(0.47),
                    k1(0.88)
                ];
                if (St) {
                    for(let A1 = 0; A1 < 2; A1++){
                        x(St[A1], D1[A1], 0.081, l1);
                    }
                }
                if ((Kt - Et) % 12 === 0) {
                    x($t(0.91), $t(0.98), 0.108, E);
                }
                St = D1;
            }
        }
        for (const [Et, Bt] of [
            [
                1082,
                -1
            ],
            [
                1830,
                1
            ]
        ]){
            for(let kt = 0; kt < 3; kt++){
                const St = Et + 11 * kt;
                const Kt = Bt * (Jt(St) + 1.18);
                const g1 = b.norm(b.sub(vt(St, 1), vt(St)));
                const $t = (D1, A1)=>b.mad(n1(St, Kt, 0.84 + 0.62 * A1), g1, 0.85 * (D1 - 0.5));
                x(n1(St, Kt, -0.29), $t(0.5, 0.87), 0.048, R);
                f.surf(1, 1, $t, {
                    mat: X1.METAL,
                    col: [
                        0.66,
                        0.683,
                        0.614
                    ]
                });
                const k1 = b.norm(b.sub(vt(St - 1), vt(St)));
                f.surf(1, 2, (D1, A1)=>b.mad($t(0.48 + Bt * (abs(A1 - 0.5) * 0.71 - 0.27) + 0.28 * (D1 - 0.5), A1), k1, 0.012), {
                    mat: X1.METAL,
                    col: [
                        0.72,
                        0.069,
                        0.036
                    ]
                });
            }
        }
        return h1(f);
    }
    function ce() {
        for(let f = -16; f < length - 16; f += 32){
            const R = new Y1;
            const d = new Y1;
            ve(R, f, f + 32, -1);
            ve(R, f, f + 32, 1);
            ve(d, f, f + 32, 0);
            f1.push({
                s: f,
                bank: h1(R),
                road: h1(d)
            });
        }
    }
    function Ve() {
        const d = new Uint8Array(10485760);
        for(let E = 0; E < 40; E++){
            const layerBase = E * 65536;
            let ht = ($, xt, l1, Et, Bt, kt, St = false)=>{
                const Kt = Math.sqrt(l1 * l1 + Et * Et);
                if (Kt < 0.1) {
                    return;
                }
                const invKt = 1 / Kt;
                const g1 = l1 * invKt;
                const $t = Et * invKt;
                const gx = g1 * invKt;
                const gy = $t * invKt;
                const k1 = L() - 0.5;
                const D1 = max(1, floor($ + min(0, l1) - Bt - 1));
                const A1 = min(254, $ + max(0, l1) + Bt + 1);
                const W1 = max(1, floor(xt + min(0, Et) - Bt - 1));
                const C1 = min(254, xt + max(0, Et) + Bt + 1);
                for(let ee = W1; ee <= C1; ee++){
                    const dy = ee - xt;
                    const xeY = dy * gy;
                    const heY = dy * g1;
                    const rowBase = (layerBase + ee * 256) * 4;
                    for(let se = D1; se <= A1; se++){
                        const dx = se - $;
                        const xe = dx * gx + xeY;
                        if (xe < 0 || xe > 1) {
                            continue;
                        }
                        const nn = Bt * (St ? Math.sqrt(4 * xe * (1 - xe)) * (1.19 - 0.52 * xe) : 1 - 0.67 * xe);
                        const He = heY - dx * $t;
                        const aHe = He < 0 ? -He : He;
                        if (aHe >= nn + 0.5) {
                            continue;
                        }
                        const Ie = nn + 0.5 - aHe < 1 ? nn + 0.5 - aHe : 1;
                        const denom = nn > 0.52 ? nn : 0.52;
                        let vn = He / denom;
                        if (vn < -1) vn = -1; else if (vn > 1) vn = 1;
                        const o = St && aHe < 0.6666667 ? 1 - aHe * 1.5 : 0;
                        const l = St ? 0.59 * vn - 0.3 * (He > 0 ? 1 : He < 0 ? -1 : 0) + k1 : 0.65 * vn;
                        const F = St ? 0.58 * (xe - 0.54) : k1 * 0.48;
                        const P = rowBase + se * 4;
                        const C = 1 - Ie;
                        const q = kt * (0.82 + 0.28 * xe) + o * 0.17;
                        const rVal = 255 * q * Ie + C * d[P] + 0.5;
                        d[P] = rVal > 255 ? 255 : rVal;
                        d[P + 1] = 255 * (0.5 + 0.46 * (F * g1 - l * $t)) * Ie + C * d[P + 1] + 0.5;
                        d[P + 2] = 255 * (0.5 + 0.46 * (F * $t + l * g1)) * Ie + C * d[P + 2] + 0.5;
                        d[P + 3] = 255 * Ie + C * d[P + 3] + 0.5;
                    }
                }
            };
            let Ft = ($, xt, l1, Et)=>{
                const Bt = floor(16 * L());
                for(let kt = 0; kt < 18; kt++){
                    const St = Fs.rosette(Bt, kt);
                    const Kt = (St.bx - 0.5) * l1;
                    const g1 = (St.by - 0.5) * l1;
                    const $t = l1 * St.L;
                    ht($, xt, Kt, g1, 0.86, 0.34);
                    ht($ + Kt, xt + g1, St.dx * $t, St.dy * $t, $t * St.W * 0.54, Et * (0.65 + 0.48 * St.h2), true);
                }
            };
            const L = Ze(84977 + 613 * E);
            const x = E < 16;
            const T = E >= 36;
            const H = E >= 32;
            const lt = (L() - 0.5) * (H ? 4 : 36);
            const wt = T ? 26 + floor(L() * 7) : x ? 10 : 14;
            const Rt = ($)=>[
                    128 + lt * sin($ * Math.PI),
                    H ? 3 + 246 * $ : x ? 19 + 199 * $ : 38 + 180 * $
                ];
            for(let $ = 0; $ < wt; $++){
                const xt = ($ + 0.5) / wt;
                const l1 = $ % 2 ? 1 : -1;
                const [Et, Bt] = Rt($ / wt);
                const [kt, St] = Rt(($ + 1) / wt);
                ht(Et, Bt, kt - Et, St - Bt, H ? 1.75 : 2.52 - xt * 1.42, 0.44 + 0.33 * xt);
                const Kt = (0.63 + 0.37 * L()) * (H ? min(1, 2.7 * xt, 2.7 * (1 - xt)) : 1 - 0.43 * xt);
                const g1 = l1 * Kt * (x ? 80 : 102);
                const $t = (x ? 39 : T ? 28 : 48) * (0.49 + L()) * (1 - 0.69 * xt);
                const k1 = (L() - 0.5) * 26;
                const D1 = 0.48 + 0.21 * L() + 0.14 * xt;
                if (x) {
                    ht(Et, Bt, g1, $t, 1.94, D1 * 0.67);
                    Ft(Et + g1 * 0.36, Bt + $t * 0.36, 46 + L() * 31, D1 * 0.87);
                    Ft(Et + g1, Bt + $t, 68 + L() * 27, D1);
                } else {
                    const A1 = T ? 19 : 10;
                    for(let W1 = 0; W1 < A1; W1++){
                        const C1 = W1 / A1;
                        const ee = (W1 + 1) / A1;
                        const se = Et + g1 * C1;
                        const xe = Bt + $t * C1 + k1 * C1 * (1 - C1);
                        ht(se, xe, g1 / A1, Bt + $t * ee + k1 * ee * (1 - ee) - xe, T ? 1.5 : 2.2, D1 * 0.77);
                        const nn = (T ? 12 : 33) * (0.57 + 0.65 * L()) * (1 - 0.51 * C1) * Math.sqrt(Kt);
                        const He = l1 * nn * (0.34 + 0.41 * L());
                        const Ie = nn * (W1 % 2 ? 1 : -1);
                        ht(se, xe, He, Ie, T ? 3 : 2.78, D1, T);
                        if (!T) {
                            for(let vn = 0; vn < 11; vn++){
                                const o = vn / 11;
                                const l = (0.23 + L() * 0.26) * nn;
                                ht(se + He * o, xe + Ie * o, (vn % 2 ? 1 : -1) * l, Math.sign(Ie) * l * 0.67, 1.48, D1 * (0.76 + 0.34 * L()));
                            }
                        }
                    }
                }
            }
            if (x) {
                Ft(128, 213, 88, 0.83);
            }
        }
        return be(256, 256, "rgba8", {
            layers: 40,
            data: d,
            mips: -1,
            aniso: 16
        });
    }
    const he = new Be("Forest gravel", null, Mo);
    const skyVert = perfMode
        ? `out vec2 vUV; void main(){ vec2 p=vec2(float((gl_VertexID<<1)&2),float(gl_VertexID&2)); vUV=p; gl_Position=vec4(p*2.0-1.0,${Xn ? "0.0" : "-1.0"},1.0); }`
        : null;
    const oe = new Be("Stratus and folded ridges", skyVert, N1(15));
    const re = N1(16);
    const ke = new Be("Forest branch depth", re, N1(17));
    const fn = `
${as}${N1(18)}${length.toFixed(1)}${N1(19)}`;
    let groveHead = N1(20);
    let foliageSnip = xo;
    if (perfMode) {
        groveHead = groveHead.replace(
            "vec3 b=vec3(pitch*vec2(-.42,.88),0.);\nfloat direct=.25*(texture(branches,st+a)+texture(branches,st-a)+\ntexture(branches,st+b)+texture(branches,st-b));",
            "float direct=probe?texture(branches,st):.5*(texture(branches,st+a)+texture(branches,st-a));"
        );
        foliageSnip = foliageSnip.replace("if(!blade){", "if(!blade&&!probe){");
    }
    const Oe = new Be("Forest grove and structures", re, fn + `${groveHead}${foliageSnip}${N1(21)}`);
    const tn = new Be("Forest water film", re, fn + N1(22));
    const Mn = "(2.*gl_FragCoord.xy-.5)*pixel";
    if (!zs.includes(Mn)) {
        throw Error("Contact projection changed");
    }
    let contactFrag = `uniform vec2 shift; uniform float contactStride;
` + zs.replace("2.*p-1.", "2.*p-1.+shift").replace(Mn, "((gl_FragCoord.xy-.5)*contactStride+.5)*pixel");
    if (perfMode) {
        contactFrag = contactFrag
            .replace("for(int i=0;i<16;i++){\nfloat t=(float(i)+1.)/16.;", "for(int i=0;i<10;i++){\nfloat t=(float(i)+1.)/10.;")
            .replace("exp(-occ*(", "exp(-occ*1.6*(");
    }
    const en = new Be("Glen contact", null, contactFrag);
    let printFrag = N1(23);
    if (perfMode) {
        printFrag = printFrag
            .replace("float pairs=clamp(.5*lengthPx,2.,7.);", "float pairs=clamp(.4*lengthPx,2.,4.);")
            .replace("for(int i=-6;i<=6;i++){", "for(int i=-4;i<=4;i++){");
    }
    const X = new Be("Overcast print", null, printFrag);
    function It(f, R, d, E, L) {
        const x = be(R, d, "rgba8", {
            wrap: E,
            mips: -1,
            aniso: 16
        });
        const T = an([
            x
        ], null, "Pass material");
        Ue({});
        En(f, T, L);
        Xe(null);
        _n(x);
        a.deleteFramebuffer(T.f);
        return x;
    }
    const [qt, c1, barkMap, rockMap] = await Promise.all([
        "asphalt",
        "bitumen",
        "wood",
        "concrete"
    ].map(_s));
    const relief = It(he, qt.w, qt.h, "repeat", {
        grain: qt
    });
    const bitumen = It(he, c1.w, c1.h, "mirror", {
        grain: c1
    });
    mn(qt);
    mn(c1);
    const sprays = Ve();
    _1();
    K1();
    ce();
    const B1 = Te();
    for (const f of [
        oe,
        Oe,
        tn,
        en,
        X,
        ke
    ]){
        f.finish();
    }
    const cloudKey = [
        -0.51,
        0.86,
        -0.31
    ];
    const T1 = -cloudKey[0] / cloudKey[1];
    const ye = -cloudKey[2] / cloudKey[1];
    const [J1, de, pe] = groveMin;
    const [Pe, le, me] = groveSpan;
    const De = 1 / (Pe + T1 * me);
    const Ce = 1 / (le + ye * me);
    const toCloud = new Float32Array([
        De,
        0,
        0,
        0,
        T1 * De,
        ye * Ce,
        1 / me,
        0,
        0,
        Ce,
        0,
        0,
        -(J1 + T1 * pe) * De,
        -(de + ye * pe) * Ce,
        -pe / me,
        1
    ]);
    const contactStride = perfMode ? 2 : 1;
    let perfSlot = 0;
    const frustumMain = new Float32Array(16);
    const frustumMirror = new Float32Array(16);
    const visibleChunks = [];
    const pixelVec = [0, 0];
    const lensVec = [0, 0];
    const shiftVec = [0, 0];
    const lensRayVec = [0, 0, 0, 0];
    const branches = fe();
    const skylight = Le();
    let we;
    let _e;
    let Cn;
    let mirrorBias;
    function Ns(f, R) {
        if (we && we.w === f && we.h === R) {
            return;
        }
        for (const x of [
            we,
            _e,
            Cn
        ]){
            if (x) {
                a.deleteFramebuffer(x.f);
                mn(x.colors[0]);
                mn(x.depth);
            }
        }
        vs();
        const d = (x, T, H = false)=>an([
                be(x, T, "rgba16f", {
                    mips: H ? -1 : min(5, 1 + floor(Math.log2(max(x, T))))
                })
            ], be(x, T, "d24", {
                filter: "nearest"
            }), "Pass daylight");
        we = d(f, R);
        if (perfMode) {
            Xe(we);
            a.clearColor(0.14, 0.16, 0.15, 0);
            a.clear(a.COLOR_BUFFER_BIT);
            Xe(null);
        }
        const E = perfMode ? 0.5 : 1;
        _e = d(Math.ceil(f * E), Math.ceil(R * E), true);
        mirrorBias = Math.log2(_e.h / 405);
        const L = be(Math.ceil(f / contactStride), Math.ceil(R / contactStride), "r8");
        Cn = an([
            L
        ], null, "Pass contact");
    }
    function Wn(f) {
        gn(f.vao);
        a.drawElements(a.TRIANGLES, f.count, a.UNSIGNED_INT, 4 * f.start);
    }
    function An(f, R, d) {
        const f_mesh = f.mesh;
        if (perfMode) {
            gn(R ? f.tailVaos[perfSlot] : f.solidVaos[perfSlot]);
            a.drawElementsInstanced(a.TRIANGLES, f_mesh.count, a.UNSIGNED_INT, f_mesh.start * 4, d);
            return;
        }
        gn(f_mesh.vao);
        a.bindBuffer(a.ARRAY_BUFFER, f.buffer);
        for(let L = 0; L < 3; L++){
            a.enableVertexAttribArray(L + 5);
            a.vertexAttribPointer(L + 5, L === 2 ? 3 : 4, a.FLOAT, false, 44, R * 44 + 16 * L);
            a.vertexAttribDivisor(L + 5, 1);
        }
        a.drawElementsInstanced(a.TRIANGLES, f_mesh.count, a.UNSIGNED_INT, f_mesh.start * 4, d);
    }
    function fe() {
        const f = a.getParameter(a.MAX_TEXTURE_SIZE);
        const R = be(min(f, perfMode ? 1024 : 1792), min(f, perfMode ? 2560 : 5120), "d24", {
            compare: true
        });
        const d = an([], R, "Branch visibility");
        Xe(d);
        Ue({
            depth: true,
            write: true
        });
        a.clear(a.DEPTH_BUFFER_BIT);
        const E = toCloud.map((L, x)=>{
            if (x % 4 === 3 || Xn && x % 4 === 2) {
                return L;
            }
            return 2 * L - (x >= 12 ? 1 : 0);
        });
        ke.use().set({
            vp: E,
            sprays,
            placed: false,
            seconds: 0
        });
        Wn(B1);
        ke.set({
            placed: true
        });
        for (const L of t1){
            if (it.includes(L)) {
                continue;
            }
            let x = 0;
            for (const T of L.positions){
                if (!(T.s < 0 || T.s >= length)) {
                    L.poses.set(T.data, x++ * 11);
                }
            }
            if (x) {
                a.bindBuffer(a.ARRAY_BUFFER, perfMode ? L.solidBufs[perfSlot] : L.buffer);
                a.bufferSubData(a.ARRAY_BUFFER, 0, L.poses, 0, x * 11);
                An(L, 0, x);
            }
        }
        Xe(null);
        a.deleteFramebuffer(d.f);
        Ue({});
        return R;
    }
    function extractPlanesInto(f, out) {
        let o = 0;
        for (let d = 0; d < 2; d++) {
            for (let E = -1; E <= 1; E += 2) {
                const a0 = f[3] + E * f[d];
                const a1v = f[7] + E * f[4 + d];
                const a2 = f[11] + E * f[8 + d];
                const a3 = f[15] + E * f[12 + d];
                const inv = 1 / Math.hypot(a0, a1v, a2);
                out[o++] = a0 * inv;
                out[o++] = a1v * inv;
                out[o++] = a2 * inv;
                out[o++] = a3 * inv;
            }
        }
    }
    function inFrustumFast(f, pl) {
        const px = f.data[0], py = f.y, pz = f.data[2], negR = -f.r;
        return (
            pl[0] * px + pl[1] * py + pl[2] * pz + pl[3] >= negR &&
            pl[4] * px + pl[5] * py + pl[6] * pz + pl[7] >= negR &&
            pl[8] * px + pl[9] * py + pl[10] * pz + pl[11] >= negR &&
            pl[12] * px + pl[13] * py + pl[14] * pz + pl[15] >= negR
        );
    }
    function On(f) {
        const R = [];
        for (const d of [
            0,
            1
        ]){
            for (const E of [
                -1,
                1
            ]){
                const L = [
                    0,
                    4,
                    8,
                    12
                ].map((T)=>f[T + 3] + E * f[T + d]);
                const x = Math.hypot(L[0], L[1], L[2]);
                R.push(L.map((T)=>T / x));
            }
        }
        return R;
    }
    function In(f, R) {
        for (const d of R){
            if (d[0] * f.data[0] + d[1] * f.y + d[2] * f.data[2] + d[3] < -f.r) {
                return false;
            }
        }
        return true;
    }
    function ts(f, R) {
        if (perfMode) {
            perfSlot ^= 1;
            extractPlanesInto(R.vp, frustumMain);
            extractPlanesInto(R.mirrorVP, frustumMirror);
            const fMin = f - Z;
            for (let gi = 0; gi < t1.length; gi++) {
                const L = t1[gi];
                const { positions, poses, tailPoses, reach, start } = L;
                let H = 0;
                let ht = positions.length;
                while (H < ht) {
                    const wt = (H + ht) >> 1;
                    if (positions[wt].s < fMin) H = wt + 1;
                    else ht = wt;
                }
                const fMax = f + reach;
                let Ft = 0;
                let Tt = 0;
                for (let wt = H; wt < positions.length; wt++) {
                    const Rt = positions[wt];
                    if (Rt.s >= fMax) break;
                    if (!inFrustumFast(Rt, frustumMain) && !inFrustumFast(Rt, frustumMirror)) {
                        continue;
                    }
                    const $ = Rt.s - f;
                    const xt = B(reach, start, $) * B(-Z, -ft, $);
                    const rd = Rt.data;
                    if (xt === 1) {
                        const base = Ft * 11;
                        poses[base] = rd[0]; poses[base + 1] = rd[1]; poses[base + 2] = rd[2]; poses[base + 3] = rd[3];
                        poses[base + 4] = rd[4]; poses[base + 5] = rd[5]; poses[base + 6] = rd[6]; poses[base + 7] = rd[7];
                        poses[base + 8] = rd[8]; poses[base + 9] = rd[9]; poses[base + 10] = 1;
                        Ft++;
                    } else {
                        const base = Tt * 11;
                        tailPoses[base] = rd[0]; tailPoses[base + 1] = rd[1]; tailPoses[base + 2] = rd[2]; tailPoses[base + 3] = rd[3];
                        tailPoses[base + 4] = rd[4]; tailPoses[base + 5] = rd[5]; tailPoses[base + 6] = rd[6]; tailPoses[base + 7] = rd[7];
                        tailPoses[base + 8] = rd[8]; tailPoses[base + 9] = rd[9]; tailPoses[base + 10] = xt;
                        Tt++;
                    }
                }
                L.solid = Ft;
                L.tailCount = Tt;
                if (Ft) {
                    a.bindBuffer(a.ARRAY_BUFFER, L.solidBufs[perfSlot]);
                    a.bufferSubData(a.ARRAY_BUFFER, 0, poses, 0, 11 * Ft);
                }
                if (Tt) {
                    a.bindBuffer(a.ARRAY_BUFFER, L.tailBufs[perfSlot]);
                    a.bufferSubData(a.ARRAY_BUFFER, 0, tailPoses, 0, 11 * Tt);
                }
            }
            return;
        }
        const d = On(R.vp);
        const E = On(R.mirrorVP);
        for (const L of t1){
            const { positions, poses } = L;
            let H = 0;
            let ht = positions.length;
            while(H < ht){
                const wt = H + ht >> 1;
                if (positions[wt].s < f - Z) {
                    H = wt + 1;
                } else {
                    ht = wt;
                }
            }
            let Ft = 0;
            let lt = positions.length;
            for(let wt = H; wt < positions.length && positions[wt].s < f + L.reach; wt++){
                const Rt = positions[wt];
                const $ = Rt.s - f;
                if (!In(Rt, d) && !In(Rt, E)) {
                    continue;
                }
                const xt = B(L.reach, L.start, $) * B(-Z, -ft, $);
                const l1 = xt === 1 ? Ft++ : --lt;
                poses.set(Rt.data, l1 * 11);
                poses[l1 * 11 + 10] = xt;
            }
            L.solid = Ft;
            L.tail = lt;
            a.bindBuffer(a.ARRAY_BUFFER, L.buffer);
            if (Ft) {
                a.bufferSubData(a.ARRAY_BUFFER, 0, poses, 0, 11 * Ft);
            }
            if (lt < positions.length) {
                a.bufferSubData(a.ARRAY_BUFFER, 44 * lt, poses, 11 * lt, 11 * (positions.length - lt));
            }
        }
    }
    function ds(f, mode = 0) {
        Oe.set({
            placed: true
        });
        const passes = mode === 1 ? [false] : mode === 2 ? [true] : (perfMode && f ? [false] : [
            false,
            true
        ]);
        for (const transition of passes){
            Oe.set({
                transition
            });
            if (transition) {
                Ue({
                    depth: true,
                    write: true,
                    blend: "alpha"
                });
                a.blendFuncSeparate(a.SRC_ALPHA, a.ONE_MINUS_SRC_ALPHA, f ? a.ZERO : a.CONSTANT_ALPHA, a.ONE_MINUS_SRC_ALPHA);
            }
            let d = 0;
            if (perfMode && !transition) {
                // Front-to-back opaque draw order (shortest reach / closest roadside flora first)
                for (let gi = t1.length - 1; gi >= 0; gi--) {
                    const E = t1[gi];
                    const x = E.solid;
                    if (x) An(E, 0, x);
                }
            } else {
                for (const E of t1){
                    const L = perfMode ? (transition ? 1 : 0) : (transition ? E.tail : 0);
                    const x = transition ? (perfMode ? E.tailCount : E.positions.length - L) : E.solid;
                    if (x) {
                        if (transition && !f && d !== E.start) {
                            d = E.start;
                            a.blendColor(0, 0, 0, nearPlane / d);
                        }
                        An(E, L, x);
                    }
                }
            }
        }
        if (!f && mode !== 1) {
            a.blendColor(0, 0, 0, 0);
        }
        Ue({
            depth: true,
            write: true
        });
    }
    function ps(f, R) {
        Ns(R.w, R.h);
        const extCutY = perfMode ? Math.floor(R.h * 0.25 * Math.min(1, R.w / R.h / (16 / 9))) : 0;
        const d = ut(f, f.s);
        const E = m(f.s);
        const reflection = _e.colors[0];
        const x = {
            relief,
            bitumen,
            barkMap,
            rockMap,
            sprays,
            stock,
            gateStation,
            seconds: f.t,
            crossing,
            spill,
            poolSite
        };
        visibleChunks.length = 0;
        for (let ci = 0; ci < f1.length; ci++) {
            const wt = f1[ci];
            if (m(wt.s - E + 66) < 273) {
                visibleChunks.push(wt);
            }
        }
        const T = visibleChunks;
        ts(E, d);
        for (const wt of [
            true,
            false
        ]){
            const Rt = wt ? d.mirrorProj : d.proj;
            const $ = wt ? d.mirrored : d.view;
            const xt = wt ? _e : we;
            const l1 = wt ? d.mirrorVP : d.vp;
            const eye = wt ? d.probe : d.eye;
            Xe(xt);
            if (!wt && extCutY > 0) {
                a.enable(a.SCISSOR_TEST);
                a.scissor(0, extCutY, xt.w, xt.h - extCutY);
            }
            Ue({
                write: true
            });
            a.clear(a.DEPTH_BUFFER_BIT);
            lensRayVec[0] = 1 / Rt[0];
            lensRayVec[1] = 1 / Rt[5];
            lensRayVec[2] = Rt[8];
            lensRayVec[3] = Rt[9];
            if (!perfMode) {
                En(oe, xt, {
                    eye,
                    probe: wt,
                    invView: Z1.invRigid($),
                    lensRay: lensRayVec
                });
            }
            Ue({
                depth: true,
                write: true
            });
            if (!wt) {
                tn.use().set({
                    ...x,
                    vp: l1,
                    eye,
                    reflection,
                    mirrorVP: d.mirrorVP,
                    mirrorBias,
                    placed: false
                });
                for (let bi = 0; bi < T.length; bi++){
                    Wn(T[bi].road);
                }
            }
            Oe.use().set({
                ...x,
                vp: l1,
                eye,
                probe: wt,
                placed: false,
                transition: false,
                branches,
                skylight,
                toCloud,
                cloudKey,
                groveMin,
                groveSpan
            });
            for (let bi = 0; bi < T.length; bi++){
                Wn(T[bi].bank);
            }
            Wn(B1);
            if (perfMode) {
                // Opaque flora first -> Sky with Early-Z depthFunc(EQUAL) -> Transition flora over sky
                ds(wt, 1);
                a.depthFunc(a.EQUAL);
                Ue({ depth: true, write: false });
                En(oe, xt, {
                    eye,
                    probe: wt,
                    invView: Z1.invRigid($),
                    lensRay: lensRayVec
                });
                a.depthFunc(a.GREATER);
                if (!wt) {
                    Oe.use();
                    ds(wt, 2);
                }
            } else {
                ds(wt);
            }
            if (!wt && extCutY > 0) {
                a.disable(a.SCISSOR_TEST);
            }
            Xe(null);
            _n(xt.colors[0]);
        }
        pixelVec[0] = 1 / R.w;
        pixelVec[1] = 1 / R.h;
        lensVec[0] = 1 / d.proj[0];
        lensVec[1] = 1 / d.proj[5];
        shiftVec[0] = d.proj[8];
        shiftVec[1] = d.proj[9];
        const lt = {
            pixel: pixelVec,
            lens: lensVec,
            shift: shiftVec,
            nearPlane
        };
        Ue({});
        if (extCutY > 0) {
            const cCut = Math.max(0, Math.floor(extCutY / contactStride) - 2);
            a.enable(a.SCISSOR_TEST);
            a.scissor(0, cCut, Cn.w, Cn.h - cCut);
        }
        En(en, Cn, {
            ...lt,
            contactStride,
            z: we.depth
        });
        if (extCutY > 0) {
            a.scissor(0, extCutY, R.w, R.h - extCutY);
        }
        En(X, R, {
            ...lt,
            ...qs(R.w, R.h),
            scene: we.colors[0],
            occlusion: Cn.colors[0],
            ...pt(f, d)
        });
        if (extCutY > 0) {
            a.disable(a.SCISSOR_TEST);
        }
    }
    return {
        draw: ps,
        turn,
        heading,
        line,
        width: Jt,
        openness,
        grade,
        point: vt,
        length,
        wrap: m,
        poolSite
    };
}
