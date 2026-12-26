/**
 * Full 3D WRC/rally cockpit interior:
 * roll cage, flocked dash, live telemetry cluster & shift LEDs, steering wheel &
 * paddles, hydraulic handbrake, sequential shifter, stitched bucket seat, wiper
 * assembly, instanced raindrop bead physics on laminated glass, and film composite.
 */
import {
  TAU as a1,
  clamp as b1,
  saturate as H1,
  lerp as Mt,
  smoothstep as B,
  fract as bs,
  vec3 as b,
  mat4 as Z1,
  quat as i1,
  mulberry32 as Ze,
  catmullRomVec as Zn,
} from '../core/math.js';
import { isPerfBuild } from '../core/embeddedAssets.js';
import {
  gl as a,
  hasClipControl as Xn,
  ShaderProgram as Be,
  createTexture as be,
  generateMipmaps as _n,
  deleteTexture as mn,
  createCheckedFramebuffer as an,
  bindFramebuffer as Xe,
  bindVAO as gn,
  setRenderState as Ue,
  drawFullscreenPass as En,
  loadArtTexture as _s,
} from '../core/webgl.js';
import {
  MeshBuilder as Y1,
  splitMaterialTriangles as Gs,
  extrudePolygon as wo,
  uploadPackedMeshes as js,
} from '../core/geometry.js';
import {
  getShaderSource as N1,
  BASE_MESH_VERTEX_SHADER as go,
  STAGE_NAP_FRAG as bo,
  RALLY_TRANSFER_SNIPPET as as,
  PRINT_FILM_SNIPPET as Eo,
} from '../shaders/index.js';
import { stageSystem as ge } from '../audio/stageAudio.js';
import {
  computeLensParams as qs,
  createAperturePass as Ro,
} from '../world/forestStage.js';
import {
  buildDriverAndHelmet as vo,
  patchSleeveVertexShader as To,
  buildSeamedTube as Ss,
  buildGlovedHands as ko,
} from './driverRig.js';
import {
  paceSurvey as ln,
  surveyTime as ls,
  stationToSurveyFrame as Hn,
} from '../simulation/paceProfile.js';

