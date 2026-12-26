/**
 * Cubic Hermite pace survey profile over the 2048m forest loop:
 * computes station-to-time, time-to-station, gear shift schedules,
 * cornering steering targets, and lateral grip curve.
 */
import {
  clamp as b1,
  lerp as Mt,
  smoothstep as B,
} from '../core/math.js';
import { stageSystem as ge } from '../audio/stageAudio.js';
import { SURVEY_TURN_PROFILE as Ys } from './stageSurveyData.js';

const Ye = 1;
const ln = (()=>{
    const gears = ge.stage.gears;
    const e = 28 / (gears[3] * 0.83);
    for(let i = 0; i < gears.length; i++){
        gears[i] *= e;
    }
    const n = gears[3];
    const s = gears[2];
    const r = [
        [
            0,
            n
        ],
        [
            47,
            35
        ],
        [
            92,
            n * 0.83
        ],
        [
            129,
            25
        ],
        [
            174,
            27
        ],
        [
            218,
            29
        ],
        [
            260,
            n
        ],
        [
            313,
            36
        ],
        [
            371,
            35
        ],
        [
            395,
            33.4
        ],
        [
            406,
            n * 0.83
        ],
        [
            419,
            s * 0.83
        ],
        [
            437,
            19
        ],
        [
            465,
            18.5
        ],
        [
            496,
            21
        ],
        [
            536,
            s
        ],
        [
            581,
            n
        ],
        [
            602,
            35
        ],
        [
            665,
            31
        ],
        [
            735,
            27
        ]
    ].map(([i, v])=>({
            t: i / 30,
            v,
            s: 0
        }));
    const u = (i, A)=>(A.v - i.v) / (A.t - i.t);
    for(let i = 0; i < r.length; i++){
        const A = r[i];
        const w = i ? u(r[i - 1], A) : 0;
        const G = i + 1 < r.length ? u(A, r[i + 1]) : 0;
        A.a = w * G > 0 ? 2 * w * G / (w + G) : 0;
    }
    function p(i, A) {
        const w = A - i.t;
        return i.s + w * (i.v + w * (i.a / 2 + w * (i.b / 3 + w * i.c / 4)));
    }
    for(let i = 0; i < r.length; i++){
        const A = r[i];
        const w = r[i + 1];
        A.b = A.c = 0;
        if (!w) {
            break;
        }
        const G = w.t - A.t;
        A.b = (3 * u(A, w) - 2 * A.a - w.a) / G;
        A.c = (A.a + w.a - 2 * u(A, w)) / (G * G);
        w.s = p(A, w.t);
    }
    const m = [
        [
            780,
            25
        ],
        [
            818,
            28.5
        ],
        [
            882,
            21
        ],
        [
            978,
            31
        ],
        [
            1046,
            25.5
        ],
        [
            1124,
            34.5
        ],
        [
            1186,
            25
        ],
        [
            1270,
            28
        ],
        [
            1344,
            33
        ],
        [
            1402,
            23
        ],
        [
            1486,
            34.5
        ],
        [
            1540,
            25.5
        ],
        [
            1614,
            29
        ],
        [
            1713,
            35
        ],
        [
            1816,
            21
        ],
        [
            1884,
            29.5
        ],
        [
            1944,
            26.5
        ],
        [
            2024,
            34.5
        ],
        [
            2048,
            n
        ]
    ];
    for (const [i, A] of m){
        const w = r.at(-1);
        const G = 2 * (i - w.s) / (w.v + A);
        w.b = 3 * (A - w.v) / (G * G);
        w.c = -2 * (A - w.v) / (G * G * G);
        r.push({
            s: i,
            v: A,
            t: w.t + G,
            a: 0,
            b: 0,
            c: 0
        });
    }
    const { s: s_1, t: t_1 } = r.at(-1);
    const U = (i)=>{
        let lo = 0;
        let hi = r.length - 1;
        while (lo < hi) {
            const mid = (lo + hi + 1) >> 1;
            if (r[mid].t <= i) lo = mid;
            else hi = mid - 1;
        }
        return r[lo];
    };
    function surveyStation(i) {
        const A = Math.floor(i / t_1);
        const w = i - A * t_1;
        return A * s_1 + p(U(w), w);
    }
    function surveyTime(i) {
        const A = Math.floor(i / s_1);
        i -= A * s_1;
        let lo = 0;
        let hi = r.length - 1;
        while (lo < hi) {
            const mid = (lo + hi + 1) >> 1;
            if (r[mid].s <= i) lo = mid;
            else hi = mid - 1;
        }
        const w = r[lo];
        let G = w.t + (i - w.s) / w.v;
        for(let J = 0; J < 5; J++){
            G -= (p(w, G) - i) / S(w, G);
        }
        return A * t_1 + G;
    }
    function S(i, A) {
        const w = A - i.t;
        return i.v + w * (i.a + w * (i.b + w * i.c));
    }
    const _ = [
        [
            92,
            4,
            0.13
        ],
        [
            260,
            5,
            0.155
        ],
        [
            406,
            4,
            0.13
        ],
        [
            419,
            3,
            0.13
        ],
        [
            536,
            4,
            0.155
        ],
        [
            581,
            5,
            0.155
        ]
    ].map(([i, A, w])=>[
            i / 30,
            A,
            w
        ]);
    const I = 1 + gears.findIndex((i)=>i > r[0].v * Ye);
    const D = _.length ? r.findIndex((i)=>i.t > _.at(-1)[0]) : 0;
    for(let i = D; i < r.length - 1; i++){
        const A = r[i];
        const w = r[i + 1];
        const G = w.v > A.v;
        let J = _.at(-1)?.[1] ?? I;
        while(G ? w.v * Ye >= gears[J - 1] : w.v * Ye < gears[J - 2] * 0.83){
            const Q = (G ? gears[J - 1] : gears[J - 2] * 0.83) / Ye;
            let dt = A.t;
            let j = w.t;
            for(let Pt = 0; Pt < 40; Pt++){
                const jt = (dt + j) / 2;
                if (S(A, jt) < Q === G) {
                    dt = jt;
                } else {
                    j = jt;
                }
            }
            J += G ? 1 : -1;
            _.push([
                j,
                J,
                G ? 0.155 : 0.13
            ]);
        }
    }
    function sample(i) {
        i *= Ye;
        const A = Math.floor(i / t_1);
        const w = i - A * t_1;
        const G = U(w);
        const J = w - G.t;
        const thresh = w + Number.EPSILON * Math.abs(i) * 2;
        let Q;
        if (_.length && _[0][0] <= thresh) {
            let lo = 0;
            let hi = _.length - 1;
            while (lo < hi) {
                const mid = (lo + hi + 1) >> 1;
                if (_[mid][0] <= thresh) lo = mid;
                else hi = mid - 1;
            }
            Q = _[lo];
        }
        return {
            s: A * s_1 + p(G, w),
            speed: S(G, w) * Ye,
            accel: (G.a + J * (2 * G.b + 3 * J * G.c)) * Ye * Ye,
            gear: Q?.[1] ?? I,
            shift: Q ? Math.max(0, Q[2] - (w - Q[0]) / Ye) : 0
        };
    }
    function surveySpeed(i) {
        const A = i - t_1 * Math.floor(i / t_1);
        return S(U(A), A);
    }
    return {
        time: (i)=>surveyTime(i) / Ye,
        sample,
        length: s_1,
        surveyStation,
        surveyTime,
        surveySpeed
    };
})();
function is(t) {
    return ln.surveyStation(t);
}
function ls(t) {
    return ln.time(t);
}
function Hn(t) {
    const { length } = ln;
    return 30 * ln.surveyTime(t - length * Math.round(t / length));
}
function Fo(t, e) {
    const n = Hn(e);
    const s = b1(n, 0, 599);
    const c = Math.floor(s);
    const r = Mt(Ys[c], Ys[Math.min(599, c + 1)], s - c) / 55;
    return Mt(t.turn(e), r, B(-26, 0, n) * B(625, 599, n));
}
function So(t, e = false) {
    const n = e ? 0 : 0.039 * B(5, 6.5, t) * B(8, 6.5, t);
    return 0.15 + 0.54 / (1 + (t / 8.8) ** 3) + n;
}

export {
  Ye as PACE_SCALE,
  ln as paceSurvey,
  is as surveyStation,
  ls as surveyTime,
  Hn as stationToSurveyFrame,
  Fo as sampleSurveyTurn,
  So as lateralGripCurve,
};
