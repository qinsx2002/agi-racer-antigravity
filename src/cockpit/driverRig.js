/**
 * Procedural driver body, rally helmet/visor, race suit sleeves with
 * cloth-fold vertex shader deformation, tubular stitched seams, and gloved hands.
 */
import {
  TAU as a1,
  saturate as H1,
  lerp as Mt,
  smoothstep as B,
  vec3 as b,
  mat4 as Z1,
  quat as i1,
  catmullRomVec as Zn,
} from '../core/math.js';
import { MeshBuilder as Y1 } from '../core/geometry.js';
import { getShaderSource as N1 } from '../shaders/index.js';

function vo({ helmet, colour, path, cap, ring, panel, bolt, pose, soot, rubber, carbon, graphite, ti, nickel }) {
    const { sin, cos, abs, max, min, sqrt, exp, round } = Math;
    const w = [
        -1,
        1
    ];
    const G = colour(3, 0.013, 0.017, 0.02);
    const J = colour(0, 0.013, 0.014, 0.015, 0.74);
    const Q = colour(30, 0.017, 0.016, 0.017, 0.57);
    const dt = colour(0, 0.0016, 0.0011, 0.001, 0.16);
    const j = (O, z = 0)=>exp(-O * O - z * z);
    function Pt(O, z, W = 1) {
        let Z = 0;
        while(Z < O.length - 2 && O[Z + 1][0] < z){
            Z++;
        }
        const ft = O[Z];
        const _t = O[Z + 1];
        const Gt = O[max(Z - 1, 0)];
        const bt = O[min(Z + 2, O.length - 1)];
        const Dt = _t[0] - ft[0];
        const Lt = H1((z - ft[0]) / Dt);
        const Vt = 1 - Lt;
        return Mt(ft[W], _t[W], Lt * Lt * (1 + 2 * Vt)) + Dt * Lt * Vt * (Vt * (_t[W] - Gt[W]) / (_t[0] - Gt[0]) - Lt * (bt[W] - ft[W]) / (bt[0] - ft[0]));
    }
    const jt = [
        [
            -151,
            99,
            142,
            83
        ],
        [
            -129,
            106,
            153,
            105
        ],
        [
            -93,
            112,
            157,
            120
        ],
        [
            -79,
            115,
            158,
            130
        ],
        [
            -69,
            117,
            155,
            135
        ],
        [
            -57,
            118,
            148,
            137
        ],
        [
            -23,
            121,
            140,
            145
        ],
        [
            9,
            124,
            141,
            148
        ],
        [
            41,
            122,
            140,
            145
        ],
        [
            66,
            118,
            135,
            137
        ],
        [
            86,
            111,
            124,
            126
        ],
        [
            106,
            99,
            106,
            110
        ],
        [
            122,
            81,
            86,
            90
        ],
        [
            136,
            58,
            61,
            63
        ],
        [
            143,
            34,
            36,
            37
        ],
        [
            146,
            0,
            0,
            0
        ]
    ];
    function Y(O, z, W = 0) {
        const Z = cos(O);
        const ft = sin(O);
        const _t = Pt(jt, z) + W;
        const Gt = Pt(jt, z, Z > 0 ? 2 : 3) + W - 17 * B(-29, -60, z) * B(0.13, 0.77, Z);
        const bt = (0.31 + 0.094 * B(-78, -130, z)) * B(-17, -68, z) * B(0.2, 0.96, abs(ft)) * B(0, 0.33, Z);
        return [
            _t * ft * (1 + bt * Z * Z),
            z,
            -Gt * Z * (1 + bt * ft * ft)
        ];
    }
    const at = (O)=>-142 + 33 * B(0.55, -0.45, cos(O)) + 21 * B(-0.42, -0.98, cos(O));
    const V = (O)=>-62 + 10 * (1 - cos(O)) + 6 * B(0.67, 1.23, abs(O));
    const K = (O)=>55 - 27 * B(0.44, 1.24, abs(O));
    const st = (O)=>1.39 - 0.18 * (2 * O - 1) ** 4 - 0.042 * (1 - O);
    const Ot = (O, z, W = 0)=>{
        const Z = O * st(z);
        return Y(Z, Mt(V(Z), K(Z), z), W);
    };
    for (const O of w){
        const z = (W, Z)=>O * Mt(st(Z), Math.PI, W);
        for (const W of [
            true,
            false
        ]){
            const Z = (ft, _t)=>{
                if (W) {
                    return O * ft * st(_t);
                }
                return z(ft, _t);
            };
            helmet.surf(40, 17, (ft, _t)=>{
                const Gt = Z(ft, 0);
                return Y(Gt, Mt(at(Gt), V(Gt), _t));
            }, {
                ...G,
                flip: O > 0
            });
            helmet.surf(40, 28, (ft, _t)=>{
                const Gt = Z(ft, 1);
                return Y(Gt, Mt(K(Gt), 146, sin(_t * Math.PI * 0.5)));
            }, {
                ...G,
                flip: O > 0
            });
        }
        helmet.surf(40, 24, (W, Z)=>{
            const ft = z(W, Z);
            return Y(ft, Mt(V(ft), K(ft), Z));
        }, {
            ...G,
            flip: O > 0
        });
    }
    function gt(O, z) {
        helmet.surf(z, 4, (W, Z)=>O(W, -Z * 16), {
            ...Q,
            attr: (W, Z)=>({
                    ao: 0.68 - 0.55 * Z
                })
        });
        helmet.tube(path(z, (W)=>O(W, -14)), 3.4, 8, Q);
        helmet.tube(path(z, (W)=>O(W, -0.75)), 3, 10, J);
        helmet.tube(path(z, (W)=>O(W, 1.85)), 0.83, 6, graphite);
    }
    for (const O of w){
        gt((z, W)=>Ot(O, z, W), 24);
    }
    for (const O of [
        0,
        1
    ]){
        gt((z, W)=>{
            const Z = (2 * z - 1) * st(O);
            return Y(Z, O ? K(Z) : V(Z), W);
        }, 80);
    }
    for (const O of [
        0,
        3.5,
        6.3
    ]){
        helmet.tube(path(144, (z)=>Y(z * a1, at(z * a1) + O, 0.58)), O === 6.3 ? 1.1 : 2.6, 8, {
            ...O === 6.3 ? graphite : J,
            closed: true
        });
    }
    helmet.surf(96, 6, (O, z)=>{
        const W = a1 * O;
        return Y(W, at(W) - 1.3 * sin(z * Math.PI) + 23 * z * z, -45 * z);
    }, {
        ...Q,
        closeU: true
    });
    const vt = [
        [
            0.98,
            -117,
            -117,
            -117
        ],
        [
            1.15,
            -108,
            -110,
            -116
        ],
        [
            1.28,
            -86,
            -101,
            -112
        ],
        [
            1.43,
            -65,
            -91,
            -108
        ],
        [
            1.65,
            -36,
            -81,
            -101
        ],
        [
            1.91,
            -12,
            -76,
            -95
        ],
        [
            2.16,
            -18,
            -64,
            -85
        ],
        [
            2.52,
            -40,
            -63,
            -77
        ],
        [
            2.87,
            -70,
            -70,
            -70
        ]
    ];
    const Nt = colour(3, 0.254, 0.008, 0.013);
    const et = colour(3, 0.44, 0.45, 0.42);
    const ut = path(80, (O)=>{
        const a_1 = Mt(0.983, 2.867, O);
        const W = Pt(vt, a_1);
        const Z = Pt(vt, a_1, 3);
        const ft = max(Z + 0.02, Pt(vt, a_1, 2));
        const _t = Mt(Z, ft, 0.46);
        const Gt = (ft - Z) * (1 - (1 - H1((a_1 - 1.33) / 0.66)) ** 1.8) * 0.33;
        const bt = max(0.009, B(0.98, 1.15, a_1) * B(2.87, 2.65, a_1));
        const Dt = min(Z - 1.6, at(a_1) + 9);
        const Lt = max(ft + 1.7 * bt, W);
        const Vt = [
            Mt(Z, Dt, bt),
            Z - 1.5 * bt,
            Z,
            _t - Gt,
            _t + Gt,
            ft,
            ft + 1.6 * bt,
            Lt,
            Lt + 1.35 * bt
        ];
        return {
            a: a_1,
            y: Vt
        };
    });
    const Tt = [
        Nt,
        G,
        et,
        Nt,
        et,
        G,
        Nt,
        et
    ];
    for (const O of w){
        Tt.forEach((W, Z)=>{
            const ft = Z === 3 ? 15 : 0;
            const _t = 80 - ft;
            helmet.surf(_t, [
                3,
                1,
                3,
                4,
                3,
                1,
                10,
                1
            ][Z], (Gt, bt)=>{
                const { a, y } = ut[ft + round(Gt * _t)];
                return Y(O * a, Mt(y[Z], y[Z + 1], bt), 0.59);
            }, {
                ...W,
                flip: O > 0
            });
        });
        const z = new Y1;
        panel(z, 0, 0, 1.5, 34, 17, 5, 9, graphite);
        bolt(z, 6 * O, 0, 1, 5.6);
        helmet.add(z, pose(Y(O * 1.72, -55, 2), i1.mul(i1.Y(O * 1.43), i1.Z(0.29 * O))));
    }
    for (const O of [
        -1.158,
        -1.003,
        -0.445,
        -0.19,
        0,
        0.19,
        0.445,
        1.003,
        1.158
    ]){
        const z = O === 0 ? 21 : abs(O) > 0.6 ? 7 : 12;
        const W = abs(O) > 0.6 ? 14 : 8.1;
        const Z = new Y1;
        for (const [Dt, Lt, Vt] of [
            [
                1,
                0,
                carbon
            ],
            [
                0.91,
                0.8,
                graphite
            ],
            [
                0.81,
                1,
                dt
            ]
        ]){
            panel(Z, 0, 0, Lt, z * Dt, W * Dt, min(2.7, z * Dt * 0.42), 2.3, Vt);
        }
        for(let Dt = -1; Dt <= 1; Dt++){
            Z.tube([
                [
                    -z * 0.32,
                    Dt * W * 0.175,
                    1.07
                ],
                [
                    z * 0.32,
                    Dt * W * 0.175,
                    1.07
                ]
            ], 0.22, 4, rubber);
        }
        const ft = V(O) - (abs(O) > 0.6 ? 26.4 : 19.1);
        const _t = b.sub(Y(O, ft + 3), Y(O, ft - 3));
        const Gt = b.sub(Y(O + 0.012, ft), Y(O - 0.012, ft));
        const bt = i1.look(b.cross(_t, Gt));
        helmet.add(Z, pose(Y(O, ft, 1.08), i1.mul(bt, i1.Z(-0.16 * sin(O)))));
    }
    const tt = -5;
    const pt = 16;
    const Ct = 146;
    const e1 = V(0) - 1;
    const u1 = Math.hypot(e1 - tt, Ct + pt);
    const Jt = 0.5 * (Math.asin((K(0) - tt) / u1) - Math.asin((e1 - tt) / u1));
    const o1 = cos(Jt);
    const Zt = sin(Jt);
    function n1(O, z, W = 0) {
        const Z = 2 * z - 1;
        const ft = O * (1.818 - 0.093 * Z * Z);
        const _t = B(0.265, 0.948, abs(O));
        const Gt = sin(Math.PI * z);
        const bt = Mt(e1, -15, _t);
        const Dt = Mt(K(0) + 2, 15, _t);
        const Lt = (127.4 + 2.2 * Gt + W) * sin(ft);
        const Vt = Mt(bt, Dt, z) - tt;
        const y1 = -(Ct - z + 8.6 * Gt + W) * cos(ft) - pt;
        return [
            Lt,
            tt + o1 * Vt - Zt * y1,
            pt + Zt * Vt + o1 * y1
        ];
    }
    helmet.surf(108, 22, (O, z)=>n1(2 * O - 1, z), {
        ...colour(2, 0.009, 0.012, 0.015),
        flip: true
    });
    for (const O of [
        0,
        1
    ]){
        const z = (W, Z)=>n1(2 * W - 1, O, Z);
        helmet.surf(108, 2, (W, Z)=>z(W, -1.84 * Z), graphite);
        helmet.tube(path(108, (W)=>z(W, -0.99)), 0.85, 7, J);
        helmet.tube(path(108, (W)=>z(W, 0.1)), 0.36, 6, nickel);
    }
    for (const O of w){
        let W = function(Z, ft) {
            const _t = 111 + 27 * ft + 3 * sin(Math.PI * Z);
            const Gt = O * (0.435 + 0.34 * Z + 0.07 * ft);
            return Y(Gt, _t, 1 + 6.5 * sin(Z * Math.PI) * (1 - ft));
        };
        helmet.tube(path(18, (Z)=>n1(O, Z, -0.6)), 0.87, 8, J);
        const z = new Y1;
        cap(z, 0, 0, 0, 19.5, 14, rubber, 32);
        cap(z, 0, 0, 1.5, 15.7, 6, graphite, 32);
        ring(z, 0, 0, [
            [
                14.5,
                1.3
            ],
            [
                13.7,
                2.7
            ],
            [
                11.3,
                3.1
            ],
            [
                10.9,
                2
            ]
        ], nickel);
        cap(z, 0, 0, 2.5, 11.7, 2, soot);
        cap(z, 0, 0, 3.7, 9.6, 2, ti);
        panel(z, 0, 0, 3.94, 12.7, 1.84, 0.88, 1, soot);
        helmet.add(z, Z1.trs([
            O * 130,
            tt,
            pt
        ], i1.mul(i1.Y(O * 1.49), i1.Z(-0.28 * O)), [
            0.69,
            0.69,
            1
        ]));
        helmet.surf(16, 11, W, carbon);
        helmet.surf(16, 2, (Z, ft)=>b.lerp(W(Z, 0), Y(O * (0.435 + 0.34 * Z), 111, -1), ft), soot);
        helmet.tube(path(16, (Z)=>W(Z, 0)), 0.89, 7, graphite);
    }
    const helmet_count = helmet.count;
    const seatHeight = 12;
    const h1 = [
        [
            -71,
            0
        ],
        [
            -66,
            1
        ],
        [
            -62,
            6
        ],
        [
            -60,
            10
        ],
        [
            -58,
            15
        ],
        [
            -55,
            17.4
        ],
        [
            -52,
            19
        ],
        [
            -49,
            18.83
        ],
        [
            -46,
            17.6
        ],
        [
            -42,
            15.5
        ],
        [
            -34,
            10.3
        ],
        [
            -26,
            5.9
        ],
        [
            -19,
            4.2
        ],
        [
            -13,
            5.1
        ],
        [
            -4,
            3.1
        ],
        [
            8,
            0.2
        ]
    ];
    const Qt = (O)=>-21.6 + O * 0.41;
    const eyeCentre = (O)=>[
            O * 30.86,
            Qt(O) + 0.36 + seatHeight
        ];
    const ot = (O, z)=>j((abs(O - 0.47) - 10.2 - 0.57 * (z + 58.7)) / 4.91, (z + 58.7) / 2.51);
    function it(O, z) {
        const W = abs(O);
        const Z = O >= 0 ? 1 : -1;
        const ft = z - Qt(Z);
        const _t = W - 31.1;
        const Gt = O - 0.62 * j((z + 50) / 23);
        const bt = j((_t + 13) / 19, (ft + 17) / 19);
        const Dt = j(_t / 17, ft / 9.8);
        const Lt = j((_t + 9.4) / 6.7, (ft + 6) / 3.9);
        const Vt = j(_t / 22, (ft - 10.2 - 0.086 * _t) / 5.6);
        const y1 = j((abs(Gt) - 14.4) / 6.8, (z + 54.2) / 5.35);
        const _1 = Pt(h1, z) * j(Gt / (18.8 - 6.42 * j((z + 51) / 8.4)));
        const x1 = j((abs(Gt) - 20 + 0.36 * (z + 55)) / 3.45, (z + 57) / 6);
        return 105 - 0.00735 * O * O - 0.000001 * O ** 4 - 0.0016 * (z + 23) ** 2 + (5.1 + Z * 0.25) * bt - 4.8 * Dt + 1.76 * Lt + 9.1 * Vt + _1 + 9.75 * y1 - 7.54 * ot(O, z) - 0.54 * x1 - 0.89 * j((W - 5) / 1.47, (ft - 16) / 7.3) - 0.42 * j(_t / 17, (ft + 7.3 + 0.12 * _t) / 1.22);
    }
    function Xt(O, z) {
        const W = abs(O);
        const Z = O > 0 ? 1 : -1;
        const ft = z - Qt(Z);
        const _t = W - 31;
        const Gt = j(_t / 18, (ft + 1) / 9);
        const bt = j(_t / 15, (ft + 8 + 0.15 * _t) / 2.7);
        const Dt = j((W - 45) / 14, (ft + 15) / 8) + 0.78 * j(O / 19, (z + 51) / 10);
        const Lt = ot(O, z);
        const Vt = j(_t / 20, (ft - 4.1) / 6.7);
        const y1 = j((O - 37) / 0.64, (z + 43) / 0.73) + j((O + 49) / 0.91, (z + 39) / 0.89);
        const _1 = 1 - 0.13 * Gt - 0.12 * bt - 0.39 * y1 - 0.13 * j((W - 17.6) / 3.87, (z + 52.8) / 5.1);
        const x1 = [
            0.408 * _1 + 0.023 * Dt,
            0.244 * _1 - 0.025 * Dt,
            0.198 * _1 - 0.019 * Dt
        ];
        const O1 = 0.43 + 0.57 * B(59, 40, W);
        const v1 = 0.28 + 0.72 * B(-65, -48, z);
        const z1 = 0.41 + 0.59 * B(4, -35, z);
        const V1 = 0.65 * v1 * z1 * O1 * (1 - 0.29 * Gt - 0.26 * Vt) * (1 - 0.99 * B(0.025, 0.71, Lt));
        return {
            col: x1,
            ao: V1
        };
    }
    const Yt = (O)=>58 * max(0, 1 - abs((O + 29) / 35) ** 3.5) ** 0.32 * (1 - 0.154 * B(-39, -64, O));
    helmet.surf(112, 78, (O, z)=>{
        const W = Mt(-64, 6, z);
        const Z = (2 * O - 1) * Yt(W);
        return [
            Z,
            W,
            -it(Z, W)
        ];
    }, {
        mat: 37,
        flip: true,
        attr: (O, z, W)=>Xt(W[0], W[1])
    });
    helmet.sphere([
        0,
        -30,
        3
    ], [
        93,
        105,
        78
    ], 32, 20, {
        ...Q,
        ao: 0.16
    });
    for (const O of w){
        let z = function(W, Z) {
            const ft = Mt(-64, 6, Z);
            const _t = O * Yt(ft);
            const Gt = it(_t, ft);
            const bt = O * sqrt(max(0, 1 - ((ft + 29) / 35) ** 2));
            return [
                _t + bt * W * 22,
                ft + W * 0.54 * (ft + 29),
                -Gt - 1.1 - 3.4 * sin(W * Math.PI) + W * (Gt - 54)
            ];
        };
        helmet.surf(8, 78, z, Q);
        helmet.tube(path(78, (W)=>z(0, W)), 1.41, 7, Q);
        helmet.tube(path(78, (W)=>z(0.138, W)), 0.54, 6, colour(30, 0.046, 0.042, 0.044, 0.39));
        helmet.surf(11, 32, (W, Z)=>{
            const ft = z(1, Z);
            const _t = Ot(O, Z, -14);
            return b.lerp(ft, [
                _t[0],
                _t[1] - seatHeight,
                _t[2] + 4
            ], W).map((Gt, bt)=>{
                if (bt === 2) {
                    return Gt - 7 * sin(W * Math.PI);
                }
                return Gt;
            });
        }, {
            ...Q,
            attr: (W, Z)=>({
                    ao: 0.16 + 0.34 * sin(W * Math.PI) * sin(Z * Math.PI)
                })
        });
        for (const W of [
            0,
            1
        ]){
            helmet.surf(32, 8, (Z, ft)=>{
                const _t = O * Z * st(W);
                const Gt = Y(_t, W ? K(_t) : V(_t), -14);
                Gt[1] -= seatHeight;
                return b.lerp([
                    O * Z * 81,
                    W ? 19 : -85,
                    -101 + 57 * Z * Z
                ], Gt, ft);
            }, Q);
        }
    }
    for (const O of w){
        let _t = (bt, Dt)=>{
            const Lt = 2 * bt - 1;
            const Vt = max(0.002, 1 - Lt * Lt);
            return z + 0.82 * Lt + (Dt ? (3.22 + O * 0.21) * (1 - 0.19 * Lt) : -2.59 * (1 + 0.09 * Lt)) * Vt ** 0.83;
        };
        let Gt = (bt, Dt)=>{
            const Lt = 2 * bt - 1;
            const Vt = O * (31.1 + W * Lt);
            const y1 = max(0, 1 - Lt * Lt) ** 0.79;
            const _1 = it(Vt, z) + 0.34 + y1 * (4.04 - 0.032 * (Dt - z) ** 2 + 1.06 * j((Vt - Z) / 5.7, (Dt - z) / 5.2));
            return [
                Vt,
                Dt,
                -max(_1, it(Vt, Dt) + 0.28)
            ];
        };
        const z = Qt(O);
        const W = 13.38 + O * 0.19;
        const [Z, ft] = eyeCentre(O);
        helmet.surf(54, 19, (bt, Dt)=>Gt(bt, Mt(_t(bt, false), _t(bt, true), Dt)), {
            mat: 38,
            flip: O > 0,
            attr: (bt, Dt, [Lt, Vt])=>{
                const y1 = Lt - Z;
                const _1 = Vt + seatHeight - ft;
                const x1 = sqrt(y1 * y1 + _1 * _1);
                const O1 = 0.5 + 0.28 * cos(34 * Math.atan2(y1, _1)) + 0.16 * sin(4 * x1);
                const v1 = [
                    0.323,
                    0.277,
                    0.261
                ];
                const V1 = [
                    0.151,
                    0.089,
                    0.055
                ].map((q1, te)=>Mt(0.004, Mt(q1 * (0.56 + O1) * (1 - 0.66 * B(4.56, 5.58, x1)), v1[te], B(5.56, 6.04, x1)), B(2.03, 2.45, x1)));
                const K1 = 0.32 + 0.68 * sin(Math.PI * bt);
                return {
                    col: V1,
                    ao: (0.28 - 0.138 * B(0.3, 1, Dt)) * K1
                };
            }
        });
        for (const bt of [
            false,
            true
        ]){
            let Dt = function(Lt, Vt) {
                const y1 = 2 * Lt - 1;
                const _1 = max(0, 1 - y1 * y1) ** 0.67;
                const [x1, O1, v1] = Gt(Lt, _t(Lt, bt));
                const z1 = O1 + (bt ? 1 : -1) * (0.47 + _1 * (bt ? 5.92 : 8.72)) * Vt;
                const V1 = bt ? Mt(-v1 + 0.23, it(x1, z1) - 0.07, B(0.1, 1, Vt)) : it(x1, z1) + (-v1 + 0.23 - it(x1, O1)) * (1 - Vt) ** 2;
                return [
                    x1,
                    z1,
                    -V1 - _1 * ((bt ? 0.71 : 0.18) * sin(Vt * Math.PI) - 0.26 * j((Vt - 0.72) / 0.15))
                ];
            };
            helmet.surf(34, 9, Dt, {
                mat: 37,
                flip: O > 0 === bt,
                attr: (Lt, Vt, y1)=>{
                    const { col, ao } = Xt(y1[0], y1[1]);
                    return {
                        col,
                        ao: ao * (1 - (bt ? 0.54 : 0.14) * j((Vt - 0.73) / 0.16))
                    };
                }
            });
            helmet.tube(path(30, (Lt)=>Dt(Lt, 0.008)), bt ? 0.34 : 0.23, 5, bt ? colour(0, 0.024, 0.011, 0.008, 0.18) : colour(37, 0.32, 0.104, 0.087, 0.28));
            if (bt) {
                for(let Lt = 0; Lt < 31; Lt++){
                    const Vt = 0.13 + 0.026 * Lt;
                    const [y1, _1, x1] = Dt(Vt, 0.014);
                    const O1 = (1.8 + 0.59 * sin(37 * Lt)) * sin(Vt * Math.PI);
                    helmet.tube([
                        [
                            y1,
                            _1,
                            x1
                        ],
                        [
                            y1 + O * 0.44 * O1,
                            _1 - 0.27 * O1,
                            x1 - 0.87 * O1
                        ],
                        [
                            y1 + O * O1,
                            _1 + 0.28 * O1,
                            x1 - 1.8 * O1
                        ]
                    ], (v1)=>0.116 * (1 - v1) + 0.012, 3, colour(0, 0.027, 0.012, 0.01, 0.2));
                }
            }
        }
        for(let bt = 0; bt < 174; bt++){
            const Dt = (bt + 0.5) / 174;
            const Lt = sin(bt * 14.17 + O) * cos(bt * 31.1);
            const Vt = sin(bt * bt * 0.327 + 1.15);
            const y1 = path(3, (_1)=>{
                const x1 = O * (9.1 + 39 * Dt + _1 * (2.5 + 6 * Dt + 1.24 * Vt) + 1.9 * Lt);
                const O1 = z + 7.1 + 3 * sin(Dt * Math.PI * 0.95) + O * 0.5 + Lt * (3.9 - 2.4 * Dt) + 0.86 * Vt + _1 * (2.72 - 4.61 * Dt + 0.85 * Vt) + 0.78 * sin(Math.PI * _1);
                return [
                    x1,
                    O1,
                    -it(x1, O1) - 0.22 - 0.41 * sin(Math.PI * _1)
                ];
            });
            helmet.tube(y1, (_1)=>0.17 * (1 - _1) + 0.035, 3, colour(0, 0.052 + 0.017 * Lt, 0.026, 0.017, 0.36 + 0.1 * Vt));
        }
    }
    for(let O = helmet_count * 3; O < helmet.p.length; O += 3){
        helmet.p[O + 1] += seatHeight;
    }
    return {
        eyeCentre,
        seatHeight
    };
}
function To(t) {
    const e = "vec4 pos = model * vec4(p,1.);";
    if (!t.includes(e) || !t.includes("N=mat3(model)*n.xyz;")) {
        throw Error("Missing sleeve vertex input");
    }
    return t.replace("void main(){", `
    uniform int assembly;
    uniform vec3 elbowFold;
    void main(){`).replace(e, N1(24)).replace("N=mat3(model)*n.xyz;", "N=mat3(model)*clothN;");
}
function Ss(t, e, n, s, c) {
    const t_count = t.count;
    t.surf(e, n, (m, y)=>s(a1 * m, y), {
        ...c,
        closeU: true
    });
    function u(m, y, g = 0) {
        const U = (m / a1 - Math.floor(m / a1)) * e;
        const k = H1(y) * n;
        const N = Math.min(e - 1, Math.floor(U));
        const S = Math.min(n - 1, Math.floor(k));
        const _ = U - N;
        const I = k - S;
        const D = 3 * (t_count + S * (e + 1) + N);
        const M = D + 3 * (_ > I ? 1 : e + 1);
        const h = D + 3 * (e + 2);
        const i = 1 - Math.max(_, I);
        const A = Math.abs(_ - I);
        const w = Math.min(_, I);
        const G = [
            0,
            0,
            0
        ];
        for(let J = 0; J < 3; J++){
            const Q = D + J;
            const dt = M + J;
            const j = h + J;
            G[J] = i * t.p[Q] + A * t.p[dt] + w * t.p[j] + g * (i * t.n[Q] + A * t.n[dt] + w * t.n[j]);
        }
        return G;
    }
    function bind(m, y, g, U = 1) {
        const k = [];
        const N = [];
        let S = 0;
        let _;
        for(let I = 0; I <= m; I++){
            const D = y(I / m);
            const M = u(D[0], D[1]);
            if (_) {
                S += b.len(b.sub(M, _));
            }
            _ = M;
            k.push(D);
            N.push(S);
        }
        t.surf(6, m, (I, D)=>{
            const [M, h, i, A] = k[Math.round(D * m)];
            const w = 2 * I - 1;
            const G = (1 - w * w) * (0.76 + 0.38 * Math.exp(-w * w * 17));
            return u(M + w * i, h + w * A, 0.29 + U * G);
        }, {
            mat: 43,
            col: g,
            uvf: (I, D)=>[
                    I,
                    N[Math.round(D * m)]
                ]
        });
    }
    return {
        point: u,
        bind
    };
}
function ko({ grip, grasp, colour, path, gripMat, slate, piping }) {
    const { sin, cos, abs, sqrt, exp } = Math;
    const hands = new Y1;
    const N = colour(42, 0.071, 0.075, 0.073);
    const S = colour(4, 0.043, 0.046, 0.044);
    const _ = [
        0.137,
        0.141,
        0.129
    ];
    const I = colour(42, 0.139, 0.145, 0.136);
    const D = [
        0.176,
        0.173,
        0.152
    ];
    const M = (G)=>exp(-G * G);
    const h = (G)=>M(G) - 0.68 * M(G + 1.39);
    const i = (G)=>Math.sign(G) * abs(G) ** 0.81;
    const A = [
        [
            0.07,
            -17,
            58,
            17
        ],
        [
            0.31,
            -22,
            59,
            23
        ],
        [
            0.57,
            -29,
            58,
            28
        ],
        [
            0.86,
            -41,
            54,
            31
        ],
        [
            1.15,
            -54,
            48,
            33
        ],
        [
            1.45,
            -59,
            42,
            31
        ],
        [
            1.74,
            -56,
            36,
            28
        ],
        [
            2.03,
            -42,
            33,
            28
        ],
        [
            2.31,
            -22,
            36,
            31
        ],
        [
            2.57,
            -6,
            38,
            29
        ],
        [
            2.83,
            4,
            40,
            26
        ],
        [
            3.07,
            9,
            39,
            23
        ],
        [
            3.28,
            11,
            38,
            20
        ],
        [
            3.44,
            15,
            35,
            16
        ],
        [
            3.54,
            25,
            25,
            0
        ]
    ];
    for (const G of [
        -1,
        1
    ]){
        let J = (V, K, st)=>{
            const [Ot, gt, vt] = grip(Math.PI / 2 - grasp - V / 174, K, st);
            return [
                G * (Ot * cos(grasp) + gt * sin(grasp)),
                gt * cos(grasp) - Ot * sin(grasp),
                vt
            ];
        };
        let j = (V, K)=>dt[V] - K * (4 + 1.5 * V) - 2.5 * K * K;
        let Pt = (V, K)=>{
            const [st, Ot, gt] = Zn(A, K);
            const vt = 2 * H1((j(V, st) - Ot) / (gt - Ot)) - 1;
            return Math.asin(Math.sign(vt) * abs(vt) ** (1 / 0.81));
        };
        let jt = function(V, K) {
            const [st, Ot, gt, vt] = Zn(A, K);
            const Nt = i(cos(V));
            const et = i(sin(V));
            const ut = 0.5 + 0.5 * Nt;
            const Tt = Mt(Ot, gt, 0.5 + 0.5 * et) + Q;
            const tt = Tt + 13 * st - 3 * sin(st * 4 + 0.3 * G);
            const pt = 2.38 * h((tt - 39) / 6.4) - 1.93 * h((Tt + 19 + 12 * st) / 6.8);
            const Ct = 5.5 * M((Tt - 48 + st * 5) / 8.4) + 4.89 * M((Tt - 29 + st * 7) / 7.1) + 4.23 * M((Tt - 10 + st * 9) / 7.8) + 3.17 * M((Tt + 8 + st * 11) / 7.4);
            const e1 = M((Tt - Q - j(0, st)) / 4.4) + M((Tt - Q - j(1, st)) / 4.5) + 0.77 * M((Tt - Q - j(2, st)) / 4);
            const u1 = B(0.85, 1, K);
            const Jt = B(0.12, 0, K);
            const o1 = M((st - 1.85 + 0.004 * Tt) / 0.214) * M((Tt - 21) / 19) * (1 - u1);
            const Zt = M((st - 2.44) / 0.48) * M((Tt - 14) / 16) * (1 - u1);
            const n1 = 1.82 * h((st - 2.26 - 0.006 * Tt) / 0.106) * M((Tt - 24) / 16) + 1.13 * h((st - 2.04 - 0.003 * Tt) / 0.086) * M((Tt - 21) / 11);
            const f1 = M((Tt - 17 + 8 * st) / 20);
            const t1 = pt * M((st - 1.48) / 0.5) + (0.55 * Ct - 0.87 * e1) * M((st - 0.47) / 0.36) + f1 * (0.26 * Ct - 0.48 * e1) * M((st - 0.79) / 0.39) + 1.63 * h((Tt - 22 + 19 * st) / 7.2) * M((st - 1.09) / 0.45) + 2.32 * h((Tt - 19 + 3.7 * st) / 5.1) * M((st - 1.65) / 0.4) + n1;
            const h1 = ut * (vt + t1 * (1 - u1) + 5 * Zt - 5.1 * o1) + 10.5 * u1 - 0.42;
            const Qt = J(Tt, st, h1);
            const v = B(32, -34, Tt) * M((st - 1.38) / 0.74) * ut;
            Qt[0] += G * (v * 12 + ut * (3.4 * M((st - 0.73) / 0.57) * (1 - u1) - 2.4 * Zt));
            Qt[1] -= v * 9 + ut * (3.7 * o1 + 1.65 * Zt);
            Qt[2] += v * 47 * (1 - u1) - Jt * (1.15 + 0.25 * Ct);
            return Qt;
        };
        const Q = G < 0 ? 3 : -1.5;
        const dt = [
            38.5,
            19.5,
            1,
            -16
        ];
        const Y = Ss(hands, 64, 70, jt, {
            ...I,
            flip: G < 0,
            attr: (V, K, st)=>{
                const Ot = V * a1;
                const gt = cos(Ot);
                const [vt, Nt, et] = Zn(A, K);
                const ut = Mt(Nt, et, 0.5 + 0.5 * i(sin(Ot)));
                const Tt = Math.min(abs(ut - j(0, vt)), abs(ut - j(1, vt)), abs(ut - j(2, vt)));
                const pt = 0.98 - 0.28 * (M(Tt / 4.6) * B(0.19, 0.07, K) * B(-0.1, 0.4, gt)) - 0.17 * M((vt - 1.83 + 0.004 * ut) / 0.23) * M((ut - 21) / 19);
                return {
                    col: gt < -0.23 ? S.col : K > 0.46 || ut < j(3, vt) ? N.col : I.col,
                    ao: pt * (0.6 + 0.4 * B(-0.99, 0.56, gt))
                };
            }
        });
        hands.surf(4, 28, (V, K)=>{
            const st = Math.PI * (K - 0.5);
            const Ot = jt(st, 0);
            const gt = jt(Math.PI - st, 0);
            return b.lerp(Ot, gt, V);
        }, {
            ...S,
            flip: G < 0,
            ao: 0.58
        });
        for(let V = 0; V < 4; V++){
            const K = [
                0.187,
                0.251,
                0.213,
                0.137
            ][V];
            const st = (Ot, gt)=>{
                const vt = Mt(0.022 + 0.012 * V, K, gt);
                const Nt = Pt(V, vt);
                const et = V ? Pt(V - 1, vt) : 1.31;
                const ut = 0.076 + 0.163 * (1 - B(0, 0.17, gt) * B(1, 0.81, gt));
                const Tt = Mt(Nt, et, Mt(ut, 1 - ut, Ot));
                return Y.point(Tt, vt, 0.39 + (0.85 - 0.11 * V) * sin(Math.PI * Ot) * sin(Math.PI * gt));
            };
            hands.surf(7, 10, st, {
                ...I,
                flip: G < 0,
                attr: (Ot, gt)=>({
                        ao: 0.87 + 0.12 * sin(Math.PI * Ot) * sin(Math.PI * gt),
                        col: b.lerp(I.col, [
                            0.102,
                            0.109,
                            0.102
                        ], 0.43 * gt + 0.11 * V / 3)
                    })
            });
        }
        Y.bind(37, (V)=>[
                -0.76 + 2.24 * V,
                0.457 - 0.071 * V + 0.033 * sin(Math.PI * V),
                0,
                0.009
            ], D, 0.66);
        Y.bind(30, (V)=>[
                -0.42 + 0.061 * sin(V * Math.PI),
                0.451 + 0.41 * V,
                0.057,
                0
            ], _, 0.74);
        Y.bind(28, (V)=>[
                1.06 - 0.28 * V,
                0.415 + 0.413 * V,
                0.072,
                0
            ], D, 0.62);
        Y.bind(22, (V)=>[
                -0.43 + 1.23 * V,
                0.692 + 0.062 * V - 0.037 * sin(V * Math.PI),
                0,
                0.012
            ], _, 0.49);
        const at = [
            [
                48,
                10.6,
                2.43,
                2.7
            ],
            [
                29,
                10.9,
                2.62,
                0.8
            ],
            [
                10,
                10.1,
                2.49,
                -0.8
            ],
            [
                -8,
                9.1,
                2.12,
                -1.9
            ]
        ];
        for (const [V, K, st, Ot] of at){
            let gt = (vt, Nt, et = 0)=>{
                const ut = 0.44 - (0.44 + st) * Nt;
                const Tt = i(cos(vt));
                const tt = H1((Nt - 0.865) / 0.135);
                const pt = sqrt(1 - tt * tt);
                const Ct = K * (1 - 0.151 * Nt);
                const e1 = M((Nt - 0.38) / 0.091) + 0.72 * M((Nt - 0.7) / 0.069);
                const u1 = (Ct * pt + et) * i(sin(vt));
                const Jt = V + Q + Ot * sin(Nt * Math.PI) + u1 * 174 / (174 + 31 * cos(ut));
                const o1 = 0.88 * Ct * (1 + Tt * pt) + e1 * (1 + Tt) * 0.84 - 0.46 + et * Tt;
                return J(Jt, ut, o1);
            };
            hands.surf(16, 26, (vt, Nt)=>gt(a1 * vt, Nt), {
                ...N,
                closeU: true,
                flip: G > 0,
                attr: (vt, Nt)=>({
                        ao: 0.56 + 0.4 * abs(cos(a1 * vt)),
                        col: cos(a1 * vt) < -0.16 ? S.col : N.col
                    })
            });
            for (const [vt, Nt] of [
                [
                    0.14,
                    0.36
                ],
                [
                    0.405,
                    0.665
                ],
                [
                    0.72,
                    0.888
                ]
            ]){
                hands.surf(8, 5, (et, ut)=>gt((et - 0.5) * 2.5, Mt(vt, Nt, ut), 0.39 + 0.74 * sin(Math.PI * et) * sin(Math.PI * ut)), {
                    ...slate,
                    flip: G > 0
                });
            }
            hands.tube(path(21, (vt)=>gt(1.22, 0.12 + 0.752 * vt, 0.44)), 0.57, 5, piping);
        }
    }
    function addRallyCuff(G, J) {
        const Q = [
            [
                -45,
                18
            ],
            [
                -31,
                32
            ],
            [
                -11,
                38
            ],
            [
                4,
                40
            ],
            [
                19,
                39
            ],
            [
                38,
                45
            ],
            [
                59,
                50
            ],
            [
                81,
                55
            ],
            [
                100,
                58
            ],
            [
                110,
                58
            ]
        ];
        const dt = [
            [
                1.46,
                4,
                14,
                6.3,
                4.7
            ],
            [
                0.74,
                19,
                -19,
                7.3,
                4.8
            ],
            [
                2.24,
                24,
                15,
                6.4,
                4.1
            ],
            [
                0.92,
                46,
                -18,
                7.2,
                5.5
            ],
            [
                1.71,
                70,
                16,
                10.7,
                3.1
            ],
            [
                4.14,
                36,
                18,
                7.8,
                3.1
            ],
            [
                5.4,
                2,
                -16,
                5.2,
                2.4
            ]
        ];
        function j(Y, at, V = 0) {
            const [K, st] = Zn(Q, at);
            let Ot = 0;
            for (const [tt, pt, Ct, e1, u1] of dt){
                const Jt = Y - tt;
                const o1 = (K - pt - Ct * sin(Jt) - 3 * cos(3 * Jt)) / e1;
                Ot += u1 * h(o1) * exp(3.5 * (cos(Jt) - 1));
            }
            const gt = 3.82 * M((K - 26) / 17) * exp(3.7 * (cos(Y - 1.48) - 1)) + 1.46 * M((K - 20) / 14) * exp(4.9 * (cos(Y - 3.91) - 1)) + 5.16 * B(78, 106, K) * exp(3.3 * (cos(Y - 2.26) - 1));
            const vt = st + gt + Ot + 1.6 * sin(3 * Y - 0.019 * K) + 0.91 * cos(5 * Y + 0.044 * K);
            const Nt = cos(Y);
            const et = sin(Y);
            const ut = K + at * (8 * et + 3 * cos(2 * Y) - 3.4 * cos(3 * Y - 0.16));
            const Tt = [
                vt * Nt,
                vt * (1.025 + 0.042 * Nt) * et,
                ut
            ];
            if (K > 79 && J) {
                const tt = J(Y, ut);
                const pt = B(79, 110, K);
                const Ct = 5.3 + 1.43 * cos(2 * Y - 0.5) + 0.67 * sin(4 * Y);
                Tt[0] = Mt(Tt[0], tt[0] + Nt * Ct, pt);
                Tt[1] = Mt(Tt[1], tt[1] + et * Ct, pt);
            }
            return [
                Tt[0] + Nt * V,
                Tt[1] + et * V,
                ut
            ];
        }
        const Pt = (Y)=>1.93 - 0.077 * Y + 0.154 * sin(Y * Math.PI);
        const jt = Ss(G, 52, 58, j, {
            ...N,
            uvf: (Y, at, V)=>[
                    0.3 * Y,
                    0.001 * V[2]
                ],
            attr: (Y, at)=>{
                const V = a1 * Y;
                const K = [
                    0.099,
                    0.103,
                    0.095
                ];
                const st = [
                    0.049,
                    0.052,
                    0.05
                ];
                const Ot = b.lerp(K, st, B(0.24, 0.94, at) * 0.33 + 0.66 * M((at - 0.48) / 0.051));
                return {
                    ao: 0.71 + 0.29 * B(0, 0.43, at),
                    col: V > Pt(at) || V < 0.39 ? st : Ot
                };
            }
        });
        G.surf(52, 6, (Y, at)=>j(a1 * Y, 1 - 0.074 * at, -17 * B(0, 1, at)), {
            ...gripMat,
            ao: 0.49,
            closeU: true
        });
        G.tube(path(52, (Y)=>j(a1 * Y, 1)), 1.21, 7, N);
        jt.bind(76, (Y)=>[
                a1 * Y,
                0.952,
                0,
                0.03
            ], [
            0.068,
            0.071,
            0.067
        ], 0.73);
        jt.bind(46, (Y)=>[
                Pt(Y),
                Y,
                0.044,
                0
            ], D, 0.75);
        jt.bind(47, (Y)=>[
                0.27 + 0.13 * Y,
                Y,
                0.063,
                0
            ], _, 0.68);
        jt.bind(31, (Y)=>[
                0.32 + 1.68 * Y,
                0.457 + 0.04 * Y,
                0,
                0.014
            ], [
            0.044,
            0.046,
            0.042
        ], 0.56);
        G.surf(16, 6, (Y, at)=>jt.point(0.4 + 0.72 * Y, 0.588 + 0.089 * Y + 0.092 * at + 0.021 * sin(Math.PI * Y), 0.67 + 1.19 * sin(Math.PI * Y) * sin(Math.PI * at)), {
            ...N,
            attr: (Y, at)=>({
                    col: at < 0.24 ? [
                        0.143,
                        0.05,
                        0.039
                    ] : Y > 0.85 ? [
                        0.164,
                        0.161,
                        0.147
                    ] : [
                        0.038,
                        0.043,
                        0.042
                    ]
                })
        });
    }
    return {
        hands,
        addRallyCuff
    };
}

export {
  vo as buildDriverAndHelmet,
  To as patchSleeveVertexShader,
  Ss as buildSeamedTube,
  ko as buildGlovedHands,
};