export async function createCockpitStage(Se, stock) {
    const perfMode = isPerfBuild();
    const { sin, cos, abs, sqrt, round, max, min } = Math;
    // In perf mode, kick off GPU background compilation of independent cockpit shaders
    // immediately before 3,400 lines of CPU procedural mesh construction & AO baking.
    const me = as;
    let De = null;
    let hn = null;
    let napProg = null;
    let surfaceReliefProg = null;
    let An = null;
    let A1 = null;
    let W1 = null;
    if (perfMode) {
        De = new Be("Cage light", null, `${N1(25)}${me}${N1(26)}`);
        hn = Ro();
        napProg = new Be("Stage nap", null, bo);
        surfaceReliefProg = new Be("Stage surface relief", null, N1(27));
        A1 = new Be("Water caps", N1(35), N1(36));
        const lamBody = N1(38)
            .replace("for(int i=-11;i<=11;i++){\nfloat t=float(i)/11.;", "for(int i=-6;i<=6;i++){\nfloat t=float(i)/6.;")
            .replace("/17.0618;", "/9.4106;");
        W1 = new Be("Rain on laminate", null, `${N1(37)}${me}\n${Eo}${lamBody}`);
    }
    const p = 540 / Math.tan(0.52);
    const m = [
        0,
        0,
        0
    ];
    const y = [
        1,
        1,
        1
    ];
    const g = [
        -1,
        1
    ];
    const U = (o, l, F)=>[
            (o - 960) * F / p,
            (540 - l) * F / p,
            -F
        ];
    const pose = (o, l = i1.X(0))=>Z1.trs(o, l, y);
    const path = (o, l)=>Array.from({
            length: o + 1
        }, (F, P)=>l(P / o));
    const colour = (o, l, F, P, C = 1)=>({
            mat: o,
            col: [
                l,
                F,
                P
            ],
            ao: C
        });
    const soot = colour(0, 0.006, 0.007, 0.008, 0.7);
    const rubber = colour(0, 0.018, 0.021, 0.024);
    const carbon = colour(31, 0.041, 0.047, 0.052);
    const graphite = colour(1, 0.067, 0.073, 0.081);
    const ti = colour(1, 0.4, 0.414, 0.425);
    const nickel = colour(1, 0.205, 0.224, 0.24);
    const A = colour(1, 0.41, 0.229, 0.082);
    const w = colour(1, 0.026, 0.028, 0.03);
    const G = colour(29, 0.128, 0.141, 0.153);
    const gripMat = colour(29, 0.032, 0.033, 0.036);
    const Q = colour(30, 0.04, 0.048, 0.057);
    const slate = colour(4, 0.142, 0.148, 0.144);
    const piping = colour(4, 0.088, 0.094, 0.095);
    const thread = colour(30, 0.28, 0.289, 0.275);
    const jt = colour(30, 0.226, 0.024, 0.034);
    const Y = colour(4, 0.95, 0.575, 0.039);
    const at = colour(3, 0.63, 0.021, 0.022);
    const V = new Y1;
    const K = new Y1;
    const st = new Y1;
    const helmet = new Y1;
    const gt = new Y1;
    function vt(o, l) {
        let F = 0;
        while(F < o.length - 2 && o[F + 1][0] < l){
            F++;
        }
        const P = o[F];
        const C = o[F + 1];
        const q = H1((l - P[0]) / (C[0] - P[0]));
        return P.map((At, yt)=>Mt(At, C[yt], q));
    }
    function ring(o, l, F, P, C, q = 32) {
        o.surf(q, P.length - 1, (At, yt)=>{
            const [nt, mt] = P[round(yt * (P.length - 1))];
            return [
                l + cos(At * a1) * nt,
                F + sin(At * a1) * nt,
                mt
            ];
        }, {
            ...C,
            closeU: true
        });
    }
    function cap(o, l, F, P, C, q, At, yt = 24) {
        const nt = min(C * 0.19, q * 0.38);
        ring(o, l, F, [
            [
                C,
                P - q
            ],
            [
                C,
                P - nt
            ],
            [
                C - 0.25 * nt,
                P - 0.27 * nt
            ],
            [
                C - nt,
                P
            ],
            [
                C - 1.1 * nt,
                P
            ],
            [
                0,
                P
            ]
        ], At, yt);
    }
    function bolt(o, l, F, P, C = 4) {
        cap(o, l, F, P + 1, 1.4 * C, 2, soot, 12);
        cap(o, l, F, P + 2.8, C, 2.5, ti, 16);
        cap(o, l, F, P + 2.95, C * 0.55, 0.5, rubber, 6);
    }
    function Tt(o, l, F, P, C, q) {
        return Array.from({
            length: 20
        }, (At, yt)=>{
            const nt = Math.floor(yt / 5);
            const mt = (nt + yt % 5 / 4) * Math.PI * 0.5;
            return [
                o + (nt === 0 || nt === 3 ? 1 : -1) * (P / 2 - q) + q * cos(mt),
                l + (nt < 2 ? 1 : -1) * (C / 2 - q) + q * sin(mt),
                F
            ];
        });
    }
    function panel(o, l, F, P, C, q, At, yt, nt) {
        const mt = min(At * 0.55, yt * 0.42, 3.4);
        const Wt = [
            [
                0,
                yt
            ],
            [
                0,
                mt
            ],
            [
                0.23 * mt,
                0.3 * mt
            ],
            [
                mt,
                0
            ],
            [
                mt * 1.1,
                0
            ]
        ].map(([Ut, zt])=>Tt(l, F, P - zt, C - 2 * Ut, q - 2 * Ut, At - Ut));
        o.surf(20, 4, (Ut, zt)=>Wt[round(4 * zt)][round(Ut * 20)], {
            ...nt,
            closeU: true
        });
        if (C > 105 && q > 40 && (nt === carbon && yt <= 18 || nt === w && C > 200)) {
            const Ut = At - 1.1 * mt;
            const zt = q * 0.5 - At;
            const S1 = Math.ceil(2 * zt / 4);
            const E1 = path(4, (d1)=>[
                    Ut * cos(Math.PI * d1 * 0.5),
                    zt + Ut * sin(Math.PI * d1 * 0.5)
                ]);
            const m1 = [
                ...E1.slice(1).reverse().map(([d1, ct])=>[
                        d1,
                        -ct
                    ]),
                ...path(S1, (d1)=>[
                        Ut,
                        zt * (2 * d1 - 1)
                    ]),
                ...E1.slice(1)
            ];
            o.surf(Math.ceil(C / 4), m1.length - 1, (d1, ct)=>{
                const [I1, w1] = m1[round(ct * (m1.length - 1))];
                return [
                    l + (d1 * 2 - 1) * (C * 0.5 - At + I1),
                    F + w1,
                    P
                ];
            }, nt);
        } else {
            const Ut = o.count - 21;
            for(let zt = 2; zt < 20; zt++){
                o.tri(Ut, Ut + zt - 1, Ut + zt);
            }
        }
    }
    function sew(o, l, F, P = 0.48, C = thread) {
        for(let q = 0; q < F; q++){
            o.tube([
                l((q + 0.01) / F),
                l((q + 0.66) / F)
            ], P, 4, C);
        }
    }
    const Ct = (o)=>41 + 0.000026 * (o - 1570) ** 2;
    V.surf(48, 5, (o, l)=>{
        const F = o * 4600 - 1340;
        return U(F, Ct(F) - 3860 * l, 957 - 308 * l);
    }, {
        ...gripMat,
        ao: 0.39
    });
    V.tube(path(56, (o)=>U(3900 * o - 990, Ct(3900 * o - 990) - 36, 868)), 28, 20, w);
    for (const o of g){
        const l = o < 0;
        const F = (nt)=>{
            if (l) {
                return Mt(245, 637, nt);
            }
            return Mt(1969, 1750, nt);
        };
        const P = l ? 81 : 45;
        const C = (nt, mt, Wt)=>U(F(nt) + o * mt, Mt(P, 824, nt), 947 + 572 * nt + Wt);
        V.surf(12, 32, (nt, mt)=>C(mt, Mt(-38, 98, nt) - 67 * (1 - B(0, 0.13, mt)) ** 2, -31 * sin(nt * Math.PI)), rubber);
        for (const [nt, mt, Wt, Ut] of [
            [
                -35,
                6,
                2,
                soot
            ],
            [
                86,
                8,
                0,
                nickel
            ],
            [
                91,
                13,
                6,
                rubber
            ],
            [
                24,
                32,
                -75,
                w
            ]
        ]){
            V.tube(path(24, (zt)=>C(Mt(-0.22, 1.22, zt), nt, Wt)), mt, 24, Ut);
        }
        for(let nt = 0; nt < 10; nt++){
            const mt = 0.12 + nt * 0.066;
            V.tube([
                C(mt - 0.008, -28, -7),
                C(mt + 0.015, 1, -67)
            ], 3.5, 8, graphite);
            V.sphere(C(mt, -18, -22), [
                5,
                5,
                5
            ], 8, 6, soot);
        }
        const q = (nt, mt)=>{
            const Wt = Mt(1340, 535, nt);
            const Ut = l ? 496 - 1530 * nt : 1832 + 1460 * nt;
            return U(Ut, 686 + (l ? 236 : 550) * nt + 680 * mt, Wt);
        };
        V.surf(30, 12, q, carbon);
        for (const [nt, mt, Wt] of [
            [
                0,
                14,
                rubber
            ],
            [
                0.016,
                4,
                nickel
            ],
            [
                0.062,
                7,
                graphite
            ],
            [
                0.28,
                28,
                w
            ]
        ]){
            V.tube(path(30, (Ut)=>q(Ut, nt)), mt, 14, Wt);
        }
        V.tube([
            C(0.87, 29, -80),
            q(0.84, 0.4)
        ], 25, 20, w);
        const At = new Y1;
        const yt = (nt, mt)=>[
                204 * nt - 102,
                (33 + 58 * B(0.04, 0.91, nt)) * (0.71 - mt),
                -32 * nt - 52 * mt * mt - 4 * cos(nt * Math.PI)
            ];
        At.surf(32, 12, yt, gripMat);
        At.tube(path(26, (nt)=>yt(nt, 0)), 3.4, 9, graphite);
        V.add(At, pose(U(l ? 520 : 1804, l ? 752 : 814, 1180), i1.Z(-0.175 * o)));
    }
    const e1 = (o)=>0.038 * (o - 950) + 0.000066 * (o - 950) ** 2;
    const u1 = (o, l, F)=>U(o, l + e1(o), F);
    const Jt = [
        [
            624,
            1525
        ],
        [
            633,
            1512
        ],
        [
            639,
            1494
        ],
        [
            645,
            1482
        ],
        [
            652,
            1462
        ],
        [
            679,
            1372
        ],
        [
            727,
            1229
        ],
        [
            746,
            1191
        ],
        [
            759,
            1177
        ],
        [
            779,
            1168
        ],
        [
            799,
            1167
        ],
        [
            884,
            1179
        ],
        [
            945,
            1192
        ],
        [
            960,
            1218
        ],
        [
            1420,
            1445
        ]
    ];
    V.surf(176, 3 * (Jt.length - 1), (o, l)=>{
        const [F, P] = Zn(Jt, l);
        const C = 418 + o * 1454;
        const q = B(1670, 1850, C);
        return u1(C + (l > 0.58 ? 145 * B(0.58, 0.8, l) : 0), F + q * 65, P + q * 32);
    }, {
        ...G,
        attr: (o, l)=>({
                ao: Mt(0.32, 1, B(0.07, 0.34, l)) * Mt(1, 0.25, B(0.52, 0.83, l))
            })
    });
    V.surf(80, 3, (o, l)=>u1(-1280 + 4520 * o, Mt(685, 4510, l), 1517), soot);
    V.tube(path(70, (o)=>u1(452 + o * 1354, 631, 1518)), 14, 14, soot);
    for (const [o, l] of [
        [
            586,
            1050
        ],
        [
            1160,
            1615
        ]
    ]){
        const F = (P, C)=>u1(Mt(o, l, P), 672 + 4.4 * C, 1389 - C * 14);
        V.surf(36, 1, F, soot);
        for (const P of [
            0,
            1
        ]){
            V.tube(path(30, (C)=>F(C, P)), 1.45, 6, graphite);
        }
        for(let P = 1; P < 8; P++){
            V.tube([
                F(P / 8, 0),
                F(P / 8, 1)
            ], 1.83, 6, nickel);
        }
    }
    V.tube(path(76, (o)=>u1(436 + 1387 * o, 776, 1161)), 2.4, 8, gripMat);
    sew(V, (o)=>u1(436 + 1387 * o, 770, 1163), 251, 0.65, piping);
    for (const [o, l] of [
        [
            483,
            820
        ],
        [
            1726,
            944
        ]
    ]){
        const F = new Y1;
        cap(F, 0, 0, -3, 75, 24, soot, 48);
        ring(F, 0, 0, [
            [
                76,
                -28
            ],
            [
                76,
                3
            ],
            [
                74,
                6
            ],
            [
                69,
                8
            ],
            [
                62,
                8
            ],
            [
                60,
                6
            ],
            [
                58,
                4
            ],
            [
                58,
                -5
            ]
        ], graphite, 56);
        ring(F, 0, 0, [
            [
                74,
                6.3
            ],
            [
                73,
                7.2
            ],
            [
                70,
                7.8
            ]
        ], nickel, 56);
        for(let P = -3; P <= 3; P++){
            const C = P * 14;
            const q = sqrt(58 ** 2 - C * C);
            panel(F, 0, C, 3, q * 2, 4, 1.9, 8, rubber);
            F.tube([
                [
                    -q,
                    C + 1.8,
                    2.5
                ],
                [
                    q,
                    C + 1.8,
                    2.5
                ]
            ], 0.77, 5, w);
        }
        panel(F, 0, 0, 6, 25, 9, 3, 8, graphite);
        V.add(F, pose(U(o, l, 1141), i1.mul(i1.Y(o > 960 ? -0.42 : 0.28), i1.X(-0.22))));
    }
    const o1 = new Y1;
    panel(o1, 0, 0, 0, 182, 51, 8, 18, carbon);
    for (const o of g){
        bolt(o1, o * 79, 8, 0);
        cap(o1, o * 56, 0, 9, 13, 10, graphite, 10);
        cap(o1, o * 56, 0, 15, 9, 9, ti, 16);
        cap(o1, o * 56, 0, 34, 7, 20, rubber);
        for(let l = 0; l < 4; l++){
            cap(o1, o * 56, 0, 19 + 4 * l, 8, 2, w);
        }
    }
    const Zt = (o)=>[
            56 * cos(Math.PI * o) + 19 * sin(2 * Math.PI * o),
            -118 * sin(Math.PI * o) ** 2,
            30 + 68 * sin(Math.PI * o)
        ];
    o1.tube(path(52, Zt), 5, 12, carbon);
    o1.tube(path(5, (o)=>Zt(0.31 + 0.025 * o)), 5.3, 12, Y);
    V.add(o1, pose(U(1432, 877, 1143), i1.mul(i1.Y(-0.17), i1.Z(-0.062))));
    const n1 = document.createElement("canvas");
    n1.width = 1024;
    n1.height = 1024;
    const f1 = n1.getContext("2d");
    f1.fillStyle = "#fff";
    f1.textAlign = "center";
    f1.textBaseline = "middle";
    for(let o = 0; o < 6; o++){
        f1.font = "900 226px sans-serif";
        f1.fillText(String(o + 1), 80 + 160 * o, 124, 145);
    }
    f1.fillText("R", 848, 892, 145);
    [
        "IGN",
        "START",
        "CUT",
        "WIPER",
        "PUMP",
        "FAN",
        "FOG",
        "MAP",
        "MODE",
        "AUX",
        "FIRE",
        "H₂O",
        "OIL",
        "88",
        "89",
        "103",
        "104"
    ].forEach((o, l)=>{
        f1.font = "bold 72px sans-serif";
        f1.fillText(o, 128 + l % 4 * 256, 320 + Math.floor(l / 4) * 128, 230);
    });
    const ink = be(1024, 1024, "rgba8", {
        mips: -1,
        aniso: 8
    });
    a.texSubImage2D(ink.T, 0, 0, 0, a.RGBA, a.UNSIGNED_BYTE, n1);
    _n(ink);
    function Qt(o, l, F, P, C, q, At, yt = 35) {
        o.surf(1, 1, (nt, mt)=>[
                F + (nt - 0.5) * q,
                P + (0.5 - mt) * At,
                C
            ], {
            mat: yt,
            flip: true,
            uvf: (nt, mt)=>{
                if (l === -1) {
                    return [
                        nt * 160 / 1024,
                        mt * 0.25
                    ];
                }
                return [
                    (l % 4 + nt) * 0.25,
                    (2 + Math.floor(l / 4) + mt) * 0.125
                ];
            }
        });
    }
    const v = i1.mul(i1.Z(-0.102), i1.mul(i1.Y(-0.305), i1.X(-0.32)));
    const ot = new Y1;
    panel(ot, 0, 0, -7, 276, 356, 21, 140, carbon);
    panel(ot, 0, 0, -3, 268, 351, 18, 9, nickel);
    panel(ot, 0, 0, 0, 264, 347, 16, 8, graphite);
    panel(ot, 0, 0, 1, 256, 339, 13, 4, carbon);
    for (const o of g){
        for (const l of [
            151,
            49,
            -92
        ]){
            bolt(ot, o * 115, l, 2, 4.3);
        }
    }
    const it = colour(5, 0.044, 0.662, 0.523);
    const Xt = colour(5, 0.99, 0.36, 0.025);
    function Yt(o, l, F, P) {
        cap(ot, o, l, 6, 13, 6, w);
        cap(ot, o, l, 9, 11, 6, ti, 6);
        cap(ot, o, l, 11, 8, 4, soot);
        const C = l + (F ? 15 : -12);
        ot.tube([
            [
                o,
                l,
                9
            ],
            [
                o,
                C,
                27
            ]
        ], 4.6, 12, nickel);
        ot.tube([
            [
                o,
                Mt(l, C, 0.64),
                20
            ],
            [
                o,
                C,
                27
            ]
        ], 5.6, 12, P);
        ot.sphere([
            o,
            C,
            27
        ], 5.5, 14, 8, P);
    }
    Yt(-80, 113, true, ti);
    cap(ot, 0, 113, 7, 24, 9, soot);
    cap(ot, 0, 113, 8, 20, 7, nickel);
    cap(ot, 0, 113, 11, 17, 7, Xt);
    cap(ot, 0, 113, 14, 15, 7, w);
    for (const o of g){
        ot.tube([
            [
                25 * o,
                97,
                0
            ],
            [
                25 * o,
                114,
                24
            ],
            [
                25 * o,
                135,
                24
            ],
            [
                25 * o,
                146,
                0
            ]
        ], 3.5, 10, ti);
    }
    cap(ot, 78, 113, 8, 28, 8, soot);
    cap(ot, 78, 113, 10, 24, 7, nickel);
    cap(ot, 78, 113, 26, 21, 17, at);
    panel(ot, 78, 113, 32, 49, 14, 5, 9, at);
    panel(ot, 92, 113, 32.5, 10, 3, 1, 1, thread);
    for(let o = 0; o < 9; o++){
        const l = (o - 4) * 0.31;
        ot.tube([
            [
                78 + sin(l) * 30,
                113 + cos(l) * 30,
                2
            ],
            [
                78 + sin(l) * 34,
                113 + cos(l) * 34,
                2
            ]
        ], 1, 6, ti);
    }
    for(let o = 0; o < 3; o++){
        Qt(ot, o, (o - 1) * 79, 72, 2, 51, 20);
    }
    panel(ot, 0, -24, 4, 220, 148, 9, 5, w);
    for(let o = 0; o < 8; o++){
        const l = o % 4 * 52 - 78;
        const F = o < 4 ? 9 : -60;
        const P = o % 3 === 0 ? Xt : it;
        if (o < 4) {
            Yt(l, F, !(o % 2), o === 0 ? ti : rubber);
        } else {
            cap(ot, l, F, 10, 17, 6, graphite);
            cap(ot, l, F, 15, 13, 7, o === 7 ? at : rubber);
        }
        panel(ot, l, F + 25, 6, 17, 4, 1.8, 2, o === 1 || o === 5 || o === 7 ? nickel : P);
        Qt(ot, o + 3, l, F - 24, 6.1, 43, 16);
    }
    const O = b.sub(U(1097, 894, 1006), i1.rot(v, [
        78,
        113,
        32
    ]));
    pe(ot, ot.count, [
        0,
        0,
        0
    ], 0, 1, 304, 384);
    V.add(ot, pose(O, v));
    const z = new Y1;
    ring(z, 0, 0, [
        [
            15,
            -216
        ],
        [
            16,
            -72
        ],
        [
            23,
            -66
        ],
        [
            24,
            -63
        ],
        [
            24,
            -5
        ],
        [
            22,
            -1
        ],
        [
            17,
            0
        ],
        [
            0,
            0
        ]
    ], w);
    for(let o = 0; o < 7; o++){
        ring(z, 0, 0, [
            [
                24,
                -57 + 7 * o
            ],
            [
                25,
                -55 + 7 * o
            ],
            [
                24,
                -53 + 7 * o
            ]
        ], graphite);
    }
    cap(z, 0, 0, 2, 19, 4, ti);
    cap(z, 0, 0, 2.4, 15, 1, nickel);
    V.add(z, pose(U(922, 1044, 799), i1.X(-1.35)));
    const W = U(578, 748, 903);
    const Z = i1.mul(i1.Y(0.017), i1.X(-0.039));
    const ft = 8;
    const _t = 0.96 * 174 / (174 + ft);
    const Gt = new Y1;
    const bt = new Y1;
    ring(Gt, 0, 0, [
        [
            30,
            -292
        ],
        [
            34,
            -134
        ],
        [
            45,
            -83
        ],
        [
            45,
            -37
        ],
        [
            35,
            -22
        ]
    ], rubber);
    for(let o = 0; o < 5; o++){
        const l = -72 + o * 9;
        ring(Gt, 0, 0, [
            [
                46,
                l
            ],
            [
                49,
                l + 1
            ],
            [
                49,
                l + 5
            ],
            [
                46,
                l + 7
            ]
        ], o < 2 ? graphite : A, 44);
    }
    for (const o of g){
        Gt.tube([
            [
                o * 24,
                8,
                -82
            ],
            [
                o * 98,
                11,
                -58
            ],
            [
                o * 125,
                30,
                -66
            ]
        ], 9, 10, graphite);
        panel(Gt, o * 123, 32, -61, 26, 112, 11, 9, nickel);
        panel(Gt, o * 123, 32, -59, 23, 108, 9, 5, carbon);
    }
    V.add(Gt, pose(W, Z));
    panel(bt, 0, 0, -2, 154, 106, 13, 39, carbon);
    panel(bt, 0, 0, 0, 148, 101, 11, 6, w);
    panel(bt, 0, -5, 2, 128, 73, 6, 4, colour(32, 0.025, 0.041, 0.054));
    Qt(bt, -1, -34, -6, 2.6, 43, 77, 33);
    for(let o = 0; o < 2; o++){
        Qt(bt, 11 + o, 23, 23 - 34 * o, 2.5, 39, 13, 34);
        Qt(bt, 13 + 2 * o, 31, 9 - 34 * o, 2.5, 64, 31, 36);
    }
    for(let o = -6; o <= 6; o++){
        const l = o * 8.4;
        cap(bt, l, 39, 3, 4.1, 4, graphite, 12);
        cap(bt, l, 39, 4.5, 3.36, 2.1, {
            mat: 23,
            col: o < -3 ? [
                0.038,
                0.94,
                0.13
            ] : o < 0 ? [
                1,
                0.38,
                0.012
            ] : [
                1,
                0.022,
                0.009
            ],
            uvf: ()=>[
                    0.777 + (o + 6) * 0.0185,
                    0
                ]
        }, 14);
    }
    for (const o of g){
        for (const l of [
            -36,
            36
        ]){
            bolt(bt, o * 68, l, 1, 2.3);
        }
    }
    function Dt(o, l) {
        const F = 1082 / p;
        return pose([
            F * 3.6 * Math.tanh((0.083 * o - 0.181 * l) / 3.6),
            -F * 3.1 * Math.tanh((0.141 * l + 0.14 * o) / 3.1),
            0
        ]);
    }
    const grip = (o, l, F = 0)=>{
        const P = 18 + 4 * Math.exp(-(((abs(sin(o)) - 0.965) / 0.17) ** 2)) + F;
        const C = ft * B(0.57, 1, cos(o));
        return [
            sin(o) * (174 + P * cos(l)),
            cos(o) * (174 + P * cos(l)) + C,
            P * sin(l) * 1.13
        ];
    };
    K.surf(176, 36, (o, l)=>grip(o * a1, l * a1), {
        ...gripMat,
        closeU: true,
        closeV: true,
        flip: true
    });
    for(let o = 0; o < 216; o++){
        const l = a1 * o / 216;
        for (const F of g){
            K.tube([
                grip(l, 2.32 + 0.104 * F, 0.36),
                grip(l + 0.021, 2.32 - 0.041 * F, 0.36)
            ], 0.49, 5, piping);
        }
    }
    K.surf(10, 36, (o, l)=>grip((o - 0.5) * 0.112, l * a1, 0.75), {
        ...Y,
        closeV: true,
        flip: true
    });
    for (const o of [
        -1.04,
        1.04,
        2.04,
        -2.04,
        -0.062,
        0.062
    ]){
        K.tube(path(32, (l)=>grip(o, l * a1, 0.38)), 0.88, 6, soot);
    }
    for (const o of [
        0,
        Math.PI,
        -Math.PI / 2
    ]){
        const l = new Y1;
        const F = [
            [
                20,
                -32
            ],
            [
                100,
                -17
            ],
            [
                164,
                -21
            ],
            [
                170,
                19
            ],
            [
                125,
                20
            ],
            [
                93,
                15
            ],
            [
                20,
                33
            ]
        ];
        const P = (yt)=>Mt(33, 15, (yt - 20) / 73);
        const C = (yt)=>Mt(-32, -17, (yt - 20) / 80);
        const q = (yt)=>[
                yt,
                P(yt)
            ];
        const At = (yt)=>[
                yt,
                C(yt)
            ];
        for (const [yt, nt] of [
            [
                64,
                [
                    At(20),
                    At(77),
                    q(77),
                    q(20)
                ]
            ],
            [
                90,
                [
                    At(77),
                    F[1],
                    F[2],
                    F[3],
                    F[4],
                    F[5],
                    q(77)
                ]
            ]
        ]){
            const mt = [];
            for(let Ut = 0; Ut < nt.length; Ut++){
                const zt = nt[Ut];
                const S1 = nt[(Ut + 1) % nt.length];
                const E1 = Math.ceil(Math.hypot(zt[0] - S1[0], zt[1] - S1[1]) / 3);
                for(let m1 = 0; m1 < E1; m1++){
                    mt.push([
                        Mt(zt[0], S1[0], m1 / E1),
                        Mt(zt[1], S1[1], m1 / E1)
                    ]);
                }
                if (zt[0] !== 77 || S1[0] !== 77) {
                    l.surf(E1, 1, (m1, d1)=>[
                            Mt(zt[0], S1[0], m1),
                            Mt(zt[1], S1[1], m1),
                            12 * d1 - 10
                        ], graphite);
                }
            }
            const Wt = (Ut, zt, S1, E1 = 0)=>{
                const [m1, d1] = mt[round(Ut * mt.length) % mt.length];
                const ct = zt / Math.hypot(m1 - yt, d1);
                return [
                    Mt(yt + ct * (m1 - yt), m1, E1),
                    Mt(ct * d1, d1, E1),
                    S1
                ];
            };
            l.surf(mt.length, 2, (Ut, zt)=>Wt(Ut, 8.85, 10.55 * zt - 10), {
                ...w,
                closeU: true,
                flip: true
            });
            l.surf(mt.length, 4, (Ut, zt)=>Wt(Ut, 10.3 - 1.45 * cos(Math.PI * 0.5 * zt), 0.55 + 1.45 * sin(Math.PI * 0.5 * zt)), {
                ...graphite,
                closeU: true,
                flip: true
            });
            l.surf(mt.length, 10, (Ut, zt)=>Wt(Ut, 10.3, 2, zt), {
                ...graphite,
                closeU: true,
                flip: true
            });
            l.surf(mt.length, 1, (Ut, zt)=>Wt(Ut, 8.85, -10, zt), {
                ...graphite,
                closeU: true
            });
        }
        l.tube(F.slice(3).map(([yt, nt])=>[
                yt,
                nt,
                1.46
            ]), 0.94, 7, graphite);
        if (o !== -Math.PI / 2) {
            cap(l, 120, 0, 6, 13, 9, w);
            cap(l, 120, 0, 12, 9.5, 9, o === 0 ? colour(3, 0.036, 0.132, 0.37) : at);
        }
        K.add(l, pose(m, i1.Z(o)));
    }
    cap(K, 0, 0, 4, 56, 30, graphite, 48);
    ring(K, 0, 0, [
        [
            31,
            4
        ],
        [
            30,
            7
        ],
        [
            29,
            8.4
        ],
        [
            27,
            8.8
        ],
        [
            25,
            8
        ],
        [
            24,
            6
        ],
        [
            23,
            4
        ]
    ], w, 48);
    cap(K, 0, 0, 4.15, 23.5, 4, carbon, 48);
    for(let o = 0; o < 6; o++){
        bolt(K, 42 * sin(o * Math.PI / 3), 42 * cos(o * Math.PI / 3), 4, 4.7);
    }
    const grasp = 0.217;
    const { hands, addRallyCuff } = ko({
        grip,
        grasp,
        colour,
        path,
        sew,
        gripMat,
        slate,
        piping,
        thread
    });
    const x1 = (o)=>pose(m, i1.Z(o * grasp));
    for(let o = 0; o < hands.p.length; o += 3){
        const l = Math.sign(hands.p[o]) * grasp;
        const F = cos(l);
        const P = sin(l);
        for (const C of [
            hands.p,
            hands.n
        ]){
            const q = C[o];
            const At = C[o + 1];
            C[o] = q * F - At * P;
            C[o + 1] = At * F + q * P;
        }
    }
    const K_count = K.count;
    K.add(hands);
    const v1 = [
        -459,
        -226,
        -375
    ];
    st.sphere([
        -459,
        -324,
        -375
    ], [
        239,
        178,
        139
    ], 40, 32, Q);
    st.sphere([
        -456,
        -213,
        -383
    ], [
        194,
        61,
        114
    ], 36, 22, Q);
    V.sphere([
        -476,
        -315,
        -212
    ], [
        294,
        148,
        55
    ], 36, 22, gripMat);
    function z1(o) {
        const [l, F, P] = o.driver?.chest ?? m;
        const C = i1.mul(i1.X((P + 0.36 * F) / 430), i1.Z(-l / 500));
        const q = Z1.trs(m, C, [
            1,
            1 + F / 540,
            1
        ]);
        const At = b.add(v1, [
            l,
            F,
            P
        ]);
        q.set(b.sub(At, Z1.xf(q, v1)), 12);
        return q;
    }
    const V1 = (o)=>pose(W, i1.mul(Z, i1.Z(-o.steer * _t)));
    const K1 = new Y1;
    const q1 = [
        -447,
        -171,
        -390
    ];
    const te = 143;
    const Le = colour(30, 0.015, 0.017, 0.019, 0.56);
    const ve = colour(30, 0.026, 0.029, 0.031, 0.63);
    function Te(o, l, F = 0) {
        const P = sin(o);
        const C = cos(o);
        const q = Math.exp(-((o - 0.17) ** 2) * 7) + Math.exp(-((o - a1 - 0.17) ** 2) * 7);
        const At = B(0.71, 0.22, l) * B(0.025, 0.12, l);
        const yt = l * te + 9 * P + 3 * sin(3 * o - 0.7) + 3.3 * cos(2 * o + 8 * l);
        const nt = 2.83 * Math.exp(-(((yt - 45) / 5.1) ** 2)) - 1.31 * Math.exp(-(((yt - 50) / 3.9) ** 2)) + 1.89 * Math.exp(-(((yt - 31) / 3.3) ** 2)) + 1.24 * cos(yt * 0.269 + o * 2);
        const mt = 3.6 * Math.exp(-(((abs(P) - 0.4 - 0.44 * l) / 0.133) ** 2)) * max(0, C);
        const Wt = 1 - B(0.015, 0.364, l);
        const Ut = B(0.38, 0.94, l);
        const zt = F + nt * At + mt + 0.85 * sin(5 * o + 0.032 * l * te) + 0.64 * sin(3 * o - 4 * l);
        return [
            (64 + 10 * Wt + 11 * Ut + zt) * P,
            l * te,
            -3.6 * sin(Math.PI * l) - (72 + 9 * Wt + 13 * Ut + q * 5 + zt) * C
        ];
    }
    K1.surf(52, 48, (o, l)=>Te(a1 * o, l), {
        ...Le,
        closeU: true,
        attr: (o, l)=>({
                ao: (0.19 + 0.46 * B(0, 0.26, l)) * (1 - 0.73 * B(0.39, 0.74, l))
            })
    });
    for (const o of g){
        const l = (F)=>Te(Math.PI + o * (1.81 - 0.74 * F), F, 0.21);
        K1.tube(path(38, l), 0.86, 6, ve);
        sew(K1, (F)=>Te(Math.PI + o * (1.85 - 0.74 * F), F, 0.27), 34, 0.25, Le);
    }
    function ce(o, l, F = 0) {
        const P = sin(o);
        const C = cos(o);
        const q = sin(2 * o + 0.4) * 4.2 + 2 * sin(5 * o + l * 3.7);
        const At = 4 * B(0.53, 0.96, l);
        return [
            q1[0] + (90 - 21 * l + F + At + 1.3 * q) * P,
            q1[1] - 17 + (56 - 15 * C) * l + q - 6 * P * P,
            q1[2] - (96 - 18 * l + F + At + q) * C
        ];
    }
    st.surf(62, 14, (o, l)=>ce(o * a1, l), {
        ...ve,
        closeU: true
    });
    st.surf(62, 6, (o, l)=>b.lerp(ce(o * a1, 1), b.add(q1, Te(o * a1, 0.126, -19)), l), {
        ...Le,
        closeU: true,
        attr: (o, l)=>({
                ao: 0.61 - 0.53 * l
            })
    });
    st.tube(path(62, (o)=>ce(o * a1, 1)), 2.36, 8, Le);
    sew(st, (o)=>ce(o * a1, 0.91, 0.58), 91, 0.39, ve);
    function Ve(model, l) {
        const F = Z1.xf(l, q1);
        const P = Z1.xf(model, [
            0,
            -67,
            -15
        ]);
        const C = b.mul(b.sub(P, F), 1 / te);
        const q = pose(F);
        for(let At = 0; At < 3; At++){
            q[At + 4] = C[At];
        }
        return q;
    }
    for (const o of g){
        const l = (F, P, C = 0)=>{
            const q = Mt(-1.85, 1.73, P);
            return [
                -459 + o * (89 + F * 51 + 8 * cos(q)),
                -258 + (127 + C + 4 * sin(F * Math.PI)) * cos(q),
                -381 + (144 + C) * sin(q)
            ];
        };
        st.sphere([
            -459 + o * 119,
            -258,
            -381
        ], [
            74,
            121,
            138
        ], 32, 20, Q);
        st.surf(36, 42, (F, P)=>{
            const C = a1 * F;
            return l(0.5 + 0.705 * Math.sign(cos(C)) * abs(cos(C)) ** 0.43, P, -17 + 15.8 * Math.sign(sin(C)) * abs(sin(C)) ** 0.48);
        }, {
            ...gripMat,
            closeU: true,
            attr: (F, P)=>({
                    ao: 0.4 + 0.36 * sin(Math.PI * P)
                })
        });
        st.surf(12, 36, (F, P)=>l(F, P), {
            ...jt,
            attr: (F, P)=>({
                    ao: 0.52 + 0.48 * sin(F * Math.PI)
                })
        });
        for (const F of [
            0,
            1
        ]){
            st.tube(path(30, (P)=>l(F, P)), 3, 8, gripMat);
            sew(st, (P)=>l(0.06 + 0.88 * F, P, 1), 92, 0.62, piping);
        }
    }
    const he = 292;
    const oe = 266;
    function re(o, l) {
        const F = new Y1;
        const P = l ? -72 : -29;
        const C = o + (l ? 53 : 59);
        const q = (ct)=>(ct - P) / (C - P);
        const At = l ? [
            [
                -72,
                1
            ],
            [
                -67,
                26
            ],
            [
                -54,
                48
            ],
            [
                -38,
                62
            ],
            [
                -14,
                69
            ],
            [
                15,
                72
            ],
            [
                46,
                67
            ],
            [
                103,
                66
            ],
            [
                161,
                61
            ],
            [
                202,
                63
            ],
            [
                258,
                59
            ],
            [
                292,
                59
            ],
            [
                319,
                48
            ],
            [
                336,
                30
            ],
            [
                345,
                1
            ]
        ] : [
            [
                -29,
                17
            ],
            [
                -15,
                25
            ],
            [
                7,
                30
            ],
            [
                44,
                35
            ],
            [
                77,
                39
            ],
            [
                101,
                44
            ],
            [
                124,
                51
            ],
            [
                149,
                54
            ],
            [
                181,
                58
            ],
            [
                215,
                62
            ],
            [
                263,
                60
            ],
            [
                289,
                49
            ],
            [
                312,
                34
            ],
            [
                325,
                1
            ]
        ];
        const yt = l ? [
            [
                2.42,
                -27,
                13,
                8,
                3.7,
                5
            ],
            [
                2.17,
                7,
                -25,
                10,
                4.4,
                4
            ],
            [
                2.92,
                47,
                23,
                11,
                4.5,
                3
            ],
            [
                2.34,
                65,
                -14,
                9,
                3.4,
                6
            ],
            [
                2.74,
                124,
                -21,
                12,
                5.9,
                4
            ],
            [
                2.02,
                143,
                -34,
                10,
                5.6,
                5
            ],
            [
                2.65,
                167,
                24,
                11,
                7.2,
                4
            ],
            [
                1.87,
                190,
                22,
                9,
                5.8,
                6
            ],
            [
                2.48,
                213,
                -35,
                12,
                8.1,
                3
            ],
            [
                2.13,
                248,
                27,
                10,
                7.6,
                4
            ],
            [
                1.26,
                263,
                -14,
                8,
                4.7,
                6
            ],
            [
                4.63,
                126,
                21,
                14,
                3.8,
                2
            ]
        ] : [
            [
                1.67,
                135,
                15,
                8,
                4.3,
                4
            ],
            [
                0.75,
                151,
                -39,
                10,
                7.2,
                4
            ],
            [
                1.61,
                177,
                -28,
                9,
                5.9,
                4
            ],
            [
                0.35,
                185,
                27,
                11,
                5.5,
                5
            ],
            [
                1.04,
                213,
                36,
                13,
                8.6,
                4
            ],
            [
                1.96,
                223,
                -26,
                10,
                6.3,
                4
            ],
            [
                1.44,
                247,
                -19,
                10,
                6.8,
                3
            ],
            [
                3.66,
                202,
                -24,
                16,
                4.2,
                3
            ]
        ];
        const nt = [
            0.026,
            0.029,
            0.032
        ];
        const mt = [
            0.014,
            0.017,
            0.02
        ];
        const Wt = [
            0.033,
            0.036,
            0.038
        ];
        const Ut = (ct)=>{
            if (l) {
                return 1.24 + 0.24 * sin(0.018 * ct - 0.49);
            }
            return 1.83 - 0.34 * B(110, 261, ct);
        };
        const zt = (ct)=>-28 + 16 * cos(ct - 1.49) + 9 * sin(2 * ct + 0.34);
        const S1 = (ct)=>95 + 37 * sin(ct - 1.74) + 6 * cos(2 * ct);
        const E1 = (ct, I1)=>{
            const [w1, U1] = vt(At, Mt(P, C, I1));
            const L1 = l ? B(P, -39, w1) * B(C, 285, w1) : B(105, 131, w1) * B(C, 272, w1);
            let s1 = 0;
            if (L1 > 0) {
                for (const [ue, Fe, Ee, Ke, sn, ze] of yt){
                    const bn = ct - ue;
                    const on = cos(bn) - 1;
                    const ie = (w1 - Fe - Ee * sin(bn) + 12 * on) / Ke;
                    if (!(on < -0.99 || abs(ie) > 4)) {
                        s1 += sn * Math.exp(ze * on) * (Math.exp(-ie * ie) - 0.68 * Math.exp(-((ie - 1.16) ** 2)));
                    }
                }
            }
            const r1 = ct - Ut(w1);
            s1 += 2.13 * cos(3 * ct + 0.019 * w1) + 1.36 * sin(4 * ct - 0.016 * w1) - 1.67 * Math.exp(-r1 * r1 * 112);
            if (l) {
                s1 -= 1.41 * Math.exp(-(((w1 - zt(ct)) / 7) ** 2)) + 1.6 * Math.exp(-(((w1 - S1(ct)) / 6) ** 2));
            }
            const p1 = Math.exp(l ? -((w1 + 2) ** 2) / 5200 : -((w1 - 155) ** 2) / 3500);
            const $1 = l ? Math.exp(-((w1 - 28) ** 2) / 901 - (ct - 2.36) ** 2 / 0.46) : 0;
            const Re = U1 + L1 * s1 - 3.6 * $1;
            return [
                Re * cos(ct) * (1 + 0.048 * p1),
                Re * sin(ct) * (1 - (l ? 0.119 : 0.073) * p1),
                w1
            ];
        };
        const m1 = Ss(F, l ? 60 : 52, l ? 96 : 84, E1, {
            mat: 41,
            col: nt,
            uvf: (ct, I1, w1)=>[
                    (l ? 0.441 : 0.342) * ct,
                    w1[2] * 0.001
                ],
            attr: (ct, I1, w1)=>{
                const U1 = ct * a1;
                const L1 = w1[2];
                const s1 = l ? 0.72 + 0.27 * B(-40, 92, L1) : 0.41 + 0.57 * B(105, 144, L1);
                const r1 = l ? B(S1(U1) - 7, S1(U1) + 2, L1) * B(2.66, 2.08, U1) : B(Ut(L1) - 0.07, Ut(L1) + 0.07, U1);
                return {
                    ao: s1 * (1 - 0.19 * B(o - 49, o + 19, L1)),
                    col: b.lerp(nt, mt, r1 * 0.83)
                };
            }
        });
        let d1 = 96;
        if (l) {
            for(let ct = 0; ct < 5; ct++){
                d1 = zt(Ut(d1));
            }
        }
        m1.bind(73, (ct)=>{
            const I1 = Mt(d1, o + 11, ct);
            return [
                Ut(I1),
                q(I1),
                l ? 0.033 : 0.042,
                0
            ];
        }, Wt, 0.66);
        if (l) {
            m1.bind(78, (ct)=>[
                    ct * a1,
                    q(zt(ct * a1)),
                    0,
                    0.0054
                ], [
                0.063,
                0.067,
                0.068
            ], 0.83);
            m1.bind(73, (ct)=>[
                    ct * a1,
                    q(S1(ct * a1)),
                    0,
                    0.007
                ], Wt, 0.85);
            m1.bind(47, (ct)=>[
                    0.46 + 3.25 * ct,
                    q(58 + 24 * cos(3.18 * ct)),
                    0,
                    0.006
                ], mt, 0.61);
        } else {
            addRallyCuff(F, (ct, I1)=>E1(ct, q(I1)));
        }
        return F;
    }
    const ke = re(he, true);
    const fn = re(oe, false);
    function Oe(o, l, F, P) {
        l = Z1.mul(l, x1(o));
        const C = Z1.xf(l, [
            190 * o,
            -42,
            91
        ]);
        const [q, At, yt] = F.driver?.chest ?? m;
        const nt = Z1.xf(P, b.add(v1, [
            o * 191,
            5 - 14 * o * F.steer + 0.22 * At - 0.13 * o * q,
            -12 + 12 * o * F.steer + 0.18 * yt
        ]));
        const mt = b.sub(nt, C);
        const Wt = b.len(mt);
        const Ut = b.mul(mt, 1 / Wt);
        const zt = [
            0.452 * o - 0.136 * F.steer,
            -1,
            0.07
        ];
        const S1 = b.norm(b.mad(zt, Ut, -b.dot(zt, Ut)));
        const E1 = (Wt * Wt + oe * oe - he * he) / (2 * Wt);
        const m1 = b.mad(b.mad(C, Ut, E1), S1, sqrt(max(0, oe * oe - E1 * E1)));
        const d1 = b.norm(b.sub(m1, C));
        const ct = b.norm(b.cross(d1, [
            l[0],
            l[1],
            l[2]
        ]));
        return [
            pose(nt, i1.look(b.sub(m1, nt), [
                0,
                1,
                0
            ])),
            pose(C, i1.fromBasis(b.cross(ct, d1), ct, d1))
        ];
    }
    const { eyeCentre, seatHeight } = vo({
        helmet,
        colour,
        path,
        cap,
        ring,
        panel,
        bolt,
        pose,
        soot,
        rubber,
        carbon,
        graphite,
        ti,
        nickel
    });
    if (perfMode) {
        const hs0 = N1(28);
        const Ns0 = N1(29);
        const Wn0 = go
            .replace("uniform mat4 model, vp;", "uniform mat4 model, vp; uniform sampler2D light; flat out vec3 vSky,vLeftBank,vRightBank,vRoad,vOpening;")
            .replace("out float ao;", "out float ao; out vec3 transferData;")
            .replace("ao=m.y;", "ao=m.y; transferData=vec3(m.zw,c.a);")
            .replace("gl_Position=vp*pos;", "vSky=textureLod(light,vec2(.57,.848),5.24).rgb;vLeftBank=textureLod(light,vec2(.31,.738),4.31).rgb;vRightBank=textureLod(light,vec2(.89,.73),4.43).rgb;vRoad=textureLod(light,vec2(.672,.511),4.77).rgb;vOpening=textureLod(light,vec2(.64,.71),4.98).rgb;gl_Position=vp*pos;");
        const cabHead = N1(30).replace(
            "flat in int material;",
            "flat in int material; flat in vec3 vSky,vLeftBank,vRightBank,vRoad,vOpening;"
        );
        const cabBody = N1(31)
            .replace(
                "vec4 a=reliefAt(tile,p.yz,dx.yz,dy.yz);\nvec4 b=reliefAt(tile,p.zx,dx.zx,dy.zx);\nvec4 c=reliefAt(tile,p.xy,dx.xy,dy.xy);",
                "vec4 a=w.x>.025?reliefAt(tile,p.yz,dx.yz,dy.yz):vec4(0.,0.,1.,.5);\nvec4 b=w.y>.025?reliefAt(tile,p.zx,dx.zx,dy.zx):vec4(0.,0.,1.,.5);\nvec4 c=w.z>.025?reliefAt(tile,p.xy,dx.xy,dy.xy):vec4(0.,0.,1.,.5);"
            )
            .replace("vec3 sky=textureLod(light,vec2(.57,.848),5.24).rgb;", "vec3 sky=vSky;")
            .replace("vec3 leftBank=textureLod(light,vec2(.31,.738),4.31).rgb;", "vec3 leftBank=vLeftBank;")
            .replace("vec3 rightBank=textureLod(light,vec2(.89,.73),4.43).rgb;", "vec3 rightBank=vRightBank;")
            .replace("vec3 road=textureLod(light,vec2(.672,.511),4.77).rgb;", "vec3 road=vRoad;")
            .replace("vec3 opening=textureLod(light,vec2(.64,.71),4.98).rgb;", "vec3 opening=vOpening;");
        An = new Be("Stage cabin", To(Wn0), `${cabHead}${me}
${hs0}
${Ns0}${cabBody}${(seatHeight - 47) * 0.001}${N1(32)}${grasp}${N1(33)}${grasp}${N1(34)}`);
    }
    const en = Gs(helmet, 2);
    const X = [
        Infinity,
        Infinity,
        Infinity
    ];
    const It = X.map((o)=>-o);
    for(let o = helmet.i.length - en; o < helmet.i.length; o++){
        for(let l = 0; l < 3; l++){
            const F = helmet.p[3 * helmet.i[o] + l];
            X[l] = min(X[l], F);
            It[l] = max(It[l], F);
        }
    }
    const qt = Array.from({
        length: 8
    }, (o, l)=>X.map((F, P)=>{
            if (l & 1 << P) {
                return It[P];
            }
            return F;
        }));
    function c1(model, l) {
        let F = 1;
        let P = 1;
        let C = 0;
        let q = 0;
        for (const At of qt){
            const [yt, nt, mt] = Z1.xf(model, At);
            if (mt >= -50) {
                return [
                    0,
                    0,
                    1,
                    1
                ];
            }
            const Wt = 0.5 * (1 - l[8] - l[0] * yt / mt);
            const Ut = 0.5 * (1 - l[9] - l[5] * nt / mt);
            F = min(F, Wt);
            C = max(C, Wt);
            P = min(P, Ut);
            q = max(q, Ut);
        }
        return [
            F,
            P,
            C,
            q
        ];
    }
    const iris = g.flatMap((o)=>eyeCentre(o));
    const j1 = [
        0,
        2,
        -2,
        -5,
        -4,
        -10,
        -22,
        -29,
        -19,
        -1,
        12,
        16,
        16,
        9,
        -4,
        -13,
        -16,
        -19,
        -26,
        -27,
        -22,
        -13,
        -7,
        -8,
        -9,
        -13,
        -15,
        -16,
        -17,
        -16,
        -17,
        -20,
        -22,
        -25,
        -28,
        -25,
        -20,
        -20,
        -19,
        -19,
        -18,
        -19,
        -19,
        -16,
        -18,
        -15,
        -15,
        -14,
        -13,
        -14,
        -14,
        -16,
        -17,
        -15,
        -18,
        -19,
        -22,
        -25,
        -25,
        -24,
        -24,
        -23,
        -26,
        -23,
        -16,
        -15,
        -13,
        -18,
        -23,
        -35,
        -38,
        -30,
        -14,
        -9,
        -19,
        -34,
        -49,
        -53,
        -47,
        -54,
        -73,
        -76,
        -71,
        -68,
        -74,
        -79,
        -74,
        -65,
        -60,
        -62,
        -68,
        -75,
        -77,
        -76,
        -77,
        -79,
        -86,
        -88,
        -86,
        -78,
        -76,
        -87,
        -104,
        -119,
        -120,
        -111,
        -94,
        -86,
        -87,
        -97,
        -107,
        -110,
        -105,
        -105,
        -104,
        -103,
        -100,
        -93,
        -84,
        -72,
        -65,
        -63,
        -71,
        -82,
        -85,
        -78,
        -64,
        -55,
        -51,
        -54,
        -57,
        -58,
        -57,
        -57,
        -58,
        -65,
        -74,
        -83,
        -88,
        -87,
        -81,
        -74,
        -67,
        -62,
        -61,
        -61,
        -62,
        -69,
        -78,
        -79,
        -68,
        -56,
        -55,
        -69,
        -86,
        -89,
        -75,
        -50,
        -32,
        -23,
        -26,
        -41,
        -53,
        -55,
        -45,
        -41,
        -37,
        -34,
        -29,
        -30,
        -32,
        -36,
        -35,
        -33,
        -28,
        -21,
        -17,
        -12,
        -7,
        -8,
        -5,
        1,
        0,
        -3,
        3,
        6,
        2,
        6,
        15,
        18,
        13,
        13,
        20,
        13,
        -1,
        -4,
        3,
        8,
        7,
        8,
        10,
        17,
        22,
        23,
        27,
        34,
        29,
        16,
        2,
        -11,
        -19,
        -21,
        -16,
        -3,
        17,
        25,
        23,
        18,
        9,
        6,
        7,
        7,
        6,
        5,
        5,
        2,
        -3,
        -5,
        -4,
        -2,
        1,
        3,
        5,
        4,
        2,
        0,
        -5,
        -7,
        -7,
        1,
        -6,
        -25,
        -35,
        -20,
        -4,
        -4,
        -9,
        -15,
        -19,
        -19,
        -12,
        -4,
        -6,
        -9,
        -16,
        -16,
        -16,
        -19,
        -19,
        -18,
        -12,
        -5,
        -5,
        -9,
        -22,
        -32,
        -41,
        -41,
        -41,
        -40,
        -41,
        -42,
        -39,
        -36,
        -35,
        -37,
        -42,
        -49,
        -60,
        -68,
        -67,
        -55,
        -40,
        -40,
        -44,
        -50,
        -58,
        -67,
        -69,
        -64,
        -58,
        -57,
        -50,
        -39,
        -34,
        -38,
        -48,
        -58,
        -60,
        -51,
        -34,
        -30,
        -35,
        -41,
        -53,
        -57,
        -48,
        -36,
        -35,
        -39,
        -45,
        -45,
        -45,
        -45,
        -44,
        -47,
        -46,
        -41,
        -40,
        -46,
        -62,
        -75,
        -83,
        -80,
        -73,
        -67,
        -64,
        -66,
        -77,
        -92,
        -95,
        -89,
        -72,
        -62,
        -64,
        -69,
        -93,
        -97,
        -104,
        -95,
        -80,
        -74,
        -78,
        -87,
        -93,
        -99,
        -96,
        -93,
        -90,
        -90,
        -86,
        -85,
        -83,
        -87,
        -94,
        -94,
        -93,
        -88,
        -86,
        -89,
        -94,
        -87,
        -79,
        -81,
        -85,
        -82,
        -75,
        -69,
        -73,
        -81,
        -90,
        -93,
        -88,
        -74,
        -68,
        -77,
        -85,
        -82,
        -69,
        -67,
        -75,
        -84,
        -84,
        -64,
        -51,
        -48,
        -57,
        -76,
        -84,
        -77,
        -69,
        -59,
        -57,
        -56,
        -65,
        -64,
        -69,
        -67,
        -64,
        -65,
        -74,
        -77,
        -71,
        -65,
        -54,
        -42,
        -39,
        -40,
        -38,
        -36,
        -29,
        -24,
        -22,
        -24,
        -28,
        -29,
        -29,
        -26,
        -20,
        -16,
        -11,
        -7,
        0,
        7,
        8,
        7,
        3,
        -2,
        -2,
        2,
        5,
        1,
        -6,
        -10,
        -4,
        4,
        8,
        10,
        19,
        30,
        27,
        13,
        3,
        7,
        20,
        30,
        30,
        26,
        29,
        39,
        45,
        38,
        28,
        23,
        25,
        31,
        28,
        10,
        -14,
        -20,
        -3,
        10,
        9,
        -2,
        -5,
        2,
        6,
        5,
        1,
        -2,
        -6,
        -14,
        -26,
        -32,
        -29,
        -18,
        -6,
        -4,
        -7,
        -13,
        -21,
        -22,
        -21,
        -23,
        -32,
        -41,
        -46,
        -39,
        -27,
        -16,
        -13,
        -16,
        -21,
        -26,
        -27,
        -31,
        -33,
        -34,
        -29,
        -24,
        -21,
        -20,
        -17,
        -13,
        -13,
        -16,
        -16,
        -15,
        -14,
        -15,
        -18,
        -17,
        -19,
        -16,
        -14,
        -16,
        -28,
        -36,
        -33,
        -27,
        -22,
        -19,
        -21,
        -24,
        -29,
        -36,
        -38,
        -32,
        -25,
        -31,
        -42,
        -52,
        -49,
        -42,
        -35,
        -30,
        -28,
        -21,
        -20,
        -25,
        -43,
        -52,
        -54,
        -51,
        -45,
        -43,
        -41,
        -43,
        -41,
        -46,
        -48,
        -47,
        -46,
        -48,
        -49,
        -48,
        -48,
        -45,
        -38,
        -39,
        -43,
        -46,
        -44,
        -37,
        -32,
        -23,
        -26,
        -26,
        -26,
        -27,
        -26,
        -29,
        -38,
        -45,
        -46,
        -38,
        -30,
        -26,
        -27,
        -30,
        -35,
        -31,
        -24,
        -28,
        -36,
        -35,
        -37,
        -45,
        -50,
        -51,
        -43,
        -34,
        -30,
        -36,
        -50,
        -58,
        -58,
        -58,
        -57,
        -61
    ];
    const F1 = [
        0,
        -5,
        -8,
        -17,
        -19,
        -6,
        7,
        4,
        -11,
        -12,
        -2,
        5,
        12,
        14,
        9,
        4,
        -1,
        3,
        9,
        1,
        -6,
        -8,
        4,
        21,
        30,
        30,
        26,
        18,
        8,
        3,
        9,
        14,
        11,
        5,
        -1,
        -2,
        0,
        4,
        5,
        6,
        4,
        0,
        -2,
        -2,
        -3,
        -5,
        -7,
        -7,
        -7,
        -7,
        -8,
        -8,
        -8,
        -7,
        -6,
        -4,
        0,
        2,
        4,
        4,
        7,
        11,
        13,
        9,
        10,
        23,
        35,
        42,
        45,
        42,
        28,
        14,
        15,
        38,
        63,
        71,
        70,
        65,
        66,
        76,
        85,
        76,
        74,
        84,
        92,
        90,
        85,
        76,
        79,
        91,
        97,
        96,
        93,
        93,
        94,
        93,
        91,
        85,
        76,
        73,
        84,
        97,
        101,
        99,
        88,
        72,
        66,
        72,
        81,
        86,
        84,
        81,
        78,
        79,
        80,
        81,
        76,
        69,
        62,
        58,
        62,
        72,
        78,
        77,
        70,
        59,
        51,
        45,
        42,
        41,
        39,
        36,
        32,
        31,
        34,
        38,
        44,
        47,
        44,
        41,
        38,
        36,
        39,
        48,
        56,
        64,
        70,
        76,
        77,
        67,
        52,
        49,
        57,
        69,
        72,
        61,
        41,
        28,
        25,
        30,
        40,
        47,
        42,
        25,
        10,
        0,
        -6,
        -10,
        -7,
        -2,
        0,
        -2,
        -8,
        -14,
        -21,
        -25,
        -22,
        -21,
        -17,
        -11,
        -13,
        -15,
        -12,
        -12,
        -20,
        -17,
        -8,
        -9,
        -10,
        -3,
        2,
        -3,
        -7,
        3,
        11,
        0,
        -11,
        -7,
        -5,
        -7,
        -7,
        -9,
        -3,
        5,
        6,
        2,
        0,
        -6,
        -17,
        -21,
        -23,
        -26,
        -31,
        -39,
        -40,
        -32,
        -22,
        -16,
        -9,
        -6,
        -10,
        -16,
        -19,
        -21,
        -21,
        -15,
        -10,
        -8,
        -8,
        -6,
        -1,
        1,
        5,
        7,
        7,
        8,
        7,
        1,
        -1,
        9,
        18,
        18,
        7,
        -25,
        -26,
        -1,
        15,
        24,
        31,
        33,
        31,
        26,
        24,
        24,
        22,
        19,
        23,
        30,
        34,
        33,
        29,
        25,
        26,
        33,
        42,
        47,
        44,
        40,
        36,
        39,
        43,
        42,
        36,
        36,
        43,
        52,
        59,
        67,
        71,
        58,
        40,
        23,
        22,
        37,
        47,
        49,
        59,
        59,
        53,
        49,
        49,
        49,
        42,
        38,
        45,
        57,
        65,
        62,
        49,
        31,
        27,
        45,
        61,
        65,
        68,
        58,
        42,
        40,
        51,
        56,
        55,
        52,
        52,
        53,
        51,
        52,
        49,
        44,
        48,
        60,
        66,
        64,
        57,
        50,
        44,
        49,
        54,
        63,
        72,
        72,
        59,
        43,
        36,
        43,
        53,
        65,
        70,
        70,
        59,
        49,
        48,
        51,
        56,
        63,
        63,
        56,
        51,
        51,
        53,
        52,
        53,
        54,
        58,
        64,
        67,
        61,
        56,
        56,
        61,
        68,
        64,
        57,
        61,
        68,
        67,
        61,
        60,
        68,
        79,
        82,
        80,
        76,
        67,
        62,
        71,
        84,
        82,
        72,
        67,
        75,
        83,
        77,
        64,
        55,
        54,
        61,
        75,
        84,
        72,
        59,
        55,
        47,
        46,
        50,
        49,
        46,
        41,
        39,
        41,
        48,
        57,
        55,
        48,
        44,
        37,
        32,
        33,
        37,
        37,
        36,
        36,
        37,
        38,
        38,
        37,
        35,
        32,
        31,
        29,
        29,
        27,
        24,
        21,
        20,
        21,
        22,
        19,
        16,
        12,
        8,
        9,
        11,
        8,
        -3,
        -15,
        -21,
        -23,
        -25,
        -29,
        -25,
        -14,
        -10,
        -20,
        -33,
        -41,
        -38,
        -29,
        -22,
        -23,
        -24,
        -20,
        -13,
        -11,
        -12,
        -18,
        -25,
        -22,
        -13,
        -13,
        -25,
        -38,
        -35,
        -22,
        -13,
        -13,
        -14,
        -12,
        -8,
        -4,
        -3,
        -3,
        -2,
        -2,
        -5,
        -11,
        -12,
        -9,
        -4,
        1,
        5,
        6,
        2,
        -2,
        -2,
        1,
        3,
        0,
        -2,
        -2,
        1,
        5,
        10,
        12,
        11,
        8,
        6,
        4,
        4,
        0,
        -3,
        -1,
        2,
        1,
        0,
        2,
        4,
        3,
        2,
        4,
        7,
        10,
        9,
        11,
        10,
        10,
        16,
        22,
        19,
        13,
        12,
        15,
        22,
        33,
        39,
        43,
        47,
        42,
        35,
        31,
        36,
        40,
        33,
        22,
        19,
        25,
        32,
        37,
        31,
        29,
        34,
        35,
        33,
        34,
        31,
        31,
        33,
        33,
        31,
        29,
        29,
        26,
        23,
        22,
        28,
        28,
        24,
        25,
        23,
        24,
        30,
        34,
        29,
        22,
        20,
        17,
        21,
        26,
        26,
        27,
        29,
        28,
        34,
        40,
        35,
        23,
        14,
        14,
        28,
        36,
        40,
        39,
        28,
        23,
        32,
        35,
        26,
        36,
        43,
        39,
        37,
        20,
        14,
        25,
        38,
        43,
        38,
        29,
        27,
        28,
        39
    ];
    function R1(o) {
        const l = Hn(o.s);
        const [F, P, C] = o.driver?.head ?? m;
        const q = o.driver?.yaw ?? 0;
        const At = -0.056 * o.steer - F / 1150;
        const yt = -0.032 + (C + 0.74 * P) / 940;
        const nt = [
            -443 + 7 * o.steer + F,
            39 - 4 * abs(o.steer) + P,
            -379 + C
        ];
        const mt = o.manualLook ?? (o.manual ? 1 : 0);
        const Wt = Mt(1, mt, B(-34, 0, l) * B(633, 599, l));
        if (Wt >= 1) {
            return pose(nt, i1.mul(i1.Y(-q), i1.mul(i1.X(yt), i1.Z(At))));
        }
        const Ut = ($1, Re)=>{
            const ue = b1(Re, 0, 599);
            const Fe = Math.floor(ue);
            return Mt($1[Fe], $1[min(599, Fe + 1)], ue - Fe);
        };
        const zt = ($1)=>{
            let Re = 0;
            for(let ue = -8; ue <= 8; ue++){
                Re += (9 - abs(ue)) * Ut($1, l + ue);
            }
            return Re / 81;
        };
        const S1 = Ut(j1, l);
        const E1 = Ut(F1, l);
        const m1 = zt(j1);
        const d1 = zt(F1);
        const ct = b1(-0.00299 * m1 + 0.00153 * d1, -0.118, 0.36);
        const I1 = b1(-0.00084 * E1 - 0.049 * ct, -0.106, 0.066);
        const w1 = b1(-0.008 + 0.00011 * d1 + 0.0024 * max(0, d1 - 58) - 0.00048 * (E1 - d1), -0.067, 0.104);
        const U1 = i1.mul(i1.Y(-ct), i1.mul(i1.X(w1), i1.Z(I1)));
        const L1 = i1.rot(U1, [
            133.7,
            -5,
            16.3
        ]);
        const s1 = 379 - L1[2] - 0.029 * (E1 - d1);
        const r1 = U(116 + 0.95 * S1 + 0.18 * (S1 - m1), 439 + 0.88 * E1 + 0.19 * (E1 - d1), s1);
        const p1 = pose(b.sub(r1, L1), U1);
        if (Wt) {
            return pose(b.lerp(b.sub(r1, L1), nt, Wt), i1.mul(i1.Y(-Mt(ct, q, Wt)), i1.mul(i1.X(Mt(w1, yt, Wt)), i1.Z(Mt(I1, At, Wt)))));
        }
        return p1;
    }
    const G1 = [
        [
            0,
            -0.6,
            12.2
        ],
        [
            4,
            47.5,
            8
        ],
        [
            8,
            71,
            4
        ],
        [
            12,
            79,
            0
        ],
        [
            16,
            69.65,
            -4.35
        ],
        [
            19,
            51.7,
            -8.37
        ],
        [
            21,
            32.35,
            -10.8
        ],
        [
            24,
            -2.25,
            -11.8
        ],
        [
            27,
            -32.5,
            -8.3
        ],
        [
            32,
            -62,
            -4.45
        ],
        [
            37,
            -74,
            0
        ],
        [
            45,
            -44.5,
            8
        ],
        [
            48,
            -15,
            11.5
        ],
        [
            49.2,
            -0.6,
            12.2
        ]
    ];
    function B1(o) {
        const l = bs(o / 1.64) * 49.2;
        let F = 0;
        while(F < G1.length - 2 && l > G1[F + 1][0]){
            F++;
        }
        const [P, C, q] = G1[F];
        const [At, yt, nt] = G1[F + 1];
        const mt = (l - P) / (At - P);
        const Wt = 1 - mt;
        return (5.1 * (1 - B(0, 4, abs(o * 30))) + Mt(C, yt, mt * mt * (3 - 2 * mt)) + (At - P) * mt * Wt * (q * Wt - nt * mt)) * Math.PI / 180;
    }
    const P1 = (o)=>467 + 211 * o * o + 12 * o + 54 * o * o * (1 - o * o);
    const T1 = U(1133, 639, 1615);
    function ye(o) {
        const l = sin(o);
        const F = cos(o);
        const P = P1(l);
        const C = b.norm(U(1133 + P * l, 639 - P * F, 1));
        const q = b.dot(C, T1);
        const At = b.mul(C, q + sqrt(1040 ** 2 + q * q - b.dot(T1, T1)));
        const yt = b.sub(At, T1);
        const nt = b.norm(b.cross(yt, [
            0,
            0,
            1
        ]));
        const mt = b.norm(b.cross(nt, yt));
        const Wt = i1.fromBasis(nt, b.norm(yt), mt);
        return pose(T1, Wt);
    }
    const J1 = colour(40, 0.008, 0.011, 0.013);
    const de = colour(40, 0.023, 0.029, 0.033);
    gt.tube([
        [
            0,
            -39,
            12
        ],
        [
            0,
            28,
            12
        ],
        [
            -15,
            67,
            14
        ],
        [
            -15,
            81,
            14
        ]
    ], 13, 12, J1);
    wo(gt, [
        [
            -24,
            66,
            14
        ],
        [
            -5,
            65,
            14
        ],
        [
            -3,
            544,
            13
        ],
        [
            -16,
            550,
            13
        ]
    ], [
        0,
        0,
        -12
    ], de);
    gt.tube([
        [
            -3,
            68,
            14
        ],
        [
            -2,
            548,
            13
        ]
    ], 2.3, 7, de);
    gt.tube([
        [
            -15,
            421,
            9
        ],
        [
            -18,
            528,
            8
        ],
        [
            0,
            605,
            5
        ]
    ], 9, 8, J1);
    gt.tube(path(30, (o)=>[
            4 + 10 * sin(o * Math.PI),
            116 + o * 924,
            -3
        ]), 8, 10, J1);
    gt.tube(path(30, (o)=>[
            9 + 10 * sin(o * Math.PI),
            116 + o * 924,
            3
        ]), 3.4, 8, de);
    for (const o of [
        69,
        543
    ]){
        cap(gt, -15, o, 18, 9, 10, de);
    }
    function pe({ p, n, m, c, i, count }, l, F, P, C, q, At) {
        const S1 = cos(P);
        const E1 = sin(P);
        const m1 = new Float32Array(count);
        const d1 = new Float32Array(count);
        const ct = new Float32Array(count);
        const I1 = new Float32Array(q * At).fill(-100000);
        const w1 = new Float32Array(I1.length);
        for(let s1 = 0; s1 < count; s1++){
            const r1 = p[s1 * 3] - F[0];
            const p1 = p[s1 * 3 + 1] - F[1];
            const $1 = p[s1 * 3 + 2] - F[2];
            m1[s1] = q * 0.5 + r1 / C;
            d1[s1] = At * 0.5 + (S1 * p1 - E1 * $1) / C;
            ct[s1] = (E1 * p1 + S1 * $1) / C;
        }
        for(let s1 = 0; s1 < i.length; s1 += 3){
            const r1 = i[s1];
            const p1 = i[s1 + 1];
            const $1 = i[s1 + 2];
            const Re = m[r1 * 4];
            if (Re >= 33 && Re <= 36) {
                continue;
            }
            const ue = max(0, Math.ceil(min(m1[r1], m1[p1], m1[$1])));
            const Fe = min(q - 1, max(m1[r1], m1[p1], m1[$1]));
            const Ee = max(0, Math.ceil(min(d1[r1], d1[p1], d1[$1])));
            const Ke = min(At - 1, max(d1[r1], d1[p1], d1[$1]));
            if (ue > Fe || Ee > Ke) {
                continue;
            }
            const sn = m1[p1] - m1[r1];
            const ze = d1[p1] - d1[r1];
            const bn = m1[$1] - m1[r1];
            const on = d1[$1] - d1[r1];
            const ie = sn * on - ze * bn;
            if (abs(ie) < 1e-7) {
                continue;
            }
            const zn = 0.25 * c[4 * r1] + 0.66 * c[4 * r1 + 1] + 0.09 * c[4 * r1 + 2];
            for(let We = Ee; We <= Ke; We++){
                let Pn = ((ue - m1[r1]) * on - (We - d1[r1]) * bn) / ie;
                let Ge = ((We - d1[r1]) * sn - (ue - m1[r1]) * ze) / ie;
                for(let $e = ue; $e <= Fe; $e++, Pn += on / ie, Ge -= ze / ie){
                    if (Pn < 0 || Ge < 0 || Ge + Pn > 1) {
                        continue;
                    }
                    const Me = $e + We * q;
                    const Ne = ct[r1] + Pn * (ct[p1] - ct[r1]) + Ge * (ct[$1] - ct[r1]);
                    if (Ne > I1[Me]) {
                        I1[Me] = Ne;
                        w1[Me] = zn;
                    }
                }
            }
        }
        const U1 = 12;
        const L1 = path(U1, (s1)=>[
                cos(a1 * s1),
                sin(a1 * s1)
            ]);
        for(let s1 = 0; s1 < l; s1++){
            const r1 = 4 * s1;
            const p1 = m1[s1];
            const $1 = d1[s1];
            const Re = ct[s1];
            if (m[r1 + 2] || m[r1] >= 32 || p1 < 1 || $1 < 1 || p1 >= q - 1 || $1 >= At - 1) {
                continue;
            }
            const ue = n[s1 * 3];
            const Fe = S1 * n[s1 * 3 + 1] - E1 * n[s1 * 3 + 2];
            const Ee = E1 * n[s1 * 3 + 1] + S1 * n[s1 * 3 + 2];
            const Ke = Ee < 0 ? -1 : 1;
            let sn = 0;
            let ze = 0;
            let bn = 0;
            let on = 0;
            for(let ie = 0; ie < U1; ie++){
                const zn = L1[ie][0];
                const We = L1[ie][1];
                const Pn = Ke * (ue * zn + Fe * We);
                let Ge = 0;
                let $e = 0;
                for(let Me = 1.7; Me < 68; Me *= 1.71){
                    const Ne = round(p1 + zn * Me);
                    const Gn = round($1 + We * Me);
                    if (Ne < 0 || Gn < 0 || Ne >= q || Gn >= At) {
                        break;
                    }
                    const Nn = Ne + q * Gn;
                    const Un = I1[Nn] - Re - 0.82;
                    if (Un <= -Me || Un * C > 265) {
                        continue;
                    }
                    const es = Un * abs(Ee) + Pn * Me;
                    if (es <= 0) {
                        continue;
                    }
                    const ms = Un * Un + Me * Me;
                    const $n = es * es / (ms * (1 + ms * C * C / 11664));
                    if ($n > Ge) {
                        Ge = $n;
                        $e = w1[Nn];
                    }
                }
                bn += Ge;
                sn -= Ge * zn;
                ze -= Ge * We;
                on += Ge * $e;
            }
            m[r1 + 1] *= max(0.18, 1 - 1.28 * bn / U1);
            m[r1 + 2] = 0.5 + sn / U1;
            m[r1 + 3] = round(255 * (0.5 + ze / U1));
            c[r1 + 3] = 8 * min(1, on * 5 / U1);
        }
    }
    const length = V.i.length;
    V.add(bt, pose(U(645, 651, 1082), i1.mul(i1.Z(-0.064), i1.mul(i1.Y(0.162), i1.X(-0.15)))));
    pe(V, V.count, [
        135,
        -210,
        -1130
    ], 0.72, 2.4, 920, 400);
    pe(K, K_count, [
        0,
        0,
        0
    ], 0, 1, 448, 448);
    const le = js([
        V,
        K,
        st,
        helmet,
        ke,
        fn,
        gt,
        K1
    ]);
    if (!De) De = new Be("Cage light", null, `${N1(25)}${me}${N1(26)}`);
    const light = be(256, 144, "rgba16f", {
        mips: -1
    });
    const un = an([
        light
    ], null, "Cage light");
    const consoleFrame = pose(O, v);
    if (!hn) hn = Ro();
    let hideRelief;
    {
        const o = napProg || new Be("Stage nap", null, bo);
        const grain = await _s("hide");
        hideRelief = be(grain.w, grain.h, "rgba8", {
            mips: -1,
            wrap: "mirror",
            aniso: 8
        });
        const F = an([
            hideRelief
        ], null, "Stage nap");
        Ue({});
        En(o, F, {
            grain
        });
        Xe(null);
        _n(hideRelief);
        a.deleteFramebuffer(F.f);
        mn(grain);
    }
    const we = surfaceReliefProg || new Be("Stage surface relief", null, N1(27));
    const relief = be(1024, 512, "rgba8", {
        mips: -1,
        aniso: 8
    });
    const Cn = an([
        relief
    ], null, "Stage surface relief");
    Ue({});
    En(we, Cn, {
        stock,
        hideRelief
    });
    Xe(null);
    _n(relief);
    a.deleteFramebuffer(Cn.f);
    if (!An) {
        const hs = N1(28);
        const Ns = N1(29);
        const Wn = go.replace("out float ao;", "out float ao; out vec3 transferData;").replace("ao=m.y;", "ao=m.y; transferData=vec3(m.zw,c.a);");
        An = new Be("Stage cabin", To(Wn), `${N1(30)}${me}
${hs}
${Ns}${N1(31)}${(seatHeight - 47) * 0.001}${N1(32)}${grasp}${N1(33)}${grasp}${N1(34)}`);
    }
    const fe = 60;
    const On = fe * 4;
    const In = fe * 2;
    const ts = 56;
    const ds = 74;
    const ps = 2 * (ts + ds) * (On + 1);
    const f = new Int32Array(8064);
    const R = new Int32Array(ps);
    const d = new Float32Array((ps + 8192) * 8);
    const E = new Array(On + In);
    const L = [];
    const x = [];
    const dropPool = [];
    let born = -Infinity;
    let H = [];
    let rainSlot = 0;
    const makeRainVao = () => {
        const vao = a.createVertexArray();
        const buf = a.createBuffer();
        gn(vao);
        a.bindBuffer(a.ARRAY_BUFFER, buf);
        a.bufferData(a.ARRAY_BUFFER, d.byteLength, perfMode ? a.STREAM_DRAW : a.DYNAMIC_DRAW);
        for (let o = 0; o < 2; o++) {
            a.enableVertexAttribArray(o);
            a.vertexAttribPointer(o, 4, a.FLOAT, false, 32, o * 16);
            a.vertexAttribDivisor(o, 1);
        }
        gn(null);
        return [vao, buf];
    };
    const [ht0, Ft0] = makeRainVao();
    const [ht1, Ft1] = perfMode ? makeRainVao() : [ht0, Ft0];
    const htRing = [ht0, ht1];
    const FtRing = [Ft0, Ft1];
    let ht = ht0;
    let Ft = Ft0;
    const lt = (o)=>Math.floor(o * fe + 0.000001);
    function wt({ s, x, angle, speed, slip, lateral }) {
        return {
            s,
            x,
            angle,
            speed,
            slip,
            lateral
        };
    }
    function onAir(o, l) {
        const id = lt(o);
        const P = id % E.length;
        if (!(id <= born || E[P]?.id === id)) {
            E[P] = {
                id,
                data: wt(l)
            };
        }
    }
    const $ = (o)=>0.1625 * (Se.line(o + 2) - Se.line(o - 2));
    function xt(o, l) {
        const F = E[born % E.length];
        if (F?.id === born) {
            return F.data;
        }
        if (o.manual) {
            return wt(ge.player);
        }
        const P = ge.stage.dt;
        const C = max(0, born / fe + l);
        const q = ln.sample(C);
        const At = ln.sample(max(0, C - P));
        const yt = q.s;
        const nt = $(yt);
        const mt = Se.heading(yt) + nt - (Se.heading(At.s) + $(At.s));
        return {
            s: yt,
            x: Se.line(yt),
            angle: nt,
            speed: q.speed,
            slip: 0,
            lateral: mt * 0.5 * (q.speed + At.speed) / P
        };
    }
    function l1(o, l) {
        const F = o.size * o.size * o.size;
        const P = l.size * l.size * l.size;
        const C = F + P;
        const q = P / C;
        o.x = Mt(o.x, l.x, q);
        o.y = Mt(o.y, l.y, q);
        o.vx = Mt(o.vx, l.vx, q);
        o.vy = Mt(o.vy, l.vy, q);
        o.tx = Mt(o.tx, l.tx, q);
        o.ty = Mt(o.ty, l.ty, q);
        o.h = Mt(o.h, l.h, q);
        o.size = Math.cbrt(C);
        o.pin = Mt(o.pin, l.pin, q);
        o.life = min(On, max(o.life, l.life + l.born - o.born));
        o.free = o.free || l.free;
        o.spray = o.spray || l.spray;
        o.kick = 0.91;
    }
    function Et() {
        f.fill(-1);
        let o = 0;
        for (const l of H){
            if (l.size > 8.5) {
                H[o++] = l;
                continue;
            }
            const F = (l.x + 1224 >> 4) + 144 * (l.y + 160 >> 4);
            let P = null;
            t: for(let C = F - 144; C <= F + 144; C += 144){
                for(let q = C - 1; q <= C + 1; q++){
                    for(let At = f[q]; At >= 0; At = R[At]){
                        const yt = H[At];
                        if (yt.group !== l.group || yt.ridge !== l.ridge || yt.size > 8.5) {
                            continue;
                        }
                        const nt = l.x - yt.x;
                        const mt = l.y - yt.y;
                        const Wt = 0.94 * (yt.size + l.size);
                        if (nt * nt + mt * mt < Wt * Wt) {
                            P = yt;
                            break t;
                        }
                    }
                }
            }
            if (P) {
                l1(P, l);
            } else {
                R[o] = f[F];
                f[F] = o;
                H[o++] = l;
            }
        }
        H.length = o;
    }
    function Bt(o, l) {
        const F = H1((o - 64) / (l - 64));
        return 2 + (17 + 0.013 * (l - 467)) * F * (1 - F);
    }
    function kt(o, l, F, P, C, q, At, yt, nt, mt, Wt, Ut) {
        const zt = o * yt + l * nt;
        if (zt <= 61 || zt >= max(Ut, Wt) + C + 5 || mt * (o * nt - l * yt - Bt(zt, Ut)) >= 4 + C || mt * (F * At - P * q - Bt(zt, Wt)) < -4 - C) {
            return 0;
        }
        const S1 = sqrt(o * o + l * l);
        if (S1 < P1(o / S1) + C + 1) {
            return S1;
        }
        return 0;
    }
    function St(o, dx, dy, bow, C) {
        const q = o.spray && born - o.born < 10;
        const At = o.ridge ? B(23, 4, C) : 0;
        const yt = o.size * o.size * o.size;
        const nt = yt * min(0.31, C * (o.ridge ? 0.0018 + 0.0011 * At : q ? 0.0042 : 0.0026));
        o.size = Math.cbrt(yt - nt);
        if (nt < C * (o.ridge ? 0.067 : 0.059)) {
            return;
        }
        let life = (q ? 24 : 26) + 12 * o.roll;
        let Wt = min(3.25, 2.14 * sqrt(nt / C));
        if (o.ridge) {
            const Ut = B(0.067, 0.54, nt / C);
            const zt = 0.5 + 0.5 * sin(0.079 * o.h + 17 * o.roll + 0.43 * o.born);
            life = (4 + 7 * Ut + 6 * At) * (0.48 + 0.52 * zt);
            Wt *= 0.71 + 0.24 * zt;
        }
        life = min(o.born + o.life - born, life);
        if (!(life < 2)) {
            L.push({
                x: o.x,
                y: o.y,
                dx,
                dy,
                bow,
                born,
                life,
                roll: o.roll + 0.017 * (born % 127),
                width: Wt
            });
        }
    }
    function Kt(o, l, F, P, vx, vy) {
        const At = o.size * o.size * o.size;
        const yt = At * l;
        o.size = Math.cbrt(At - yt);
        o.cast = true;
        x.push({
            x: F,
            y: P,
            size: Math.cbrt(yt),
            life: o.life,
            group: o.group,
            pin: o.pin * 1.61,
            born: o.born,
            roll: -o.roll,
            vx,
            vy,
            tx: 0,
            ty: 0,
            kick: 0.72,
            free: false,
            cast: true,
            h: 0,
            ridge: 0,
            spray: o.spray
        });
    }
    const g1 = [
        [
            -0.872,
            0.35,
            -1.345
        ],
        [
            0.872,
            0.35,
            -1.345
        ]
    ];
    let $t;
    function k1(o, { s, x, angle, speed }) {
        const At = s - o.s;
        if (!(At > 0 && speed > 7)) {
            return null;
        }
        const [yt, nt, mt, Wt] = Se.poolSite;
        const Ut = Se.wrap(s) - yt;
        if (abs(Ut) > mt + 2 + At) {
            return null;
        }
        const zt = cos(angle);
        const S1 = sin(angle);
        const E1 = cos(o.angle);
        const m1 = sin(o.angle);
        let d1 = null;
        for (const [ct, , I1] of g1){
            const w1 = Ut - At - I1 * E1 - ct * m1;
            const U1 = o.x - nt - I1 * m1 + ct * E1;
            const L1 = Ut - I1 * zt - ct * S1;
            const s1 = x - nt - I1 * S1 + ct * zt;
            if (L1 <= w1) {
                continue;
            }
            let r1 = 0;
            for(let $1 = 0; $1 < 3; $1++){
                const Re = ($1 + 0.5) / 3;
                const ue = Mt(w1, L1, Re);
                const Fe = Mt(U1, s1, Re);
                for(let Ee = -1; Ee <= 1; Ee++){
                    const Ke = (ue - 0.098 * Ee * S1) / mt;
                    const sn = (Fe + 0.098 * Ee * zt) / Wt;
                    const ze = max(0, 1 - Ke * Ke - sn * sn);
                    r1 += ze * ze;
                }
            }
            const load = H1(r1 / 9 * (L1 - w1) * 2.23 * B(7, 26, speed));
            if (load > 0 && (!d1 || load > d1.load)) {
                d1 = {
                    load,
                    side: Math.sign(ct),
                    bias: b1((U1 + s1) * 0.5 / Wt, -1, 1)
                };
            }
        }
        return d1;
    }
    function D1(o) {
        const l = lt(o.t);
        const F = round((ls(o.s) - o.t) * 1000000) * 0.000001;
        for((l < born || l > born + On || o.snap && !o.manual && F === 0) && (H = [], L.length = 0, E.fill(undefined), born = Math.floor((l - On) / In) * In - 1, $t = xt(o, F)); born < l;){
            const ct = B1(born / fe);
            const I1 = B1(++born / fe);
            const w1 = sin(ct);
            const U1 = cos(ct);
            const L1 = sin(I1);
            const s1 = cos(I1);
            const r1 = I1 > ct ? 1 : -1;
            const p1 = Ze(Math.imul(born, 374761393) ^ 120219);
            const $1 = xt(o, F);
            const { speed, slip } = $1;
            const Fe = k1($t, $1);
            if (!o.snap) {
                ge.stage.splash(Fe);
            }
            $t = $1;
            const Ee = b1(speed / 34, 0, 1.46);
            const Ke = Ee * Ee;
            const sn = -b1($1.lateral, -58, 58) * cos(slip) * (13.1 / 9.81);
            const ze = 5.4 * speed * sin(slip) * Ee;
            const bn = min(1, 0.39 + 0.58 * Ee);
            const group = Math.floor(born / In);
            const ie = P1(L1);
            const zn = P1(w1);
            const We = (I1 - ct) * fe;
            const Pn = Fe ? round(ds * Fe.load) : 0;
            let Ge = 0;
            for (const rt of L){
                if (born - rt.born > rt.life) {
                    continue;
                }
                const dn = rt.x - rt.dx * 0.5;
                const ne = rt.y - rt.dy * 0.5;
                if (!(r1 * (dn * U1 - ne * w1) >= 0 && r1 * (dn * s1 - ne * L1) < 0 && dn * L1 + ne * s1 > 64 && dn * L1 + ne * s1 < ie)) {
                    L[Ge++] = rt;
                }
            }
            L.length = Ge;
            let $e;
            let Me;
            let size;
            let Gn = 0;
            const Nn = Ze(Math.imul(Math.floor(born / 11), 624997) ^ 38564);
            const Un = Nn() < 0.47 ? -1 : 1;
            const es = Un * (296 + 431 * Nn());
            const ms = 336 + 229 * Nn();
            const $n = Nn();
            const Po = 0.36 + 0.59 * Nn();
            for(let rt = 0; rt < ts + Pn; rt++){
                const spray = rt >= ts;
                if (!spray && p1() >= bn) {
                    continue;
                }
                const ne = !spray && rt >= 44;
                let vx = 0;
                let vy = 0;
                if (spray) {
                    const { side, bias, load } = Fe;
                    const wn = p1();
                    const xn = wn < 0.14;
                    const qe = wn >= 0.52;
                    const pn = p1() - 0.5;
                    const $s = Ee * (0.68 + 0.32 * sqrt(load));
                    $e = 242 + side * (163 + (xn ? 137 : 0)) + pn * 208 - 48 * bias;
                    Me = 133 + (qe ? 68 : 135) * p1() - 66 * pn * pn;
                    size = xn ? 1.35 + 2.72 * p1() : (qe ? 2.52 + 2.58 * p1() : 1.85 + 7.55 * p1() ** 1.82) * (0.74 + 0.26 * load);
                    vx = $s * (706 * pn + 273 * (p1() - 0.5) + bias * 122 + (xn ? side * 219 : 0));
                    vy = $s * (qe ? 121 + 392 * p1() : 337 + 820 * p1()) * (1 - 0.78 * pn * pn);
                } else if (ne) {
                    if (p1() < Po) {
                        const je = (p1() - 0.5) * (63 + 173 * $n);
                        $e = es + Un * je + ze * 0.29;
                        Me = ms + je * 0.46 + (p1() - 0.5) * (28 + 94 * $n);
                    } else {
                        $e = (p1() < 0.48 ? -1 : 1) * (176 + 610 * p1());
                        Me = 313 + 283 * sqrt(p1());
                    }
                    size = 1.39 + 2.96 * p1() ** 1.69;
                } else {
                    if (Gn > 0) {
                        $e += (size + 2) * (p1() - 0.5) * 6.9;
                        Me += (size + 2) * (p1() - 0.65) * 4.1;
                        size = max(1.08, size * (0.43 + 0.46 * p1()));
                        Gn--;
                    } else {
                        $e = p1() * 1990 - 1150;
                        Me = p1() * 715 - 75;
                        size = 1.35 + 3.62 * p1() ** 1.93;
                        if (size > 2.94 && p1() < 0.8) {
                            Gn = 1 + Math.floor(4 * p1());
                        }
                    }
                }
                const life = fe * (1.91 + 2.09 * p1());
                const roll = p1() - 0.5;
                const pin = 206 + p1() * 658 + (ne ? 171 * $n : 0);
                if (perfMode && dropPool.length) {
                    const dr = dropPool.pop();
                    dr.x = $e; dr.y = Me; dr.size = size; dr.life = life;
                    dr.group = group; dr.pin = pin; dr.born = born; dr.roll = roll;
                    dr.vx = vx; dr.vy = vy; dr.tx = 0; dr.ty = 0;
                    dr.kick = spray ? 1.42 : 1; dr.free = vy > 0; dr.cast = false;
                    dr.h = 0; dr.ridge = 0; dr.spray = spray;
                    H.push(dr);
                } else {
                    H.push({
                        x: $e,
                        y: Me,
                        size,
                        life,
                        group,
                        pin,
                        born,
                        roll,
                        vx,
                        vy,
                        tx: 0,
                        ty: 0,
                        kick: spray ? 1.42 : 1,
                        free: vy > 0,
                        cast: false,
                        h: 0,
                        ridge: 0,
                        spray
                    });
                }
            }
            let gs = 0;
            for (const rt of H){
                if (born - rt.born > rt.life) {
                    if (perfMode && dropPool.length < 4096) dropPool.push(rt);
                    continue;
                }
                rt.kick *= 0.69;
                const ne = rt.size;
                if (rt.ridge) {
                    const Ae = rt.h + (We * We * rt.h * 0.019 + Ke * 61 - s1 * 39) / fe;
                    if (r1 !== rt.ridge || Ae > ie || Ae < 64) {
                        const je = Ae > ie ? 112 + 131 * rt.roll : 11;
                        const rn = b1(We * rt.h * 0.18, -342, 342);
                        rt.vx = je * w1 + U1 * rn;
                        rt.vy = je * U1 - w1 * rn;
                        if (!rt.cast && ne > 4.2) {
                            Kt(rt, 0.12, rt.x - U1 * ne, rt.y + w1 * ne, rt.vx * 0.48, rt.vy * 0.54);
                        }
                        rt.ridge = 0;
                        rt.free = true;
                        rt.tx = rt.ty = 0;
                    } else {
                        const je = Bt(Ae, ie) + r1 * (4 + 0.54 * ne);
                        const rn = L1 * Ae + s1 * je;
                        const yn = s1 * Ae - L1 * je;
                        const wn = rn - rt.x;
                        const xn = yn - rt.y;
                        const qe = sqrt(wn * wn + xn * xn);
                        rt.x = rn;
                        rt.y = yn;
                        rt.h = Ae;
                        if (qe > 1.6 && ne > 3) {
                            St(rt, wn, xn, r1 * qe * qe / (8 * Ae), qe);
                        }
                        if (!rt.cast && qe > 10 && ne > 3.65 && rt.roll > 0.08 && sin(0.103 * Ae + 2.1 * rt.roll) > 0.54) {
                            const pn = r1 * (12 + 0.69 * ne);
                            Kt(rt, 0.035 + 0.047 * rt.roll, rn - s1 * pn, yn + L1 * pn, 0, 0);
                        }
                        H[gs++] = rt;
                        continue;
                    }
                }
                const jn = Ke * (rt.x * 0.214 + 48 * rt.roll) + ze + sn * ne;
                const Bn = Ke * (114 + 77 * rt.roll + rt.y * 0.075) - 13.1 * ne;
                const Ms = (jn * jn + Bn * Bn) * ne * ne;
                rt.free = Ms > rt.pin * rt.pin * (rt.free ? 0.34 : 1);
                if (rt.free || abs(rt.vx) + abs(rt.vy) > 0.05) {
                    const Ae = abs(rt.vy) > 250;
                    const je = rt.free || Ae ? 0.47 / (2.1 + ne) : min(0.46, 1.35 / ne);
                    const rn = rt.free ? min(1.84, 0.47 + ne * 0.24) * (1 - 0.48 * rt.pin / sqrt(Ms)) : 0;
                    const yn = 0.43 * sin(rt.x * 0.071 + rt.y * 0.061 + rt.roll * 19);
                    rt.vx += je * (rn * (jn + yn * Bn) - rt.vx);
                    rt.vy += je * (rn * (Bn - yn * jn) - rt.vy);
                    const wn = rt.vy / fe;
                    const xn = rt.vx / fe + (Ae ? yn * abs(wn) : 0);
                    rt.x += xn;
                    rt.y += wn;
                    rt.tx += xn;
                    rt.ty += wn;
                    const qe = rt.tx * rt.tx + rt.ty * rt.ty;
                    if (qe > (Ae ? 169 : (16 + 1.84 * ne) ** 2) || !rt.free && qe > 16) {
                        const pn = sqrt(qe);
                        St(rt, rt.tx, rt.ty, 0, pn);
                        if (!rt.cast && ne > 3.62 && rt.roll > 0.06 && qe > 380) {
                            Kt(rt, 0.036, rt.x - rt.tx, rt.y - rt.ty, 0, 0);
                        }
                        rt.tx = rt.ty = 0;
                    }
                }
                if (rt.x < -1195 || rt.x > 920 || rt.y < -129 || rt.y > 699) {
                    if (perfMode && dropPool.length < 4096) dropPool.push(rt);
                    continue;
                }
                if (abs(rt.x * s1 - rt.y * L1) > 150) {
                    H[gs++] = rt;
                    continue;
                }
                const qn = kt(rt.x, rt.y, rt.x - rt.vx / fe, rt.y - rt.vy / fe, ne, w1, U1, L1, s1, r1, zn, ie);
                if (qn) {
                    const Ae = Bt(qn, ie) + r1 * (4 + 0.54 * ne);
                    rt.x = qn * L1 + s1 * Ae;
                    rt.y = qn * s1 - L1 * Ae;
                    rt.h = qn;
                    rt.ridge = r1;
                    rt.tx = rt.ty = rt.vx = rt.vy = 0;
                }
                H[gs++] = rt;
            }
            H.length = gs;
            for (const rt of x){
                H.push(rt);
            }
            x.length = 0;
            if ((born & 1) === 0) {
                Et();
            }
        }
        let P = 0;
        const C = max(0, o.t * fe - born);
        const q = C > 0.000001 ? C / fe : 0;
        const At = B1(born / fe);
        const yt = q ? B1(o.t) : At;
        const nt = sin(At);
        const mt = cos(At);
        const Wt = sin(yt);
        const Ut = cos(yt);
        const zt = yt > At ? 1 : -1;
        const S1 = P1(nt);
        const E1 = P1(Wt);
        const m1 = q ? (yt - At) / q : 0;
        const d1 = b1($t.speed / 34, 0, 1.46) ** 2 * 61 - Ut * 39;
        for (const ct of H){
            const I1 = born - ct.born + q * fe;
            const w1 = (ct.spray ? 1 : B(0, 2, I1)) * B(ct.life, ct.life - 18, I1);
            let U1 = ct.x + ct.vx * q;
            let L1 = ct.y + ct.vy * q;
            let s1 = ct.h;
            let r1 = ct.ridge;
            if (q) {
                if (r1) {
                    if (r1 !== zt || s1 > E1) {
                        r1 = 0;
                    } else {
                        s1 = min(E1, s1 + q * (m1 * m1 * s1 * 0.019 + d1));
                    }
                } else if (abs(U1 * Ut - L1 * Wt) < 150) {
                    s1 = kt(U1, L1, ct.x, ct.y, ct.size, nt, mt, Wt, Ut, zt, S1, E1);
                    if (s1) {
                        r1 = zt;
                    }
                }
            }
            if (r1) {
                const p1 = Bt(s1, E1) + r1 * (4 + 0.54 * ct.size);
                U1 = Wt * s1 + Ut * p1;
                L1 = Ut * s1 - Wt * p1;
            }
            d[P++] = U1 + 1133;
            d[P++] = 639 - L1;
            d[P++] = ct.size;
            d[P++] = w1;
            d[P++] = r1 ? Wt : ct.tx + ct.vx / fe;
            d[P++] = r1 ? -Ut : -ct.ty - ct.vy / fe;
            d[P++] = ct.roll;
            d[P++] = r1 ? -r1 * 2 : ct.kick;
        }
        for (const ct of L){
            if (P >= d.length) {
                break;
            }
            const I1 = B(ct.life, 0, born - ct.born);
            d[P++] = ct.x + 1133;
            d[P++] = 639 - ct.y;
            d[P++] = ct.width;
            d[P++] = -I1;
            d[P++] = ct.dx;
            d[P++] = -ct.dy;
            d[P++] = ct.roll;
            d[P++] = ct.bow;
        }
        if (perfMode) {
            rainSlot ^= 1;
            ht = htRing[rainSlot];
            Ft = FtRing[rainSlot];
        }
        a.bindBuffer(a.ARRAY_BUFFER, Ft);
        if (P) {
            a.bufferSubData(a.ARRAY_BUFFER, 0, d, 0, P);
        }
        return P / 8;
    }
    if (!A1) A1 = new Be("Water caps", N1(35), N1(36));
    if (!W1) W1 = new Be("Rain on laminate", null, `${N1(37)}${me}
${Eo}${N1(38)}`);
    let C1;
    let ee;
    let se;
    let prevVisorBox = null;
    const canopyVec = [0, 0];
    const shakeVec = [0, 0];
    const extentVec = [0, 0];
    const heatVec = [0, 0];
    const elbowVec = [0, 0, 0];
    const pixelVec = [0, 0];
    const axisVec = [0, 0];
    function xe(o, l) {
        if (!(C1 && C1.w === o && C1.h === l)) {
            prevVisorBox = null;
            if (se) {
                a.deleteFramebuffer(se.f);
                mn(se.colors[0]);
            }
            for (const F of [
                C1,
                ee
            ]){
                if (F) {
                    a.deleteFramebuffer(F.f);
                    mn(F.colors[0]);
                    mn(F.depth);
                }
            }
            C1 = an([
                be(o, l, "rgba8")
            ], be(o, l, "d24", {
                filter: "nearest"
            }), "Stage cabin");
            se = an([
                be(o, l, "rgba8")
            ], C1.depth, "Stage visor");
            const ew = perfMode ? Math.max(1, Math.ceil(o * 0.75)) : o;
            const eh = perfMode ? Math.max(1, Math.ceil(l * 0.75)) : l;
            ee = an([
                be(ew, eh, "rg8")
            ], null, "Water on glass");
        }
    }
    function nn(o) {
        const l = Se;
        const F = l.line(o.s) + (o.x || 0);
        const P = Math.floor(o.s * 2) / 2;
        const C = (o.s - P) * 2;
        const q = Math.floor(F * 4) / 4;
        const At = (F - q) * 4;
        for (let gi = 0; gi < 2; gi++) {
            const yt = gi === 0 ? -1 : 1;
            let nt = 0;
            for (let mi = 0; mi < 3; mi++) {
                const Wt = q + yt * (1.25 * (mi + 1));
                const Wt2 = Wt + 0.25;
                for (let zt = -3; zt <= 3; zt++) {
                    const S1 = P + 1 + zt * 1.5;
                    const S2 = S1 + 0.5;
                    const u0 = Mt(l.openness(S1, Wt), l.openness(S1, Wt2), At);
                    const u1 = Mt(l.openness(S2, Wt), l.openness(S2, Wt2), At);
                    nt += (4 - abs(zt)) * Mt(u0, u1, C);
                }
            }
            canopyVec[gi] = nt / 48;
        }
        return canopyVec;
    }
    function He(o) {
        const l = o.yaw || 0;
        const F = cos(l);
        const P = sin(l);
        let C = 0;
        for(let q = -3; q <= 3; q++){
            const At = 10 + 1.45 * q;
            const yt = o.s + F * At;
            const nt = Se.line(yt) + (o.x || 0) + P * At;
            C += (4 - abs(q)) * (Se.openness(yt, nt - 1.25) + 2 * Se.openness(yt, nt) + Se.openness(yt, nt + 1.25));
        }
        return C / 64;
    }
    function Ie(o) {
        const l = o.yaw || 0;
        const F = cos(l);
        const P = sin(l);
        let C = 0;
        for(let q = -3; q <= 3; q++){
            const At = 19 + 4 * q;
            const yt = o.s - F * At;
            const nt = Se.line(yt) + (o.x || 0) - P * At;
            C += (4 - abs(q)) * (Se.openness(yt, nt - 1.75) + Se.openness(yt, nt + 1.75));
        }
        return C / 32;
    }
    function vn(o, world) {
        const { w, h, t, gear, rpm } = o;
        xe(w, h);
        const yt = min(1, w / h / (16 / 9));
        shakeVec[0] = o.shakeX || 0;
        shakeVec[1] = o.shakeY || 0;
        extentVec[0] = 1080 * w / h / yt;
        extentVec[1] = 1080 / yt;
        const Wt = Z1.proj(2 * Math.atan(Math.tan(0.52) / yt), w / h, 50, Xn, -2 * shakeVec[0] / extentVec[0], 2 * shakeVec[1] / extentVec[1]);
        const gripFrame = V1(o);
        const zt = B1(t);
        const S1 = D1(o);
        Ue({});
        En(De, un, {
            world
        });
        Xe(ee);
        _n(light);
        a.clearColor(0, 0, 0, 0);
        a.clear(a.COLOR_BUFFER_BIT);
        Ue({
            blend: "add"
        });
        A1.use().set({
            extent: extentVec,
            shake: shakeVec
        });
        gn(ht);
        a.drawArraysInstanced(a.TRIANGLE_STRIP, 0, 4, S1);
        Xe(C1);
        Ue({
            depth: true,
            write: true
        });
        a.clear(a.DEPTH_BUFFER_BIT | a.COLOR_BUFFER_BIT);
        heatVec[0] = +(t > 6);
        heatVec[1] = +(t > 12);
        An.use().set({
            vp: Wt,
            world,
            light,
            gripFrame,
            gear,
            rpm,
            ink,
            hideRelief,
            stock,
            relief,
            film: ee.colors[0],
            iris,
            canopy: nn(o),
            forwardSky: He(o),
            rearSky: Ie(o),
            heat: heatVec
        });
        function E1(assembly, model) {
            const { vao, count, start } = le.parts[assembly].mesh;
            gn(vao);
            An.set({
                model,
                assembly
            });
            if (assembly === 0) {
                a.drawElements(a.TRIANGLES, length, a.UNSIGNED_INT, start * 4);
                An.set({
                    model: Dt(shakeVec[0], shakeVec[1])
                });
                a.drawElements(a.TRIANGLES, count - length, a.UNSIGNED_INT, (start + length) * 4);
                return;
            }
            a.drawElements(a.TRIANGLES, assembly === 3 ? count - en : count, a.UNSIGNED_INT, start * 4);
        }
        const model = R1(o);
        ge.stage.listen(model);
        An.set({
            consoleFrame,
            helmetCentre: Z1.xf(model, [
                0,
                0,
                -8
            ])
        });
        E1(3, model);
        {
            const ct = z1(o);
            if (perfMode) {
                // Front-to-back draw order for maximum hardware Early-Z rejection on heavy cabin FS
                for (const I1 of g){
                    const [w1, U1] = Oe(I1, gripFrame, o, ct);
                    elbowVec[0] = -w1[8] - U1[8];
                    elbowVec[1] = -w1[9] - U1[9];
                    elbowVec[2] = -w1[10] - U1[10];
                    An.set({
                        elbowFold: elbowVec
                    });
                    E1(5, U1);
                    E1(4, w1);
                }
                E1(1, gripFrame);
                E1(7, Ve(model, ct));
                E1(2, ct);
                E1(0, Z1.ident());
                E1(6, ye(zt));
            } else {
                E1(2, ct);
                E1(7, Ve(model, ct));
                for (const I1 of g){
                    const [w1, U1] = Oe(I1, gripFrame, o, ct);
                    elbowVec[0] = -w1[8] - U1[8];
                    elbowVec[1] = -w1[9] - U1[9];
                    elbowVec[2] = -w1[10] - U1[10];
                    An.set({
                        elbowFold: elbowVec
                    });
                    E1(4, w1);
                    E1(5, U1);
                }
                E1(1, gripFrame);
                E1(0, Z1.ident());
                E1(6, ye(zt));
            }
        }
        const visorRect = c1(model, Wt);
        Xe(se);
        Ue({
            depth: true,
            write: false,
            cull: "back"
        });
        if (perfMode) {
            const pad = 4;
            const x0 = max(0, Math.floor(visorRect[0] * w) - pad);
            const y0 = max(0, Math.floor(visorRect[1] * h) - pad);
            const x1 = min(w, Math.ceil(visorRect[2] * w) + pad);
            const y1 = min(h, Math.ceil(visorRect[3] * h) + pad);
            const ux0 = prevVisorBox ? min(x0, prevVisorBox[0]) : 0;
            const uy0 = prevVisorBox ? min(y0, prevVisorBox[1]) : 0;
            const ux1 = prevVisorBox ? max(x1, prevVisorBox[2]) : w;
            const uy1 = prevVisorBox ? max(y1, prevVisorBox[3]) : h;
            prevVisorBox = [x0, y0, x1, y1];
            a.enable(a.SCISSOR_TEST);
            a.scissor(ux0, uy0, max(1, ux1 - ux0), max(1, uy1 - uy0));
            a.clear(a.COLOR_BUFFER_BIT);
            if (x1 > x0 && y1 > y0) {
                a.scissor(x0, y0, x1 - x0, y1 - y0);
                const mesh = le.parts[3].mesh;
                gn(mesh.vao);
                An.set({ model, assembly: 3 });
                a.drawElements(a.TRIANGLES, en, a.UNSIGNED_INT, (mesh.start + mesh.count - en) * 4);
            }
            a.disable(a.SCISSOR_TEST);
        } else {
            a.clear(a.COLOR_BUFFER_BIT);
            const mesh = le.parts[3].mesh;
            gn(mesh.vao);
            An.set({
                model,
                assembly: 3
            });
            a.drawElements(a.TRIANGLES, en, a.UNSIGNED_INT, (mesh.start + mesh.count - en) * 4);
        }
        Ue({});
        hn(world, C1.colors[0], un);
        pixelVec[0] = 1 / w;
        pixelVec[1] = 1 / h;
        axisVec[0] = sin(zt);
        axisVec[1] = cos(zt);
        En(W1, null, {
            inside: C1.colors[0],
            film: ee.colors[0],
            world,
            zCab: C1.depth,
            light,
            extent: extentVec,
            ...qs(w, h),
            plate: Math.floor(t * 30 + 0.000001),
            visor: se.colors[0],
            visorRect,
            shake: shakeVec,
            pixel: pixelVec,
            axis: axisVec,
            spread: abs(B1(t + 0.0038) - B1(t - 0.0038)) * 0.5
        }, w, h);
    }
    return {
        draw: vn,
        onAir
    };
}
