/**
 * Implicit Euler multi-channel damped harmonic spring solver (chassis & camera dynamics).
 */
import { TAU as a1 } from './math.js';

class Vn {
    constructor(e = 3, n = 4, s = 1){
        this.x = new Float64Array(e);
        this.v = new Float64Array(e);
        this.f = n;
        this.z = s;
    }
    step(e, n, s = this.f, c = this.z) {
        const r = a1 * s;
        const u = r * r;
        const p = 2 * c * r;
        const m = 1 / (1 + e * p + e * e * u);
        const y = this.x;
        const g = this.v;
        for(let U = 0; U < y.length; U++){
            const k = n ? n[U] : 0;
            g[U] = (g[U] + e * u * (k - y[U])) * m;
            y[U] += e * g[U];
        }
        return y;
    }
    kick(e, n = 1) {
        for(let s = 0; s < this.v.length; s++){
            this.v[s] += (e[s] || 0) * n;
        }
        return this;
    }
    set(e) {
        for(let n = 0; n < this.x.length; n++){
            this.x[n] = e ? e[n] : 0;
            this.v[n] = 0;
        }
        return this;
    }
}

export { Vn as SpringDamper };
