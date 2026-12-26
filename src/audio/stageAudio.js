/**
 * Vehicle state container, wall collision response, 6-speed gearbox, and
 * 3D spatialized Web Audio engine (15 MP3 stems with crossfaded loops, cabin
 * early reflections, tyre scrub, rain, splashes, wiper sweeps, and impacts).
 */
import {
  clamp as b1,
  saturate as H1,
  lerp as Mt,
  smoothstep as B,
} from '../core/math.js';
import { SpringDamper as Vn } from '../core/spring.js';
import {
  getEmbeddedAudioSprite,
  getEmbeddedBytes,
  isSingleFileBuild,
} from '../core/embeddedAssets.js';

// Forest track binding injected once ForestStage finishes initializing
let Se = null;
export function bindForestStageToAudio(forestStage) {
  Se = forestStage;
}

const ge = (()=>{
    const course = {};
    const dt_1 = 0.008333333333333333;
    const player = {
        chassis: new Vn(2, 3.3, 0.79)
    };
    const s = {
        player,
        prepareAudio,
        pause,
        reset
    };
    let c;
    let r;
    let u = false;
    let p = false;
    const m = (i, A, w)=>i + (A - i) * (1 - Math.exp(-w * dt_1));
    function reset() {
        c?.restart();
        Object.assign(player, {
            s: 0,
            x: 0,
            speed: 0,
            angle: 0,
            steer: 0,
            boost: 0,
            brake: 0,
            drift: 0,
            vx: 0,
            slip: 0,
            energy: 0.72,
            bank: 0,
            burst: 0,
            lap: 1,
            travel: 0,
            throttle: 0,
            impact: 0,
            roll: 0,
            pitch: 0,
            gear: 1,
            rpm: 950,
            shift: 0,
            top: 65,
            push: 15.5,
            grip: 1
        });
        player.chassis.set();
        s.phase = "race";
        s.time = 0;
    }
    function pause() {
        s.phase = s.phase === "paused" ? "race" : "paused";
        c?.update();
    }
    const U = 1.095;
    const k = 2.32;
    function wallLimit(i) {
        const A = U * Math.abs(Math.cos(i.angle)) + k * Math.abs(Math.sin(i.angle));
        const w = 0.5 * Math.abs(course.curvature(i.s)) * k * k;
        return Math.max(0, course.width(i.s, i.x) - A - w);
    }
    function S(i) {
        if (course.shoulder?.(i)) {
            return;
        }
        const A = wallLimit(i);
        if (Math.abs(i.x) < A) {
            return;
        }
        const w = Math.sign(i.x);
        const G = Math.max(0, w * i.vx);
        if (G > 0) {
            const J = Math.sqrt(Math.max(0, i.speed * i.speed - G * G));
            const Q = Math.min(G * 0.26, J * 0.33);
            i.speed = Math.hypot(Q, J) * (0.84 - 0.32 * H1(G / 15));
            if (G > 4) {
                i.angle *= 0.18;
            }
            i.slip = i.angle + w * Math.atan2(Q, J);
            i.vx = i.speed * Math.sin(i.angle - i.slip);
            i.chassis.kick([
                w * Math.min(1.83, G * 0.109),
                0.23 * H1(G * 0.4)
            ]);
            i.impact = Math.max(i.impact, H1(G * 0.11));
            i.burst = i.bank = 0;
        }
        i.x = w * Math.min(A, wallLimit(i));
    }
    function _(player, A) {
        const w = course.curvature(player.s);
        const i_speed = player.speed;
        player.impact = Math.max(0, player.impact - 4.2 * dt_1);
        player.steer = m(player.steer, b1(A.turn || 0, -1, 1), 14.5);
        if (!A.turn && Math.abs(player.steer) < 0.001) {
            player.steer = 0;
        }
        const J = A.drift && i_speed > 13 && Math.abs(player.steer) > 0.105;
        player.drift = m(player.drift, J ? 1 : 0, 8);
        player.brake = m(player.brake, A.brake || J ? 1 : 0, 16);
        if (J && Math.abs(w) > 0.003 && Math.sign(player.steer) === Math.sign(w)) {
            const at = Math.min(1, Math.abs(w) * 53 + 0.44 * Math.abs(player.steer)) * dt_1;
            player.bank = Math.min(1.16, player.bank + at);
            player.energy = H1(player.energy + 0.216 * at);
        } else {
            if (player.bank) {
                if (player.bank > 0.34 && !A.brake) {
                    player.burst = 0.52 * player.bank;
                }
                player.bank = 0;
            }
        }
        player.burst = Math.max(0, player.burst - dt_1);
        const Q = A.boost && player.energy > 0 && !A.brake && !J && player.burst <= 0;
        player.energy = H1(player.energy + dt_1 * (Q ? -0.207 : A.boost ? 0 : 0.019));
        const dt = !!(Q || player.burst > 0) && !A.brake;
        player.boost = m(player.boost, +dt, 12);
        player.throttle = m(player.throttle, +(!A.brake && !!(A.gas || dt)), A.brake ? 32 : 16);
        course.tyres(player, A, i_speed, S);
        const j = H1(player.speed / 16);
        player.travel += player.speed * dt_1;
        const i_tyreForce = player.tyreForce;
        const [jt, Y] = player.chassis.step(dt_1, [
            b1(player.steer * 0.026 + i_tyreForce * 0.00052, -0.048, 0.048) * j,
            b1((player.speed - i_speed) * 0.00174 / dt_1, -0.035, 0.035)
        ]);
        player.roll = jt;
        player.pitch = Y;
        gearbox(player);
    }
    const gears = [
        15,
        25,
        36,
        47,
        59,
        82
    ];
    function gearbox(i) {
        i.shift = Math.max(0, i.shift - dt_1);
        if (!i.shift) {
            if (i.gear < 6 && i.speed > gears[i.gear - 1]) {
                i.gear++;
                i.shift = 0.155;
            } else if (i.gear > 1 && i.speed < gears[i.gear - 2] * 0.83) {
                i.gear--;
                i.shift = 0.13;
            }
        }
        i.rpm = m(i.rpm, Math.max(940 + 1900 * i.throttle, i.speed / gears[i.gear - 1] * 7660), 18);
    }
    function prepareAudio() {
        if (!(r || c)) {
            try {
                r = h();
            } catch  {}
        }
    }
    function h() {
        const i = window.AudioContext || window.webkitAudioContext;
        if (!i) {
            return null;
        }
        const A = new i;
        let w = true;
        let G = false;
        const J = (X, It)=>{
            X.connect(It);
            return X;
        };
        const Q = (X, It = 0)=>{
            const qt = J(A.createGain(), X);
            qt.gain.value = It;
            return qt;
        };
        const dt = (X, It, qt = 0.024)=>X.setTargetAtTime(It, A.currentTime, qt);
        const A_destination = A.destination;
        const Pt = J(A.createDynamicsCompressor(), A_destination);
        Pt.threshold.value = -7;
        Pt.knee.value = 5;
        Pt.ratio.value = 12;
        const jt = Q(Pt);
        const Y = Q(jt);
        const at = {};
        const V = {};
        const K = new Set;
        const st = {};
        const Ot = [
            "idle",
            "power",
            "drift",
            "spray",
            "rain",
            "release",
            "rattle",
            "impact",
            "splash",
            "drive",
            "transaxle",
            "shell",
            "dogs",
            "wipe",
            "lift"
        ];
        function gt(X, It, qt, c1) {
            const X_sampleRate = X.sampleRate;
            const j1 = Math.round(X_sampleRate * It);
            const F1 = Math.min(X.length, Math.round(X_sampleRate * qt));
            const R1 = Math.min(Math.round(X_sampleRate * c1), j1, F1 - j1);
            for(let G1 = 0; G1 < X.numberOfChannels; G1++){
                const B1 = X.getChannelData(G1);
                for(let P1 = 0; P1 < R1; P1++){
                    const T1 = 0.5 * Math.PI * B(0, R1, P1);
                    B1[F1 - R1 + P1] = Math.cos(T1) * B1[F1 - R1 + P1] + Math.sin(T1) * B1[j1 - R1 + P1];
                }
            }
            return {
                b: X,
                loopStart: j1 / X_sampleRate,
                loopEnd: F1 / X_sampleRate
            };
        }
        const vt = ()=>!w && !u && s.phase !== "paused";
        function Nt(X, It, qt) {
            const { b, loopStart, loopEnd } = at[X];
            const F1 = Q(It);
            const src = J(A.createBufferSource(), F1);
            src.buffer = b;
            src.playbackRate.value = qt;
            if (loopStart != null) {
                src.loop = true;
                src.loopStart = loopStart;
                src.loopEnd = loopEnd;
            }
            return {
                src,
                level: F1.gain
            };
        }
        function et(X, It, qt, c1, M1 = X, j1 = 0) {
            if (!at[X]) {
                return;
            }
            let F1 = V[M1];
            if (!F1) {
                F1 = V[M1] = Nt(X, c1, qt);
                const { src } = F1;
                const G1 = src.loopStart + j1 * (src.loopEnd - src.loopStart);
                src.start(A.currentTime, G1);
            }
            dt(F1.level, It, 0.034);
            dt(F1.src.playbackRate, qt, 0.027);
        }
        function ut(X, It, qt = 1, c1 = 0, M1 = jt) {
            if (!vt() || !at[X] || st[X] > A.currentTime) {
                return;
            }
            const j1 = Nt(X, M1, qt);
            j1.level.value = It;
            j1.src.onended = ()=>K.delete(j1);
            K.add(j1);
            j1.src.start(A.currentTime);
            st[X] = A.currentTime + c1;
        }
        function restart() {
            p = false;
            ke();
            for (const X of K){
                dt(X.level, 0, 0.007);
                X.src.stop(A.currentTime + 0.045);
            }
            K.clear();
            for (const X of Object.keys(st)){
                delete st[X];
            }
        }
        function tt(X, It, qt) {
            if (!A.createPanner) {
                return Y;
            }
            const c1 = J(A.createPanner(), Y);
            c1.panningModel = "equalpower";
            c1.distanceModel = "inverse";
            c1.refDistance = 0.84;
            c1.rolloffFactor = 0.47;
            c1.channelCount = 1;
            c1.channelCountMode = "explicit";
            if (c1.positionX) {
                c1.positionX.value = X;
                c1.positionY.value = It;
                c1.positionZ.value = qt;
            } else {
                c1.setPosition(X, It, qt);
            }
            return c1;
        }
        const pt = tt(0, 0.64, -1.23);
        const Ct = tt(-0.52, 0.27, 2.07);
        const e1 = tt(-0.073, 0.74, -0.32);
        const u1 = tt(-0.18, 0.39, -0.58);
        const Jt = tt(-0.34, 0.76, -0.84);
        const o1 = tt(-0.71, 0.51, 0.21);
        const Zt = tt(-0.66, 1.17, -0.86);
        const n1 = tt(0.07, 1.31, 0.3);
        const f1 = tt(0.71, 1.05, -1.12);
        const t1 = [
            -1,
            1
        ].map((X)=>tt(X * 0.872, 0.35, -1.345));
        const h1 = [
            -1,
            1
        ].map((X)=>tt(X * 0.887, 0.35, 1.343));
        const Qt = [
            -1,
            1
        ].map((X)=>tt(X * 0.78, 0.79, -1.02));
        const v = tt(-0.6, 0.99, 0.16);
        function ot() {
            if (!A.createPanner || !A.createDelay || !A.createStereoPanner) {
                return;
            }
            const X = A.createGain();
            const It = A.createGain();
            X.channelCount = 1;
            X.channelCountMode = "explicit";
            function qt(B1, ...P1) {
                const T1 = Q(X, B1);
                for (const ye of P1){
                    ye.connect(T1);
                }
            }
            qt(0.41, pt, Ct, Jt);
            qt(0.62, u1, ...t1, ...h1);
            qt(0.86, Zt, f1, n1);
            qt(1.18, o1, v, e1, ...Qt);
            function c1(B1, P1, T1, ye) {
                const J1 = A.createDelay(0.03);
                J1.delayTime.value = P1 / 343;
                B1.connect(J1);
                const de = J(A.createStereoPanner(), Y);
                de.pan.value = ye;
                J1.connect(Q(de, T1));
                return J1;
            }
            const M1 = Q(It, 0.37);
            c1(X, 0.48, 0.224, -0.88).connect(M1);
            c1(X, 1.04, 0.181, 0.26).connect(M1);
            c1(X, 1.81, 0.206, 0.88).connect(M1);
            c1(X, 2.56, 0.15, -0.36).connect(M1);
            const j1 = c1(It, 2.13, 0.159, -0.68);
            const F1 = c1(It, 3.07, 0.147, 0.75);
            const R1 = c1(j1, 3.38, 0.084, 0.52);
            const G1 = c1(F1, 4.43, 0.069, -0.79);
            c1(R1, 5.18, 0.026, -0.28);
            c1(G1, 6.19, 0.019, 0.41);
        }
        ot();
        Pt.threshold.value = -8;
        Pt.ratio.value = 18;
        if (Pt.attack) {
            Pt.attack.value = 0.001;
        }
        if (Pt.release) {
            Pt.release.value = 0.103;
        }
        function listen(X) {
            const A_listener = A.listener;
            if (!A_listener) {
                return;
            }
            const qt = X[12] * 0.001;
            const c1 = 1.17 + X[13] * 0.001;
            const M1 = 0.379 + X[14] * 0.001;
            if (A_listener.positionX) {
                dt(A_listener.positionX, qt);
                dt(A_listener.positionY, c1);
                dt(A_listener.positionZ, M1);
                dt(A_listener.forwardX, -X[8]);
                dt(A_listener.forwardY, -X[9]);
                dt(A_listener.forwardZ, -X[10]);
                dt(A_listener.upX, X[4]);
                dt(A_listener.upY, X[5]);
                dt(A_listener.upZ, X[6]);
            } else {
                A_listener.setPosition(qt, c1, M1);
                A_listener.setOrientation(-X[8], -X[9], -X[10], X[4], X[5], X[6]);
            }
        }
        function Xt(X, It, qt, c1, M1, j1, F1, R1, G1) {
            const X_sampleRate = X.sampleRate;
            if (X.duration < qt + c1 * It.length) {
                throw Error();
            }
            for(let J1 = 0; J1 < X.numberOfChannels; J1++){
                const de = X.getChannelData(J1);
                let pe = X_sampleRate * qt;
                for(let Pe = 0; Pe < F1 * X_sampleRate; Pe++){
                    const le = Math.floor(pe);
                    const me = Math.max(0, (pe / X_sampleRate - qt) / c1);
                    const De = Math.floor(me);
                    de[Pe] = Mt(de[le], de[le + 1], pe - le);
                    pe += M1 / Mt(It[De], It[De + 1], me - De);
                }
            }
            const P1 = gt(X, j1, F1, R1);
            const T1 = Math.round(X_sampleRate * R1);
            const ye = Math.round(X_sampleRate * F1) - T1;
            for(let J1 = 0; J1 < X.numberOfChannels; J1++){
                const de = X.getChannelData(J1);
                for(let pe = 0; pe < T1; pe++){
                    de[ye + pe] /= Math.sqrt(1 + G1 * Math.sin(Math.PI * B(0, T1, pe)));
                }
            }
            return P1;
        }
        function Yt(X, It, qt, c1) {
            const X_sampleRate = X.sampleRate;
            const j1 = Math.round(It * X_sampleRate);
            const F1 = Math.min(X.length, Math.round(qt * X_sampleRate)) - j1;
            const R1 = A.createBuffer(X.numberOfChannels, F1, X_sampleRate);
            for(let G1 = 0; G1 < X.numberOfChannels; G1++){
                const B1 = R1.getChannelData(G1);
                B1.set(X.getChannelData(G1).subarray(j1, j1 + F1));
                for(let P1 = 0; P1 < F1; P1++){
                    B1[P1] *= B(0, 0.003 * X_sampleRate, P1) * B(F1, F1 - c1 * X_sampleRate, P1);
                }
            }
            return {
                b: R1
            };
        }
        function registerStem(X, qt) {
                const c1 = {
                    idle: [
                        0.54,
                        3.79,
                        0.23
                    ],
                    shell: [
                        0.61,
                        4.76,
                        0.39
                    ],
                    rain: [
                        0.59,
                        1.53,
                        0.16
                    ],
                    spray: [
                        0.69,
                        2.77,
                        0.31
                    ]
                };
                const M1 = {
                    dogs: [
                        0.379,
                        0.72,
                        0.095
                    ],
                    lift: [
                        0.108,
                        0.48,
                        0.09
                    ],
                    rattle: [
                        0.235,
                        0.69,
                        0.11
                    ],
                    splash: [
                        0,
                        0.62,
                        0.11
                    ]
                };
                if (X === "dogs") {
                    at.damper = Yt(qt, 0.216, 0.371, 0.036);
                    at.strut = Yt(qt, 0.386, 0.458, 0.023);
                    at.barrier = Yt(qt, 0.389, 0.64, 0.069);
                }
                if (X === "rattle") {
                    at.scrape = Yt(qt, 0.044, 0.609, 0.12);
                    at.buckle = Yt(qt, 0.537, 0.713, 0.051);
                    at.dash = Yt(qt, 0.727, 0.866, 0.015);
                    at.trim = Yt(qt, 1.253, 1.365, 0.014);
                }
                if (X === "shell") {
                    at.grit = Yt(qt, 1.278, 1.54, 0.083);
                }
                if (c1[X]) {
                    at[X] = gt(qt, ...c1[X]);
                } else if (X === "drift") {
                    at.scuff = gt(qt, 0.83, 1.51, 0.11);
                    at.slipTone = gt(qt, 2.31, 2.75, 0.112);
                    at.drift = gt(qt, 3, 3.81, 0.21);
                } else if (M1[X]) {
                    at[X] = Yt(qt, ...M1[X]);
                } else if (X === "wipe") {
                    at.wipe = Yt(qt, 0.185, 0.435, 0.09);
                    at.wipeBack = Yt(qt, 1.093, 1.56, 0.13);
                } else if (X === "transaxle") {
                    at[X] = Xt(qt, [
                        214.8,
                        212.4,
                        213.4,
                        214.4,
                        214.8,
                        215.3,
                        216.3,
                        218.8,
                        218.8,
                        219.2,
                        220.2,
                        221.2,
                        222.7,
                        223.1,
                        223.6,
                        224.6,
                        224.6,
                        225.6,
                        225.6,
                        225.1,
                        225.1,
                        224.1,
                        224.1,
                        223.1,
                        221.7,
                        220.7
                    ], 1.25, 0.1, 220, 0.29375, 2.37831, 0.16, 0.89);
                } else if (X === "drive") {
                    at[X] = Xt(qt, [
                        483.9,
                        485.4,
                        482.9,
                        483.4,
                        483.4,
                        481.4,
                        485.8,
                        484.9,
                        482.4,
                        481.4,
                        483.4,
                        488.3,
                        488.3,
                        486.8,
                        488.3,
                        488.3,
                        490.2,
                        491.2,
                        489.7,
                        491.2,
                        488.8,
                        489.3,
                        486.8
                    ], 1.45, 0.1, 486, 0.24625, 1.99594, 0.15, 0.92);
                } else if (X === "power") {
                    at[X] = Xt(qt, [
                        168,
                        170,
                        172,
                        176,
                        181,
                        185,
                        188,
                        190,
                        190,
                        194,
                        199,
                        206,
                        210,
                        214,
                        216
                    ], 1, 0.087, 200, 0.2005, 1.12906, 0.18, 0.51);
                } else if (X === "release") {
                    at[X] = Xt(qt, [
                        117.2,
                        116.2,
                        114.3,
                        111.8,
                        111.8,
                        110.4,
                        109.4,
                        107.9,
                        106.9,
                        104.5,
                        103.5,
                        101.1
                    ], 0.03, 0.04, 110, 0.12, 0.36556, 0.08, 0.94);
                } else {
                    at[X] = {
                        b: qt
                    };
                }
        }
        async function loadAudioSprite(sprite) {
            try {
                const rawBuffer = sprite.bytes.buffer.slice(
                    sprite.bytes.byteOffset,
                    sprite.bytes.byteOffset + sprite.bytes.byteLength,
                );
                const full = await A.decodeAudioData(rawBuffer);
                if (!full?.length) {
                    return;
                }
                const sr = full.sampleRate;
                const src = full.getChannelData(0);
                for (const X of Ot) {
                    const spec = sprite.map[X];
                    if (!spec) {
                        continue;
                    }
                    const [spriteStart, sliceDur, origStart] = spec;
                    const srcOff = Math.max(0, Math.round(spriteStart * sr));
                    const copyLen = Math.min(Math.round(sliceDur * sr), Math.max(0, src.length - srcOff));
                    const dstOff = Math.max(0, Math.round(origStart * sr));
                    const totalLen = Math.max(1, dstOff + copyLen);
                    const buf = A.createBuffer(1, totalLen, sr);
                    if (copyLen > 0) {
                        buf.getChannelData(0).set(src.subarray(srcOff, srcOff + copyLen), dstOff);
                    }
                    try {
                        registerStem(X, buf);
                    } catch  {}
                }
            } catch  {}
        }
        async function O(X) {
            try {
                let rawBuffer;
                const embedded = getEmbeddedBytes(`audio/${X}.mp3`);
                if (embedded) {
                    rawBuffer = embedded.buffer.slice(
                        embedded.byteOffset,
                        embedded.byteOffset + embedded.byteLength,
                    );
                } else {
                    const It = await fetch(`audio/${X}.mp3`);
                    if (!It.ok) {
                        throw Error();
                    }
                    rawBuffer = await It.arrayBuffer();
                }
                const qt = await A.decodeAudioData(rawBuffer);
                if (!qt?.length) {
                    throw Error();
                }
                registerStem(X, qt);
            } catch  {}
        }
        if ((isSingleFileBuild() || typeof fetch === "function") && A.decodeAudioData) {
            const sprite = getEmbeddedAudioSprite();
            const loader = sprite ? loadAudioSprite(sprite) : Promise.all(Ot.map(O));
            loader.then(()=>{
                if (!w) {
                    update();
                }
            });
        }
        function hit(X) {
            if (!vt() || X < 0.1 || s.phase !== "race") {
                return;
            }
            const It = X >= 0.53;
            const qt = player.x < 0 ? 0 : 1;
            if (!(st.scrape > A.currentTime || !It && st.barrier > A.currentTime)) {
                if (It) {
                    st.barrier = 0;
                    ut("scrape", 0.48 + 0.61 * X, 0.79 - 0.23 * X, 0.96, Qt[qt]);
                    ut("impact", 5 + 5 * X, 1.14 - 0.26 * X, 0.34, t1[qt]);
                }
                ut("barrier", 0.097 + 0.245 * X, 0.89 - 0.38 * X, 0.34, t1[qt]);
            }
        }
        let W;
        let Z;
        let ft;
        let _t;
        let Gt;
        let bt;
        let Dt;
        let Lt;
        let Vt;
        let y1;
        let _1;
        let x1;
        let O1;
        let v1;
        let z1;
        let V1;
        let K1;
        let q1;
        let te;
        let Le;
        let ve;
        let Te;
        let ce;
        let Ve;
        let he;
        let oe;
        const re = (X)=>{
            if (X.reverse || X.speed < 0 || X.gear < 1) {
                return -1;
            }
            return X.gear;
        };
        function ke() {
            W = re(player);
            Z = player.brake > 0.26;
            _1 = s.time;
            y1 = 0;
            Vt = 0;
            Lt = 0;
            O1 = b1((player.lateral || 0) / 17, -1, 1);
            te = 0;
            q1 = 0;
            K1 = 0;
            V1 = 0;
            z1 = 0;
            v1 = 0;
            x1 = 0;
            ve = undefined;
            Le = undefined;
            Ve = 0;
            ce = 0;
            Te = 0;
            oe = 0;
            he = 0;
            _t = 0;
            ft = 0;
            Dt = 0;
            bt = null;
            Gt = null;
        }
        ke();
        function contact(X, It, qt) {
            if (!vt() || s.phase !== "race") {
                return;
            }
            const c1 = Math.max(B(5.1, 10.7, Math.abs(X)), B(7, 15, Math.abs(It)));
            if (c1 < Dt) {
                ft = Math.max(ft, Dt);
            }
            const M1 = H1(0.115 * Math.abs(X) + 0.078 * Math.abs(It));
            if (M1 < x1 && x1 > 0.21 && x1 < 0.78) {
                V1 = Math.max(V1, x1);
            }
            x1 = M1;
            y1 = Math.max(M1, m(y1, 0, 8));
            const j1 = b1((player.lateral || 0) / 17, -1, 1);
            const F1 = player.speed < 0 ? qt : -qt;
            const R1 = B(4, 11, F1) * player.brake;
            z1 = Math.max(z1, Math.abs(j1 - O1), R1 - v1);
            v1 = m(v1, R1, 4);
            O1 = m(O1, j1, 5);
            const { s: s_1, x, angle } = player;
            const T1 = Math.abs(player.speed);
            const ye = Math.abs(X - (Le ?? X)) + 0.48 * Math.abs(It - (ve ?? It));
            Le = T1 > 6 ? X : undefined;
            ve = T1 > 6 ? It : undefined;
            Te = T1 > 6 ? m(Te, Math.min(1.6, ye), 25) : 0;
            if (T1 > 6 && s.time >= Ve && Te > 0.68 && c1 < 0.05) {
                ce = B(6, 17, T1) * (0.56 + 0.44 * B(0.68, 1.15, Te));
                Ve = s.time + 0.32 + 0.135 * Math.sin(2.5 * s_1);
            }
            const J1 = Math.abs(x) + 0.872 * Math.cos(angle) + 1.345 * Math.abs(Math.sin(angle));
            const de = Se.width(s_1);
            K1 = Math.abs(course.width(s_1, x) - de - 0.55) < 0.00001 ? B(-0.1, 0.25, J1 - de) * B(3, 13, T1) : 0;
            const Pe = Math.atan2(1.345 * (player.yawRate || 0), Math.max(5, T1));
            const le = T1 * Math.abs(Math.sin(player.slip + Pe));
            const me = 9.3 * player.grip * (1 - 0.48 * K1);
            const De = Math.abs(player.tyreForce || 0) / me;
            const Ce = B(4, 13, T1);
            const un = Ce * B(0, 0.003, Math.abs(player.slip));
            const Ln = un * B(0.55, 0.86, De) * B(0.23, 0.68, Math.abs(player.steer));
            const hn = Math.max(un * B(0.82, 3.6, le), Ce * B(0.06, 0.78, player.drift));
            const ae = player.slip || player.drift ? 16 : 32;
            he = m(he, Ln, Ln > he ? 28 : ae);
            oe = m(oe, hn, hn > oe ? 34 : ae);
            if (he < 0.012 || T1 <= 4) {
                he = 0;
            }
            if (oe < 0.012 || T1 <= 4) {
                oe = 0;
            }
            te -= T1 * dt_1;
            if (K1 > 0.12 && te <= 0) {
                q1 = K1;
                te = 3.5 + 1.4 * Math.sin(s_1 * 1.31);
            }
            Dt = c1;
            if (Lt > 0.52 && player.throttle < 0.23) {
                Vt = Lt;
                Lt = 0;
            }
            const we = player.throttle * B(2500, 5000, player.rpm);
            Lt = m(Lt, we, we > Lt ? 7 : 3);
            const _e = B(3, 12, T1) * B(5, 14, F1);
            if (!Z && player.brake > 0.18 && _e > 0.25) {
                _t = _e;
                Z = true;
            }
            if (player.brake < 0.06) {
                Z = false;
            }
        }
        function Oe() {
            const X = (It)=>Math.floor((s.time - It / 30 + 1e-8) / 1.64) > Math.floor((_1 - It / 30 + 1e-8) / 1.64);
            if (X(12)) {
                ut("wipe", 0.49, 1.09, 0.35, f1);
            }
            if (X(37)) {
                ut("wipeBack", 0.063, 1.18, 0.35, Zt);
            }
            _1 = s.time;
        }
        function splash(X) {
            if (vt()) {
                if (bt && (!X || X.load < bt.load) && (!Gt || bt.load > Gt.load)) {
                    Gt = bt;
                }
                bt = X;
            }
        }
        function update() {
            const X = vt() && s.phase === "race";
            dt(jt.gain, X ? 1.39 : 0, X ? 0.016 : 0.007);
            dt(Y.gain, X ? 1 : 0, 0.02);
            if (!X) {
                if (p) {
                    restart();
                }
                p = false;
                return;
            }
            if (!p) {
                ke();
            }
            p = true;
            const It = player;
            const qt = b1(It.rpm, 920, 7870);
            const c1 = H1((qt - 940) / 6720);
            const M1 = re(It);
            const j1 = M1 < 0;
            const F1 = Math.abs(It.speed);
            const R1 = H1(F1 / 38);
            const G1 = B(0.018, 0.12, It.shift);
            const B1 = M1 < W;
            const P1 = H1(It.throttle + 0.2 * It.boost) * (1 - 0.93 * G1);
            const T1 = B(1400, 3400, qt);
            const ye = B(3000, 5850, qt);
            const J1 = Math.sqrt(P1);
            et("idle", (0.23 + 0.065 * J1) * Math.sqrt(1 - T1), 0.92 + 0.69 * B(950, 3250, qt), pt);
            const de = j1 ? qt : F1 / gears[M1 - 1] * 7660;
            const pe = B(0.8, 6, F1) * (0.21 + 0.79 * T1);
            et("transaxle", (0.192 + 0.211 * J1) * pe * (1 - 0.39 * G1), b1(de / 6600, 0.43, 1.24), u1);
            et("drive", (0.013 + 0.059 * P1 + 0.018 * c1) * Math.sqrt(T1), b1(qt / 7290, 0.49, 1.11), Jt);
            et("power", (0.111 + 0.133 * J1 + 0.024 * It.boost) * Math.sqrt(T1) * (1 - 0.41 * G1), b1(qt / 6000, 0.56, 1.31), Ct);
            et("release", (0.012 + 0.074 * (1 - J1)) * ye, b1(qt / 6600, 0.56, 1.2), pt);
            const Pe = Math.max(0.65 * he, oe);
            const le = b1((It.lateral || 0) / 18, -1, 1);
            const me = 0.68 + 0.18 * R1 + 0.12 * Pe + 0.036 * It.drift - 0.16 * K1;
            const De = 0.39 * he * (1 - 0.55 * oe) * (1 - 0.61 * K1);
            const Ce = 0.213 * oe * (1 - 0.57 * K1);
            const un = (0.073 + 0.023 * y1 + 0.012 * Pe) * Math.sqrt(R1);
            const Ln = Math.min(1, y1 + 0.41 * Math.abs(le) + 0.56 * It.brake + 0.44 * K1);
            et("shell", (1.12 + 1.48 * Ln) * Math.sqrt(R1), 0.86 + 0.27 * R1 + 0.09 * y1, o1);
            et("scuff", De * (1 + 0.58 * le), me * 0.93, t1[0]);
            et("scuff", De * (1 - 0.58 * le), me * 0.97, t1[1], "scuffR", 0.42);
            et("slipTone", Ce * (1 + 0.45 * le), me * 0.73, h1[0]);
            et("slipTone", Ce * (1 - 0.45 * le), me * 0.766, h1[1], "slipToneR", 0.56);
            et("drift", 0.087 * Pe * (1 + 0.48 * le), me * 0.81, h1[0]);
            et("drift", 0.087 * Pe * (1 - 0.48 * le), me * 0.84, h1[1], "driftR", 0.47);
            et("spray", un * (1 + 0.23 * le), 0.78 + 0.31 * R1, t1[0]);
            et("spray", un * (1 - 0.23 * le), 0.8 + 0.31 * R1, t1[1], "sprayR", 0.37);
            et("rain", 0.44 + 0.36 * R1, 0.96 + 0.055 * R1, Zt);
            et("rain", 0.49, 0.91, n1, "roof", 0.54);
            Oe();
            if (W !== M1) {
                ut("dogs", B1 ? 0.126 : 0.158, (B1 ? 1.17 : 1.32) + 0.08 * c1, 0.1, e1);
                if (!B1 && W > 0 && Lt > 0.42) {
                    Vt = Lt;
                    Lt = 0;
                }
                W = M1;
            }
            if (Vt) {
                ut("lift", 0.28 + 0.57 * Vt, 0.87 + 0.18 * c1, 0.28, pt);
                Vt = 0;
            }
            const hn = _t > 0;
            const ae = Math.sin(It.s * 1.75 + s.time * 3);
            const we = le + 0.35 * ae > 0 ? 0 : 1;
            if (ft > 0.07 || hn) {
                const _e = Math.max(ft, _t);
                if (hn) {
                    st.rattle = 0;
                }
                ut("rattle", 0.08 + 0.21 * _e, (hn ? 0.71 : 0.85) + 0.086 * ae, 0.47, Qt[we]);
                if (ft > 0.07) {
                    ut("impact", 2 + 6 * ft, 1.15 + 0.12 * ae, 0.34, t1[we]);
                    ut("strut", 0.034 + 0.085 * ft, 0.84 + 0.12 * ae, 0.34, Qt[we]);
                }
            } else {
                if (V1 > 0.21 && F1 > 4) {
                    ut("damper", 0.27 + 0.78 * V1, 1.12 + 0.24 * ae, 0.19 + 0.07 * ae, Qt[we]);
                }
            }
            if (ce && F1 > 6 && ft <= 0.07 && !hn) {
                const _e = ae > 0;
                ut(_e ? "dash" : "trim", (0.57 + 0.39 * ce) * ce, 0.87 + 0.16 * Math.sin(It.s * 3.7), 0, _e ? Qt[1] : Jt);
            }
            ce = 0;
            if (z1 > 0.35 && F1 > 4) {
                ut("buckle", 0.11 + 0.24 * H1(z1), 0.68 + 0.09 * ae, 0.79, v);
            }
            if (q1) {
                ut("grit", 0.43 + 1.18 * q1, 1.13 + 0.19 * ae, 0.14, h1[It.x < 0 ? 0 : 1]);
            }
            if (Gt) {
                ut("splash", 0.36 * Math.sqrt(Gt.load), 0.85 + 0.22 * R1, 0.56, t1[Gt.side < 0 ? 0 : 1]);
            }
            q1 = 0;
            z1 = 0;
            V1 = 0;
            _t = 0;
            ft = 0;
            Gt = null;
        }
        function resume() {
            if (A.state !== "running" && !A.startRendering && !G) {
                G = true;
                A.resume().catch(()=>{}).finally(()=>{
                    G = false;
                });
            }
            w = false;
        }
        return {
            resume,
            update,
            hit,
            restart,
            listen,
            contact,
            splash
        };
    }
    reset();
    s.stage = {
        dt: dt_1,
        course,
        gears,
        wallLimit,
        gearbox,
        drive (i) {
            const n_impact = player.impact;
            _(player, i);
            if (player.impact > n_impact + 0.066) {
                c?.hit(player.impact);
            }
        },
        wake (i = false) {
            if (i) {
                u = !u;
            }
            if (!u) {
                prepareAudio();
                c ??= r;
                c?.resume();
            }
            c?.update();
        },
        listen (i) {
            c?.listen(i);
        },
        contact (i, A, w) {
            c?.contact(i, A, w);
        },
        splash (i) {
            c?.splash(i);
        },
        mix () {
            c?.update();
        }
    };
    return s;
})();

export { ge as stageSystem };
