/**
 * Rally stage simulation loop:
 * automatic demo driver vs. live player takeover, tyre longitudinal/lateral grip,
 * handbrake drift banking, boost burst, reverse gear, puddle/shoulder physics,
 * and suspension/camera frame synthesis.
 */
import {
  TAU as a1,
  clamp as b1,
  saturate as H1,
  lerp as Mt,
  smoothstep as B,
  valueNoise2D as Q1,
} from '../core/math.js';
import { SpringDamper as Vn } from '../core/spring.js';
import { stageSystem as ge } from '../audio/stageAudio.js';
import {
  SURVEY_SHAKE_X as Xs,
  SURVEY_SHAKE_Y as Ls,
} from './stageSurveyData.js';
import {
  PACE_SCALE as Ye,
  paceSurvey as ln,
  surveyStation as is,
  surveyTime as ls,
  stationToSurveyFrame as Hn,
  sampleSurveyTurn as Fo,
  lateralGripCurve as So,
} from './paceProfile.js';

function Lo(t, onAir) {
    const n = ge;
    const { player, stage } = n;
    const { dt: dt_1, course } = stage;
    if (t.length !== ln.length) {
        throw Error("Pace and forest surveys have different lengths");
    }
    course.yaw = t.heading;
    course.curvature = (v)=>t.heading(v + 0.5) - t.heading(v - 0.5);
    const p = 0.55;
    const m = is(228 / 30) + 10.4;
    const y = (v)=>{
        const ot = t.wrap(v);
        return ot >= m - 1.27 - 0.57 - 2.32 && ot <= m - 1.27 + 2 * 1.06 + 0.25 + 0.04 + 0.57 + 2.32;
    };
    course.width = (v, ot)=>{
        if (y(v)) {
            return (ot < 0 ? 3.13 : 3.48) - 0.294;
        }
        return t.width(v) + p;
    };
    const g = 1.345;
    const U = 9.81;
    course.tyres = (v, ot, it, Xt)=>{
        const { s, x, angle, slip } = v;
        const Z = v.reverse ? -1 : 1;
        const ft = Math.abs(x) + 0.872 * Math.cos(angle) + g * Math.abs(Math.sin(angle));
        const _t = y(s) ? 0 : B(-0.1, 0.25, ft - t.width(s));
        const Gt = (0.94 + 0.06 * B(19, 10, it)) * U * v.grip * (1 - (0.21 + 0.27 * B(8, 15, it)) * _t);
        const bt = 0.5 - b1(Z * 0.46 * v.traction / (2 * g * U), -0.18, 0.18);
        const Dt = v.reverse ? stage.gears[0] * 0.64 : v.top + 13 * v.boost;
        const Lt = v.reverse ? Math.min(4.6, (Dt - it) * 1.8) : Math.min((Dt - it) * 0.91, v.push * (1 - 0.48 * it / Dt) * (1 - 0.34 * B(12, 27, it)) + 8.8 * v.boost);
        const Vt = v.steer * So(it, v.reverse);
        const y1 = B(0.1, 0.27, Math.abs(Vt)) * B(5, 10, it);
        const _1 = Lt * (1 - 0.62 * y1) * v.throttle * (1 - 0.76 * B(0, 0.1, v.shift));
        const x1 = ot.brake ? -Gt : _1 - (1 - v.throttle) * (0.65 + 0.014 * it);
        const O1 = ot.brake ? 0.64 : 0.43;
        const v1 = v.reverse ? 0 : B(4, 10, it);
        const z1 = Math.atan2(g * v.yawRate, Math.max(5, it));
        const V1 = Gt * (1 + 0.1 * B(12, 20, it));
        const K1 = V1 * bt;
        const q1 = V1 * (1 - bt);
        const te = b1(O1 * x1, -K1, K1);
        const Le = b1((1 - O1) * x1 - v.drift * 0.25 * Gt, -q1, q1);
        const ve = Vt + slip - z1;
        const Te = v1 * K1 * Math.tanh(8 * ve / bt) * (1 - 0.82 * B(0.28, 0.55, Math.abs(ve)));
        const ce = v1 * q1 * Math.tanh(10 * (slip + z1) / (1 - bt)) * (1 - 0.15 * v.drift);
        const Ve = K1 / Math.max(K1, Math.hypot(te, Te));
        const he = q1 / Math.max(q1, Math.hypot(Le, ce));
        const oe = B(0.2, 0.5, Math.abs(v.steer));
        const re = v.reverse ? 1 : 1 + 0.08 * oe * (1 - _t) * (1 - v.drift);
        const ke = Math.sin(Vt);
        const fn = Math.cos(Vt);
        const Oe = Ve * (Te * re * fn + te * ke);
        const tn = he * ce * re;
        const Mn = Ve * (te * fn - Te * re * ke) + he * Le;
        v.traction = Mn * Math.cos(slip) - (Oe + tn) * Math.sin(slip);
        v.tyreForce = (Oe + tn) * Math.cos(slip) + Mn * Math.sin(slip);
        const en = t.grade(s);
        const X = 0.22 + 0.00065 * it * it + Z * U * en / Math.hypot(1, en);
        v.speed = it === 0 && !ot.gas && !ot.boost ? 0 : Math.max(0, it + (v.traction - X) * dt_1);
        const It = v.yawRate - v.tyreForce / Math.max(4, it);
        const qt = 9 * slip + 5 * It + 1.8 * (1 - Math.abs(v.steer)) * v.yawRate;
        const c1 = 0.246 * Math.tanh(1.8 * v.steer);
        const M1 = Mt((Oe - tn) / g - qt, 37 * (c1 - slip) - 10 * It, v.drift);
        const j1 = Gt * re / Math.max(1, it);
        const F1 = Z * b1(v.speed * Math.tan(Vt) / (2 * g), -j1, j1);
        v.yawRate = Mt(F1, v.yawRate + dt_1 * M1, v1);
        const R1 = v1 < 1 && angle * x * Z > 0 && Math.abs(x) >= stage.wallLimit(v) - 0.04;
        if (R1) {
            if (v.yawRate * x * Z > 0) {
                v.yawRate = 0;
            }
            v.yawRate -= 1.55 * v.speed * Math.sin(angle) / g;
        }
        const G1 = v.yawRate * dt_1;
        v.slip = Mt(R1 ? angle + G1 : 0, slip + G1 - v.tyreForce * dt_1 / Math.max(3, it), v1);
        const B1 = Z * 0.5 * (it + v.speed) * dt_1;
        const P1 = angle + 0.5 * (G1 - slip - v.slip);
        const T1 = course.curvature(s);
        const ye = P1 - 0.5 * T1 * B1 * Math.cos(P1) / (1 - T1 * x);
        const J1 = B1 * Math.sin(ye);
        v.s += B1 * Math.cos(ye) / (1 - T1 * (x + 0.5 * J1));
        v.x += J1;
        v.angle += G1 - (course.yaw(v.s) - course.yaw(s));
        v.vx = Z * v.speed * Math.sin(v.angle - v.slip);
        v.bank = v.burst = 0;
        Xt(v);
        v.accel = Z * (v.speed - it) / dt_1;
    };
    course.shoulder = (v)=>{
        if (y(v.s)) {
            return false;
        }
        const ot = stage.wallLimit(v);
        if (Math.abs(v.x) >= ot) {
            const it = Math.sign(v.x);
            const Xt = v.reverse ? -1 : 1;
            v.x = it * ot;
            if (v.vx * it > 0) {
                if (v.angle * it * Xt > 0) {
                    v.yawRate = b1(v.yawRate - 0.5 * Xt * v.vx / g, -0.9, 0.9);
                }
                const Yt = Math.abs(v.vx);
                const O = 0.27 * Yt * B(2, 8, Yt);
                v.speed = Math.max(0, v.speed * Math.cos(v.angle - v.slip) - O) * (1 - 0.16 * B(2.8, 11, Yt));
                if (Yt > 2.45) {
                    v.chassis.kick([
                        it * Math.min(1.83, 0.109 * Yt),
                        0.23
                    ]);
                    v.impact = Math.max(v.impact, H1(0.11 * Yt));
                }
                const z = Math.min(0.25 * Yt, 0.55 * v.speed);
                v.vx = -it * z;
                v.slip = v.angle + (v.speed ? Xt * it * Math.asin(z / v.speed) : 0);
            }
        }
        return true;
    };
    const t_line = t.line;
    const N = (v)=>0.65 * (t_line(v + 2) - t_line(v - 2)) * 0.25;
    const S = (v, ot)=>{
        const it = Math.floor(ot);
        const Xt = ot - it;
        return Mt(v[it], v[Math.min(599, it + 1)], Xt);
    };
    const _ = 1 / dt_1;
    let I = 0;
    let D = 0;
    let manual = false;
    let h = 0;
    let i = null;
    let A = false;
    const w = Math.round(0.25 / dt_1);
    let G = 0;
    let J = 0;
    let Q = 0;
    function dt(v) {
        const ot = Math.abs(v.turn) === 1 ? v.turn : 0;
        Q = ot ? (Q * ot > 0 ? Q : 0) + ot * dt_1 : 0;
        if (!v.turn || v.turn * player.steer < 0) {
            player.steer *= Math.exp(-8 * dt_1);
        }
        if (ot) {
            const it = Math.abs(Q);
            const Xt = 0.5 + 0.5 * B(0, 0.34, it);
            const Yt = 0.25 + 0.55 * B(0.02, 0.35, it) + 0.2 * B(0.3, 0.6, it);
            const O = Mt(Xt, Yt, B(4, 23, Math.abs(player.speed)));
            v = {
                ...v,
                turn: ot * Math.max(O, ot * player.yawRate < -0.1 ? 0.42 : 0)
            };
        }
        if (!player.speed && v.brake && !v.gas && !player.reverse) {
            if (++J >= Math.round(0.45 / dt_1)) {
                player.reverse = true;
                player.gear = 1;
                player.shift = 0.13;
            }
        } else {
            J = 0;
        }
        if (player.reverse && !player.speed && v.gas) {
            player.reverse = false;
            player.shift = 0.13;
        }
        if (!player.reverse) {
            return stage.drive(v);
        }
        player.speed = Math.abs(player.speed);
        stage.drive({
            turn: v.turn,
            gas: v.brake && !v.gas,
            brake: v.gas
        });
        if (player.speed) {
            player.speed = -player.speed;
        }
    }
    function j(time) {
        if (player.reverse) {
            dt({
                gas: true
            });
            if (player.speed < 0) {
                return;
            }
            player.reverse = false;
            h = ls(player.s) - time;
            i = {
                time,
                x: player.x - t_line(player.s),
                yaw: player.angle - N(player.s),
                steer: player.steer,
                slip: player.slip
            };
            return;
        }
        let ot = time + h;
        let it = ln.sample(ot);
        if (i) {
            const Lt = Math.min((player.top - player.speed) * 0.91, player.push * (1 - 0.48 * player.speed / player.top));
            const speed = b1(it.speed, Math.max(0, player.speed - 23.5 * dt_1), player.speed + Lt * dt_1);
            if (speed !== it.speed) {
                ot = ls(player.s + speed * dt_1);
                h = ot - time;
                it = {
                    ...ln.sample(ot),
                    speed,
                    accel: (speed - player.speed) / dt_1
                };
            } else if (time >= i.time + 1 && it.gear === player.gear) {
                i = null;
            }
        }
        const Xt = Fo(t, it.s);
        const Yt = i ? B(i.time + 1, i.time, time) : 0;
        const O = t_line(it.s) + (Yt ? i.x * Yt : 0);
        const z = N(it.s) + (Yt ? i.yaw * Yt : 0);
        const slip = Yt ? i.slip * Yt : 0;
        const Z = stage.gears[it.gear - 1];
        const ft = player.push * (1 - 0.48 * it.speed / player.top);
        const _t = 2.1 + 0.048 * it.speed;
        const throttle = H1((it.accel + _t) / (ft + _t));
        const bt = i ? {
            rpm: player.rpm,
            gear: player.gear,
            shift: player.shift
        } : null;
        Object.assign(player, {
            ...it,
            x: O,
            angle: z,
            steer: Yt ? Mt(Xt, i.steer, Yt) : Xt,
            throttle,
            brake: H1((-it.accel - _t) / (23.5 - _t)),
            travel: it.s,
            rpm: Math.max(940 + 1900 * throttle, it.speed / Z * 7660),
            vx: it.speed * Math.sin(z - slip),
            slip,
            drift: 0,
            boost: 0,
            impact: 0
        });
        if (bt) {
            stage.gearbox(Object.assign(player, bt));
            const Lt = stage.wallLimit(player);
            player.x = b1(player.x, -Lt, Lt);
        }
        const Dt = [
            b1(player.steer * 0.026 + course.curvature(it.s) * it.speed * it.speed * 0.00052, -0.048, 0.048),
            b1(it.accel * 0.00174, -0.035, 0.035)
        ];
        if (A) {
            [player.roll, player.pitch] = player.chassis.step(dt_1, Dt);
        } else {
            [player.roll, player.pitch] = Dt;
            player.chassis.set(Dt);
        }
    }
    const Pt = new Vn(3, 3.5, 0.43);
    const jt = new Vn(3, 3.3, 0.65);
    const Y = new Vn(1, 3.3, 0.92);
    const at = (v, ot)=>ot * Math.tanh(v / ot);
    const V = is(109 / 30) + 5.32;
    const K = is(465 / 30) + 4;
    const [st, Ot, gt, vt] = t.poolSite;
    function Nt(v, ot) {
        v = t.wrap(v);
        const it = y(v) ? 0 : B(-0.22, 0.18, Math.abs(ot) - t.width(v));
        const Xt = B(17.2, 9.2, Math.abs(v - K + 4.7)) * B(1.77, 0.88, Math.abs(ot + 1.18));
        const Yt = (ft)=>17 * (Q1(0.42 * ft, 8 + 0.29 * ot) - 0.5) + (16 + 18 * it + 10 * Xt) * (Q1(0.95 * ft, 29 + 1.37 * ot) - 0.5);
        const O = v > 1900 ? Mt(Yt(v), Yt(v - t.length), B(1900, 1984, v)) : Yt(v);
        const z = B(1.23, 0.8, Math.abs(v - m - 0.66 + 0.061 * ot));
        const W = B(0.58, 0.3, Math.abs(ot + 1.76)) * (B(1.47, 0.97, Math.abs(v - V + 17)) + B(0.92, 0.47, Math.abs(v - V - 2)));
        const Z = H1(1 - ((v - st) / gt) ** 2 - ((ot - Ot) / vt) ** 2);
        return O + 16 * z - 12 * W - 14 * Z;
    }
    const et = new Vn(3, 3.45, 0.67);
    const ut = new Vn(2, 9.1, 0.34);
    let Tt;
    let tt;
    let pt;
    function Ct(v, ot, it, Xt) {
        const { s, x, angle, speed, roll, pitch } = player;
        const _t = Math.sin(angle);
        const Gt = Math.cos(angle);
        const bt = Math.abs(speed);
        const Dt = B(0, 15, bt);
        const Lt = (re, ke)=>Dt * Nt(s + re * Gt - ke * _t, x + re * _t + ke * Gt);
        const Vt = Lt(g, -0.872);
        const y1 = Lt(g, 0.872);
        const _1 = Lt(-1.343, -0.887);
        const x1 = Lt(-1.343, 0.887);
        const O1 = 0.5 * (Vt + y1);
        const v1 = 0.5 * (_1 + x1);
        const z1 = 0.5 * (O1 + v1);
        const V1 = 0.5 * (y1 + x1 - Vt - _1);
        const K1 = [
            z1,
            at(roll + 0.00085 * it + V1 / 1759, 0.055),
            at((player.reverse ? -pitch : pitch) + 0.00053 * ot + (O1 - v1) / 2688, 0.041)
        ];
        if (v) {
            et.set(K1);
            ut.set();
        } else {
            const [re] = et.step(dt_1, K1);
            ut.step(dt_1, [
                at(0.31 * it - 0.79 * V1, 11),
                at(2.81 * (re - 0.72 * O1 - 0.28 * v1) - 0.32 * ot, 27)
            ]);
        }
        const q1 = Hn(s);
        const te = b1(q1, 0, 599);
        const Le = ln.surveySpeed(q1 / 30);
        const ve = 1 - speed / Le;
        pt = v ? ve : Mt(pt, ve, 1 - Math.exp(-18 * dt_1));
        const ce = B(-24, 0, q1) * B(623, 599, q1) * B(0, 15, (1 - pt) * Le) * B(1.6, 0.2, Math.abs(x - t_line(s))) * B(0.62, 0.25, Math.abs(pt));
        const Ve = 1 - ce * (1 - 0.6 * B(0, 0.32, Math.abs(pt)));
        const he = 0.4 * B(0, 0.28, pt) * B(0, 1, te) * B(599, 598, te);
        const oe = (re, ke, fn)=>{
            const Oe = S(re, te);
            const tn = he * (Oe - 0.5 * (S(re, Math.max(0, te - 1)) + S(re, Math.min(599, te + 1))));
            return ce * Oe + (ce * tn + Ve * fn) * (1 - ce * B(0.46, 1, Math.abs(Oe) / ke));
        };
        Tt = oe(Xs, 11, ut.x[0]);
        tt = oe(Ls, 32, ut.x[1]);
        return ce * Xt + Ve * at(0.95 * (et.x[0] - z1), 10);
    }
    let e1;
    let u1;
    let Jt;
    function o1(v = false, ot) {
        const { s, speed, angle, slip, pitch, roll } = player;
        const Z = course.yaw(s);
        const ft = Z + angle - slip;
        const _t = v ? 0 : (speed - e1) / dt_1;
        const Gt = v ? 0 : (ft - u1) * 0.5 * (speed + e1) / dt_1;
        player.lateral = Gt;
        player.lap = 1 + Math.floor(s / t.length);
        e1 = speed;
        u1 = ft;
        const bt = speed * speed * (t.grade(s + g) - t.grade(s - g)) / (2 * g);
        let Dt = 0;
        const Lt = Hn(s + g);
        if (Lt > -4 && Lt < 603 && speed > 0) {
            const V1 = (q1)=>S(Ls, b1(Lt + q1, 0, 599));
            Dt = 0.3 * (V1(0) - 0.25 * (V1(-4) + V1(-3) + V1(3) + V1(4)) + 1.2 * (V1(1) - V1(-1))) * (speed / ln.surveySpeed(Lt / 30)) ** 2;
        }
        const Vt = Ct(v, _t, Gt, Dt);
        if (v) {
            Jt = 0;
        }
        const y1 = Math.max(0, -Vt) / 11.5;
        Jt += (y1 - Jt) * (y1 > Jt ? 0.34 : 0.08);
        ot?.(Vt, bt, _t);
        const _1 = Vt * (Vt < 0 ? 0.5 : 0.5 + 0.94 * H1(Jt));
        const x1 = 1000 / (a1 * Pt.f) ** 2;
        const O1 = [
            at(-0.292 * x1 * Gt - 74 * roll, 14) / (1 + 2 * Jt * Jt),
            at(_1 - 0.146 * x1 * bt, 13),
            at(0.333 * x1 * _t + 95 * pitch, 17)
        ];
        const z1 = [
            0.64 * b1(course.yaw(s + 6 + 0.59 * speed) - Z - angle + N(s), -0.36, 0.36) + 0.082 * player.steer
        ];
        if (v) {
            Pt.set();
            jt.set();
            Y.set(z1);
        } else {
            const [V1, K1, q1] = Pt.step(dt_1, O1);
            jt.step(dt_1, [
                1.36 * V1,
                1.38 * K1,
                1.35 * q1
            ]);
            Y.step(dt_1, z1);
        }
    }
    const Zt = (v)=>Math.round(v * 1000000) / 1000000 || 0;
    function n1() {
        return {
            chest: Array.from(Pt.x, Zt),
            head: Array.from(jt.x, Zt),
            yaw: Zt(Y.x[0])
        };
    }
    function restart() {
        A = false;
        manual = false;
        i = null;
        G = 0;
        h = 0;
        D = 0;
        I = 0;
        n.reset();
        player.reverse = false;
        player.yawRate = player.traction = J = Q = 0;
        player.top *= Ye;
        player.push *= Ye * Ye;
        j(0);
        o1(true);
    }
    function handBack() {
        if (manual) {
            Q = 0;
            J = 0;
            h = ls(player.s) - n.time;
            i = {
                time: n.time,
                x: player.x - t_line(player.s),
                yaw: player.angle - N(player.s),
                steer: player.steer,
                slip: player.slip
            };
            A = true;
            manual = false;
        }
    }
    function advance(v, ot) {
        if (n.phase !== "paused") {
            if (ot && !manual) {
                player.yawRate = player.lateral / Math.max(3, player.speed);
                player.traction = player.accel;
                manual = true;
            }
            for(D += v; D + 1e-10 >= dt_1;){
                D -= dt_1;
                n.time = ++I / _;
                const it = manual || i;
                if (manual) {
                    dt(ot || {});
                } else {
                    j(n.time);
                }
                o1(false, stage.contact);
                if (it) {
                    onAir?.(n.time, player);
                }
                G = b1(G + (manual ? 1 : -1), 0, w);
            }
        }
    }
    function frame() {
        const { s, speed, gear, steer, rpm, lateral, lap } = player;
        return {
            t: n.time,
            s,
            lap,
            speed,
            steer,
            lateral,
            gear: player.reverse ? -1 : gear,
            rpm: H1(rpm / 7660),
            x: player.x - t_line(s),
            yaw: player.angle - N(s),
            shakeX: Zt(Tt),
            shakeY: Zt(tt),
            rideRoll: Zt(et.x[1]),
            ridePitch: Zt(et.x[2]),
            manual,
            manualLook: B(0, w, G),
            driver: n1()
        };
    }
    return {
        restart,
        handBack,
        advance,
        frame
    };
}

export { Lo as createRaceController };
