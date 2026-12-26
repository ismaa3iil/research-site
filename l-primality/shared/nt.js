/* nt.js — number theory for the series "L & Primality".
 *
 * One classic script, no modules. In a page: <script src="../shared/nt.js"></script> gives a global NT.
 * In Node: const NT = require('./nt.js')  (or vm.runInThisContext of the file text).
 *
 * CONVENTIONS
 *  - Inputs: Number (safe integer), BigInt, or a string. Strings may be expressions: NT.parse("2^67-1"),
 *    "10^16+61", "3*5*17", "R(19)" (repunit), "Phi(7,10)" are all accepted wherever an integer is expected.
 *  - Outputs: integers are "auto-narrowed": a Number when |x| <= 2^53-1, a BigInt otherwise. Use String(x)
 *    to print and NT.B(x) to get a BigInt for further arithmetic when you do not know the size.
 *  - Status words used throughout: 'proved' (a deterministic argument), 'probable' (BPSW, no proof).
 *
 * PRIMALITY: n < 3,317,044,064,679,887,385,961,981 (psi_13, Sorenson-Webster 2015, quoted from memory):
 *   strong tests to the first 13 prime bases are a proof. Above: BPSW (strong base 2 + strong Lucas,
 *   Selfridge parameters) gives 'probable'; NT.provePrime() then tries an N-1 (Pocklington / BLS) proof.
 */
function NT_FACTORY(root) {
  'use strict';
  const NT = {};
  const MAXS = Number.MAX_SAFE_INTEGER, MAXSB = BigInt(MAXS);
  const TWO32 = 4294967296;

  // ------------------------------------------------------------------ conversions and parsing
  function nar(x) { return (typeof x === 'bigint' && x <= MAXSB && x >= -MAXSB) ? Number(x) : x; }
  function B(x) {
    if (typeof x === 'bigint') return x;
    if (typeof x === 'number') { if (!Number.isInteger(x)) throw new Error('not an integer: ' + x); return BigInt(x); }
    if (x === null || x === undefined) throw new Error('missing integer');
    return parse(String(x));
  }
  NT.B = B; NT.nar = nar;
  NT.N = x => { const v = B(x); if (v > MAXSB || v < -MAXSB) throw new Error('too large for Number: ' + v); return Number(v); };
  NT.isSafe = x => { const v = B(x); return v <= MAXSB && v >= -MAXSB; };

  /* parse: integer expressions with + - * / (exact) % ^ ! ( ), and functions R(k) repunit, Phi(k,x),
     M(p)=2^p-1, F(k)=2^(2^k)+1. Spaces, underscores and thin separators inside numbers are ignored. */
  function parse(s) {
    s = String(s).replace(/[\s_\u2009\u202f']/g, '').replace(/\*\*/g, '^').replace(/\u00b7|\u00d7/g, '*').replace(/\u2212/g, '-');
    if (/^-?\d+$/.test(s)) return BigInt(s);
    let i = 0;
    const peek = () => s[i];
    function expect(c) { if (s[i] !== c) throw new Error('expected "' + c + '" at position ' + i + ' in ' + s); i++; }
    function primary() {
      let c = peek();
      if (c === '(') { i++; const v = expr(); expect(')'); return v; }
      if (c === '-') { i++; return -factorial(); }
      if (c === '+') { i++; return factorial(); }
      if (/\d/.test(c)) { let j = i; while (i < s.length && /\d/.test(s[i])) i++; let v = BigInt(s.slice(j, i));
        if (s[i] === 'e' || s[i] === 'E') { i++; let k = i; while (i < s.length && /\d/.test(s[i])) i++; v *= 10n ** BigInt(s.slice(k, i)); }
        return v; }
      if (/[A-Za-z]/.test(c)) { let j = i; while (i < s.length && /[A-Za-z]/.test(s[i])) i++; const name = s.slice(j, i);
        expect('('); const args = [expr()]; while (s[i] === ',') { i++; args.push(expr()); } expect(')');
        if (name === 'R') return args.length > 1 ? (args[1] ** args[0] - 1n) / (args[1] - 1n) : (10n ** args[0] - 1n) / 9n;
        if (name === 'Phi' || name === 'cyclo') return B(cycloValue(Number(args[0]), args.length > 1 ? args[1] : 10n));
        if (name === 'phi') return B(NT.phi(args[0]));
        if (name === 'lambda') return B(NT.lambda(args[0]));
        if (name === 'M') return 2n ** args[0] - 1n;
        if (name === 'F') return 2n ** (2n ** args[0]) + 1n;
        if (name === 'gcd') return B(gcd(args[0], args[1]));
        if (name === 'lcm') return B(lcm(args[0], args[1]));
        if (name === 'nextprime') { let x = args[0] + 1n; while (!isPrimeB(x)) x++; return x; }
        throw new Error('unknown function ' + name + ' (known: R, Phi, phi, lambda, M, F, gcd, lcm, nextprime)');
      }
      throw new Error('unexpected "' + (c === undefined ? 'end' : c) + '" at position ' + i + ' in ' + s);
    }
    function factorial() { let v = primary(); while (s[i] === '!') { i++; if (v > 5000n) throw new Error('factorial too large'); let f = 1n; for (let k = 2n; k <= v; k++) f *= k; v = f; } return v; }
    function power() { const b = factorial(); if (s[i] === '^') { i++; const e = power(); if (e < 0n) throw new Error('negative exponent'); if (e > 1000000n) throw new Error('exponent too large'); return b ** e; } return b; }
    function term() { let v = power(); for (;;) { const c = peek();
      if (c === '*') { i++; v *= power(); } else if (c === '/') { i++; const w = power(); if (w === 0n || v % w !== 0n) throw new Error('inexact division'); v /= w; }
      else if (c === '%') { i++; const w = power(); v = ((v % w) + w) % w; } else return v; } }
    function expr() { let v = term(); for (;;) { const c = peek(); if (c === '+') { i++; v += term(); } else if (c === '-') { i++; v -= term(); } else return v; } }
    const v = expr(); if (i !== s.length) throw new Error('unexpected "' + s[i] + '" at position ' + i);
    return v;
  }
  NT.parse = s => nar(parse(s));

  // ------------------------------------------------------------------ basic arithmetic
  const absB = x => x < 0n ? -x : x;
  function gcdB(a, b) { a = absB(a); b = absB(b); while (b) { const t = a % b; a = b; b = t; } return a; }
  function gcdN(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { const t = a % b; a = b; b = t; } return a; }
  function gcd(a, b) { if (typeof a === 'number' && typeof b === 'number') return gcdN(a, b); return nar(gcdB(B(a), B(b))); }
  function lcmB(a, b) { if (a === 0n || b === 0n) return 0n; return absB(a / gcdB(a, b) * b); }
  function lcm(a, b) { return nar(lcmB(B(a), B(b))); }
  const modB = (a, m) => { const r = a % m; return r < 0n ? r + m : r; };
  function egcdB(a, b) { let [r0, r1, s0, s1, t0, t1] = [a, b, 1n, 0n, 0n, 1n]; while (r1) { const q = r0 / r1; [r0, r1] = [r1, r0 - q * r1]; [s0, s1] = [s1, s0 - q * s1]; [t0, t1] = [t1, t0 - q * t1]; } return [r0, s0, t0]; }
  function modinvB(a, m) { const [g, x] = egcdB(modB(a, m), m); if (g !== 1n) return null; return modB(x, m); }
  NT.gcd = gcd; NT.lcm = lcm;
  NT.lcmList = arr => nar(arr.reduce((a, x) => lcmB(a, B(x)), 1n));
  NT.mod = (a, m) => nar(modB(B(a), B(m)));
  NT.egcd = (a, b) => egcdB(B(a), B(b)).map(nar);
  NT.modinv = (a, m) => { const r = modinvB(B(a), B(m)); return r === null ? null : nar(r); };

  // multiplication mod m for Number m < 2^32
  function mulmodN(a, b, m) { const p = a * b; if (p <= MAXS) return p % m; const bh = Math.floor(b / 65536), bl = b % 65536; return ((a * bh % m) * 65536 + a * bl) % m; }
  function powmodN(b, e, m, ops) { // b,e,m Numbers, m < 2^32
    if (m === 1) return 0; let r = 1; b %= m; if (b < 0) b += m;
    while (e > 0) { if (e % 2 === 1) { r = mulmodN(r, b, m); if (ops) ops.mul++; } e = Math.floor(e / 2); if (e > 0) { b = mulmodN(b, b, m); if (ops) ops.mul++; } }
    return r;
  }
  function powmodB(b, e, m, ops) {
    if (m === 1n) return 0n;
    if (e < 0n) { const inv = modinvB(b, m); if (inv === null) throw new Error('not invertible'); b = inv; e = -e; }
    if (m < 4294967296n && e <= MAXSB) return BigInt(powmodN(Number(modB(b, m)), Number(e), Number(m), ops));
    let r = 1n; b = modB(b, m);
    while (e > 0n) { if (e & 1n) { r = r * b % m; if (ops) ops.mul++; } e >>= 1n; if (e > 0n) { b = b * b % m; if (ops) ops.mul++; } }
    return r;
  }
  NT.modpow = (b, e, m, ops) => {
    if (typeof b === 'number' && typeof e === 'number' && typeof m === 'number' && m < TWO32 && e >= 0) return powmodN(b, e, m, ops);
    return nar(powmodB(B(b), B(e), B(m), ops));
  };
  NT.modmul = (a, b, m) => nar(modB(B(a) * B(b), B(m)));

  /* crt(residues, moduli): the solution x mod M of x = r_i (mod m_i) (moduli need not be coprime);
     returns {r, m} or null if inconsistent. */
  function crtB(rs, ms) {
    let r = 0n, m = 1n;
    for (let k = 0; k < rs.length; k++) {
      const r2 = modB(B(rs[k]), B(ms[k])), m2 = B(ms[k]);
      const g = gcdB(m, m2);
      if ((r2 - r) % g !== 0n) return null;
      const l = m / g * m2;
      const inv = modinvB((m / g) % (m2 / g), m2 / g);
      const t = modB(((r2 - r) / g) * (inv === null ? 0n : inv), m2 / g);
      r = modB(r + m * t, l); m = l;
    }
    return { r, m };
  }
  NT.crt = (rs, ms) => { const x = crtB(rs, ms); return x ? { r: nar(x.r), m: nar(x.m) } : null; };

  function isqrtB(n) { if (n < 0n) throw new Error('negative'); if (n < 2n) return n;
    if (n <= MAXSB) { let x = BigInt(Math.floor(Math.sqrt(Number(n)))); while (x * x > n) x--; while ((x + 1n) * (x + 1n) <= n) x++; return x; }
    let x = 1n << BigInt((n.toString(2).length >> 1) + 1); for (;;) { const y = (x + n / x) >> 1n; if (y >= x) return x; x = y; } }
  function irootB(n, k) { if (k === 1) return n; if (n < 2n) return n; const K = BigInt(k);
    let x = 1n << BigInt(Math.floor(n.toString(2).length / k) + 1);
    for (;;) { const y = ((K - 1n) * x + n / (x ** (K - 1n))) / K; if (y >= x) break; x = y; }
    while (x ** K > n) x--; while ((x + 1n) ** K <= n) x++; return x; }
  NT.isqrt = n => nar(isqrtB(B(n)));
  NT.iroot = (n, k) => nar(irootB(B(n), k));
  NT.isSquare = n => { const v = B(n); if (v < 0n) return false; const r = isqrtB(v); return r * r === v; };
  /* perfectPower(n): {base, exp} with exp maximal (exp = 1 if n is not a perfect power) */
  function perfectPowerB(n) { if (n < 4n) return { base: n, exp: 1 }; let best = { base: n, exp: 1 }; const bits = n.toString(2).length;
    for (let k = 2; k <= bits; k++) { const r = irootB(n, k); if (r < 2n) break; if (r ** BigInt(k) === n) best = { base: r, exp: k }; }
    // reduce base further
    if (best.exp > 1) { const inner = perfectPowerB(best.base); if (inner.exp > 1) best = { base: inner.base, exp: inner.exp * best.exp }; }
    return best; }
  NT.perfectPower = n => { const r = perfectPowerB(B(n)); return { base: nar(r.base), exp: r.exp }; };
  NT.digits = (n, b = 10) => B(n).toString(Number(b)).length;
  NT.log10 = n => { const s = B(n).toString(); return s.length > 15 ? Math.log10(Number('0.' + s.slice(0, 17))) + s.length : Math.log10(Number(s)); };
  NT.ln = n => NT.log10(n) * Math.LN10;
  NT.v = (p, n) => { p = B(p); n = B(n); let k = 0; if (n === 0n) return Infinity; while (n % p === 0n) { n /= p; k++; } return k; };

  // ------------------------------------------------------------------ small primes
  const SMALL_LIMIT = 1 << 16;
  const smallPrimes = (function () { const s = new Uint8Array(SMALL_LIMIT + 1); const out = []; for (let i = 2; i <= SMALL_LIMIT; i++) { if (!s[i]) { out.push(i); for (let j = i * i; j <= SMALL_LIMIT; j += i) s[j] = 1; } } return out; })();
  NT.smallPrimes = smallPrimes;
  NT.primesUpTo = function (N) { N = Number(N); const s = new Uint8Array(N + 1); const out = []; for (let i = 2; i <= N; i++) { if (!s[i]) { out.push(i); if (i * i <= N) for (let j = i * i; j <= N; j += i) s[j] = 1; } } return out; };

  // ------------------------------------------------------------------ primality
  const PSI13 = 3317044064679887385961981n;
  const BASES13 = [2n, 3n, 5n, 7n, 11n, 13n, 17n, 19n, 23n, 29n, 31n, 37n, 41n];
  function strongB(n, b) { // n odd > 2
    b = modB(b, n); if (b === 0n || b === 1n || b === n - 1n) return true;
    let t = n - 1n, s = 0; while ((t & 1n) === 0n) { t >>= 1n; s++; }
    let x = powmodB(b, t, n); if (x === 1n || x === n - 1n) return true;
    for (let i = 1; i < s; i++) { x = x * x % n; if (x === n - 1n) return true; if (x === 1n) return false; }
    return false;
  }
  function strongN(n, b) { // Number n < 2^32 odd
    b %= n; if (b === 0 || b === 1 || b === n - 1) return true;
    let t = n - 1, s = 0; while (t % 2 === 0) { t /= 2; s++; }
    let x = powmodN(b, t, n); if (x === 1 || x === n - 1) return true;
    for (let i = 1; i < s; i++) { x = mulmodN(x, x, n); if (x === n - 1) return true; if (x === 1) return false; }
    return false;
  }
  function jacobiB(a, n) { // n odd positive
    a = modB(a, n); let r = 1;
    while (a !== 0n) { while ((a & 1n) === 0n) { a >>= 1n; const m8 = n & 7n; if (m8 === 3n || m8 === 5n) r = -r; } [a, n] = [n, a]; if ((a & 3n) === 3n && (n & 3n) === 3n) r = -r; a %= n; }
    return n === 1n ? r : 0;
  }
  NT.jacobi = (a, n) => jacobiB(B(a), B(n));
  function strongLucasB(n) { // Selfridge method A, n odd, not a square
    let D = 5n, k = 0;
    for (;;) { const j = jacobiB(D, n); if (j === -1) break; if (j === 0 && absB(D) !== n) return false; D = D > 0n ? -(D + 2n) : -D + 2n; if (++k === 20 && isqrtB(n) ** 2n === n) return false; }
    const P = 1n, Q = (1n - D) / 4n;
    let d = n + 1n, s = 0; while ((d & 1n) === 0n) { d >>= 1n; s++; }
    const half = x => modB((x & 1n) ? x + n : x, n) / 1n;
    const h2 = x => { x = modB(x, n); return (x & 1n) ? (x + n) >> 1n : x >> 1n; };
    let U = 1n, V = P, Qk = modB(Q, n);
    const bits = d.toString(2);
    for (let i = 1; i < bits.length; i++) {
      U = U * V % n; V = modB(V * V - 2n * Qk, n); Qk = Qk * Qk % n;
      if (bits[i] === '1') { const U2 = h2(P * U + V), V2 = h2(D * U + P * V); U = U2; V = V2; Qk = modB(Qk * Q, n); }
    }
    void half;
    if (U === 0n || V === 0n) return true;
    for (let r = 1; r < s; r++) { V = modB(V * V - 2n * Qk, n); if (V === 0n) return true; Qk = Qk * Qk % n; }
    return false;
  }
  function isPrimeB(n) {
    if (n < 2n) return false;
    if (n < 4294967296n) return isPrimeN(Number(n));
    for (let i = 0; i < 60; i++) { const p = BigInt(smallPrimes[i]); if (n % p === 0n) return n === p; }
    if (n < PSI13) { for (const b of BASES13) if (!strongB(n, b)) return false; return true; }
    if (!strongB(n, 2n)) return false;
    if (isqrtB(n) ** 2n === n) return false;
    return strongLucasB(n);
  }
  function isPrimeN(n) {
    if (n < 2) return false;
    for (let i = 0; i < 25; i++) { const p = smallPrimes[i]; if (n % p === 0) return n === p; }
    if (n < 10201) return true;
    if (n < TWO32) return strongN(n, 2) && strongN(n, 7) && strongN(n, 61); // deterministic below 4,759,123,141
    return isPrimeB(BigInt(n));
  }
  NT.isPrime = n => (typeof n === 'number' && n < TWO32) ? isPrimeN(n) : isPrimeB(B(n));
  NT.isProbablePrime = NT.isPrime;
  /* primality(n): {prime, status:'proved'|'probable', method} */
  NT.primality = function (n) {
    const v = B(n);
    if (v < 2n) return { prime: false, status: 'proved', method: 'n < 2' };
    if (v < 4294967296n) { const p = isPrimeN(Number(v)); return { prime: p, status: 'proved', method: v < 10201n ? 'trial division' : 'strong tests to bases 2, 7, 61 (deterministic below 4.76e9)' }; }
    for (let i = 0; i < 60; i++) { const p = BigInt(smallPrimes[i]); if (v % p === 0n) return { prime: v === p, status: 'proved', method: 'divisible by ' + p }; }
    if (v < PSI13) { for (const b of BASES13) if (!strongB(v, b)) return { prime: false, status: 'proved', method: 'fails the strong test to base ' + b }; return { prime: true, status: 'proved', method: 'strong tests to the 13 prime bases 2..41 (deterministic below psi_13 = 3.317e24)' }; }
    if (!strongB(v, 2n)) return { prime: false, status: 'proved', method: 'fails the strong test to base 2' };
    if (isqrtB(v) ** 2n === v) return { prime: false, status: 'proved', method: 'perfect square' };
    if (!strongLucasB(v)) return { prime: false, status: 'proved', method: 'fails the strong Lucas test' };
    return { prime: true, status: 'probable', method: 'BPSW (strong base 2 + strong Lucas); no proof' };
  };
  NT.fermatTest = (n, b) => { const v = B(n); return powmodB(B(b), v - 1n, v) === 1n; };
  NT.strongTest = (n, b) => { const v = B(n); if (v < 3n || (v & 1n) === 0n) return v === 2n; return strongB(v, B(b)); };
  NT.strongLucasTest = n => { const v = B(n); if (v < 3n || (v & 1n) === 0n) return v === 2n; if (isqrtB(v) ** 2n === v) return false; return strongLucasB(v); };
  /* strongTrace(n, b): the Miller-Rabin computation in full. n-1 = 2^s t; seq[i] = b^(2^i t) mod n.
     verdict: 'pass' (n is prime or a strong pseudoprime to b) or 'fail' (n is composite: proof),
     leak: a proper factor of n found from a non-trivial square root of 1, if any. */
  NT.strongTrace = function (n, b) {
    const v = B(n), bb = modB(B(b), v);
    let t = v - 1n, s = 0; while ((t & 1n) === 0n) { t >>= 1n; s++; }
    const seq = []; let x = powmodB(bb, t, v); seq.push(x);
    for (let i = 1; i <= s; i++) { x = x * x % v; seq.push(x); }
    let pass = seq[0] === 1n, where = pass ? 0 : -1;
    if (!pass) for (let i = 0; i < s; i++) if (seq[i] === v - 1n) { pass = true; where = i; break; }
    let leak = null;
    for (let i = 0; i < s; i++) if (seq[i + 1] === 1n && seq[i] !== 1n && seq[i] !== v - 1n) { const g = gcdB(seq[i] - 1n, v); if (g > 1n && g < v) leak = nar(g); break; }
    return { n: nar(v), b: nar(bb), s, t: nar(t), seq: seq.map(nar), fermat: seq[s] === 1n, pass, where, leak,
      verdict: pass ? 'pass' : 'fail',
      explain: pass ? (where === 0 && seq[0] === 1n ? 'b^t = 1' : 'b^(2^' + where + ' t) = -1') : (seq[s] !== 1n ? 'Fermat fails: b^(n-1) is not 1' : 'a square root of 1 other than +-1 appears') };
  };
  /* qStrongTest(n,b,q): n-1 = q^s t, q not dividing t. Passes if b^t = 1 or n | Phi_q(b^(q^i t)) for some
     0 <= i < s (Castillo, Garcia-Pulgarin, Velasquez-Soto; for q = 2 this is the strong test). Primes always pass. */
  NT.qStrongTest = function (n, b, q) {
    const v = B(n), Q = B(q), bb = B(b); let t = v - 1n, s = 0; while (t % Q === 0n) { t /= Q; s++; }
    if (s === 0) return { applicable: false, reason: q + ' does not divide n-1', pass: null };
    const xs = []; let x = powmodB(bb, t, v); xs.push(x);
    for (let i = 1; i <= s; i++) { x = powmodB(x, Q, v); xs.push(x); }
    const hits = [];
    for (let i = 0; i < s; i++) if (geomSumMod(xs[i], Q, v) === 0n) hits.push(i);
    const pass = xs[0] === 1n || hits.length > 0;
    return { applicable: true, n: nar(v), b: nar(bb), q: nar(Q), s, t: nar(t), xs: xs.map(nar), hits, pass, fermat: xs[s] === 1n };
  };
  // 1 + x + ... + x^(k-1) mod m (k BigInt >= 1)
  function geomSumMod(x, k, m) {
    // binary method: S(2j) = S(j)(1 + x^j), S(j+1) = 1 + x S(j)
    let S = 0n, P = 1n; // S = S(e), P = x^e for prefix e of k's bits
    const bits = k.toString(2);
    for (const c of bits) { S = S * (1n + P) % m; P = P * P % m; if (c === '1') { S = (1n + x * S) % m; P = P * x % m; } }
    return S % m;
  }
  NT.geomSumMod = (x, k, m) => nar(geomSumMod(B(x), B(k), B(m)));

  // ------------------------------------------------------------------ factorization
  let seed = 0x2545F491;
  const rnd = () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed; };
  function rhoN(n) { // n < 2^32 composite odd
    for (let c = 1; c < 50; c++) {
      let y = rnd() % n, x = y, g = 1, q = 1, r = 1, ys = 0;
      const f = z => (mulmodN(z, z, n) + c) % n;
      while (g === 1) { x = y; for (let i = 0; i < r; i++) y = f(y); let k = 0;
        while (k < r && g === 1) { ys = y; const lim = Math.min(128, r - k); for (let i = 0; i < lim; i++) { y = f(y); q = mulmodN(q, Math.abs(x - y), n); } g = gcdN(q, n); k += 128; }
        r *= 2; if (r > 1 << 20) break; }
      if (g === n) { g = 1; while (g === 1) { ys = f(ys); g = gcdN(Math.abs(x - ys), n); } }
      if (g > 1 && g < n) return g;
    }
    return null;
  }
  function rhoB(n, maxIter, deadline) {
    for (let c = 1n; c < 8n; c++) {
      let y = BigInt(rnd()) % n, x = y, g = 1n, q = 1n, r = 1, ys = 0n, iter = 0;
      while (g === 1n) { x = y; for (let i = 0; i < r; i++) y = (y * y + c) % n; let k = 0;
        while (k < r && g === 1n) { ys = y; const lim = Math.min(256, r - k); for (let i = 0; i < lim; i++) { y = (y * y + c) % n; q = q * (x > y ? x - y : y - x) % n; } g = gcdB(q, n); k += 256; iter += lim; }
        r *= 2; if (iter > maxIter || (deadline && Date.now() > deadline)) break; }
      if (g === n) { g = 1n; let guard = 0; while (g === 1n && guard++ < 1 << 22) { ys = (ys * ys + c) % n; g = gcdB(x > ys ? x - ys : ys - x, n); } }
      if (g > 1n && g < n) return g;
      if (iter > maxIter || (deadline && Date.now() > deadline)) return null;
    }
    return null;
  }
  // ---- ECM, Montgomery curves, Suyama parametrization
  function ecmCurve(n, B1, B2, sigma, deadline) {
    const u = modB(sigma * sigma - 5n, n), v = modB(4n * sigma, n);
    const u3 = u * u % n * u % n, v3 = v * v % n * v % n;
    const num = modB((v - u) ** 3n % n * modB(3n * u + v, n), n);
    const den = 16n * u3 % n * v % n;
    const g0 = gcdB(den, n); if (g0 !== 1n) return g0 < n ? g0 : null;
    const a24 = num * modinvB(den, n) % n;
    const dbl = (X, Z) => { const s = X + Z, d = X - Z; const t1 = s * s % n, t2 = d * d % n; const t3 = t1 - t2; return [t1 * t2 % n, modB(t3 * ((t2 + a24 * t3) % n), n)]; };
    const add = (X1, Z1, X2, Z2, Xd, Zd) => { const uu = (X1 - Z1) * (X2 + Z2) % n, vv = (X1 + Z1) * (X2 - Z2) % n; const s = uu + vv, d = uu - vv; return [Zd * (s * s % n) % n, modB(Xd * (d * d % n), n)]; };
    const mul = (X, Z, k) => { if (k === 1n) return [X, Z]; let [X0, Z0] = [X, Z], [X1, Z1] = dbl(X, Z); const bits = k.toString(2);
      for (let i = 1; i < bits.length; i++) { if (bits[i] === '1') { [X0, Z0] = add(X0, Z0, X1, Z1, X, Z); [X1, Z1] = dbl(X1, Z1); } else { [X1, Z1] = add(X0, Z0, X1, Z1, X, Z); [X0, Z0] = dbl(X0, Z0); } }
      return [X0, Z0]; };
    let X = u3, Z = v3;
    // stage 1
    let k = 1n; const lim = 1n << 60n;
    for (const p of primesBelow(B1)) { let q = p; while (q * p <= B1) q *= p; k *= BigInt(q); if (k > lim) { [X, Z] = mul(X, Z, k); k = 1n; if (deadline && Date.now() > deadline) return null; } }
    if (k > 1n) [X, Z] = mul(X, Z, k);
    let g = gcdB(Z, n); if (g > 1n) return g < n ? g : null;
    // stage 2 (baby-step giant-step on x-coordinates)
    const D = B2 > 2000000 ? 2310 : 210;
    const baby = []; const P1 = [X, Z], P2 = dbl(X, Z); let prev = P1, cur = add(P2[0], P2[1], P1[0], P1[1], P1[0], P1[1]); // 1P, 3P
    if (gcdN(1, D) === 1) baby.push(P1);
    for (let j = 3; j < D / 2; j += 2) { if (gcdN(j, D) === 1) baby.push(cur); const nx = add(cur[0], cur[1], P2[0], P2[1], prev[0], prev[1]); prev = cur; cur = nx; }
    const G1 = mul(X, Z, BigInt(D));
    const m0 = Math.max(1, Math.floor(B1 / D)), m1 = Math.ceil(B2 / D);
    let Gp = mul(G1[0], G1[1], BigInt(m0)), Gc = mul(G1[0], G1[1], BigInt(m0 + 1));
    let acc = 1n, m = m0;
    const take = G => { for (const Pj of baby) acc = acc * (G[0] * Pj[1] - Pj[0] * G[1]) % n; };
    take(Gp);
    while (++m <= m1) { if ((m & 63) === 0 && deadline && Date.now() > deadline) return null; take(Gc); const nx = add(Gc[0], Gc[1], G1[0], G1[1], Gp[0], Gp[1]); Gp = Gc; Gc = nx; }
    g = gcdB(acc, n); if (g > 1n && g < n) return g;
    return null;
  }
  const primeCache = { N: 0, list: [] };
  function primesBelow(N) { if (primeCache.N < N) { primeCache.list = NT.primesUpTo(N); primeCache.N = N; } let hi = primeCache.list.length; while (hi > 0 && primeCache.list[hi - 1] > N) hi--; return primeCache.list.slice(0, hi); }
  const ECM_PLAN = [[2000, 25], [11000, 90], [50000, 300], [250000, 700], [1000000, 1800], [3000000, 5100]];
  function ecmFind(n, deadline, stats) {
    for (const [B1, curves] of ECM_PLAN) for (let c = 0; c < curves; c++) {
      if (deadline && Date.now() > deadline) return null;
      const sigma = BigInt(6 + rnd() % 2000000000);
      const g = ecmCurve(n, B1, 100 * B1, sigma, deadline); if (stats) stats.curves++;
      if (g) return g;
    }
    return null;
  }
  /* factorPartial(n, {timeMs}) -> {factors: [[p, e, status]], cofactors: [composite parts not split], complete}
     status of a prime: 'proved' or 'probable'. Works on BigInt; small n goes through Number paths. */
  function findFactor(n, deadline, stats) {
    if (n < 4294967296n) { const g = rhoN(Number(n)); return g ? BigInt(g) : null; }
    const pp = perfectPowerB(n); if (pp.exp > 1) return pp.base;
    let g = rhoB(n, n < (1n << 80n) ? 400000 : 60000, deadline); if (g) { if (stats) stats.rho++; return g; }
    g = ecmFind(n, deadline, stats); if (g) { if (stats) stats.ecm++; return g; }
    return null;
  }
  function factorPartialB(n, opts) {
    opts = opts || {}; const deadline = opts.timeMs ? Date.now() + opts.timeMs : null; const stats = { rho: 0, ecm: 0, curves: 0 };
    const primes = new Map(); const left = []; let m = absB(n);
    if (m === 0n) return { factors: [], cofactors: [0n], complete: false, stats };
    const addP = (p, e) => primes.set(p, (primes.get(p) || 0) + e);
    const lim = m < 1000000000000n ? Math.min(SMALL_LIMIT, Number(isqrtB(m)) + 1) : 10000;
    if (m <= MAXSB) { let x = Number(m); for (const p of smallPrimes) { if (p > lim) break; if (p * p > x) break; if (x % p === 0) { let e = 0; while (x % p === 0) { x /= p; e++; } addP(BigInt(p), e); } } m = BigInt(x); }
    else for (const p of smallPrimes) { if (p > lim) break; const P = BigInt(p); if (m % P === 0n) { let e = 0; while (m % P === 0n) { m /= P; e++; } addP(P, e); } }
    const stack = m > 1n ? [m] : [];
    while (stack.length) {
      const c = stack.pop();
      if (c === 1n) continue;
      if (isPrimeB(c)) { addP(c, 1); continue; }
      const g = findFactor(c, deadline, stats);
      if (!g) { left.push(c); continue; }
      stack.push(g, c / g);
    }
    const factors = [...primes.entries()].sort((a, b) => (a[0] < b[0] ? -1 : 1)).map(([p, e]) => [p, e, p < PSI13 ? 'proved' : 'probable']);
    left.sort((a, b) => (a < b ? -1 : 1));
    return { factors, cofactors: left, complete: left.length === 0, stats };
  }
  NT.factorPartial = function (n, opts) { const r = factorPartialB(B(n), opts); return { factors: r.factors.map(([p, e, s]) => [nar(p), e, s]), cofactors: r.cofactors.map(nar), complete: r.complete, stats: r.stats }; };
  /* factor(n): [[p, e], ...] sorted by p. Complete (may take long for hard numbers; use factorPartial with a budget). */
  const facCache = new Map();
  function factorB(n) {
    n = absB(n); const key = n; if (facCache.has(key)) return facCache.get(key);
    const r = factorPartialB(n, {}); if (!r.complete) throw new Error('factorization incomplete');
    const out = r.factors.map(([p, e]) => [p, e]);
    if (facCache.size > 200000) { let i = 0; for (const k of facCache.keys()) { if (i++ > 50000) break; if (k > 1000000000000n) continue; facCache.delete(k); } } facCache.set(key, out); return out;
  }
  NT.factor = n => factorB(B(n)).map(([p, e]) => [nar(p), e]);
  /* rememberFactorization(n, [[p,e],...]): seed the cache (e.g. with a factorization computed in a worker). */
  NT.rememberFactorization = (n, f) => { const v = absB(B(n)); const g = f.map(([p, e]) => [B(p), e]); if (g.reduce((a, [p, e]) => a * p ** BigInt(e), 1n) !== v) throw new Error('not a factorization of n'); facCache.set(v, g); };
  NT.factorString = (n, sep = ' \u00b7 ') => { const f = NT.factor(n); if (!f.length) return String(n); return f.map(([p, e]) => e > 1 ? p + '^' + e : String(p)).join(sep); };
  NT.formatFactors = (f, sep = ' \u00b7 ') => f.map(x => x[1] > 1 ? x[0] + '^' + x[1] : String(x[0])).join(sep);
  NT.isPrimePower = n => factorB(B(n)).length === 1;

  function divisorsFromFac(f) { let ds = [1n]; for (const [p, e] of f) { const nx = []; for (const d of ds) { let q = 1n; for (let k = 0; k <= e; k++) { nx.push(d * q); q *= p; } } ds = nx; } return ds.sort((a, b) => (a < b ? -1 : a > b ? 1 : 0)); }
  NT.divisors = n => divisorsFromFac(factorB(B(n))).map(nar);
  NT.numDivisors = n => factorB(B(n)).reduce((a, [, e]) => a * (e + 1), 1);
  NT.sigma = n => nar(factorB(B(n)).reduce((a, [p, e]) => a * (p ** BigInt(e + 1) - 1n) / (p - 1n), 1n));
  NT.mobius = n => { const f = factorB(B(n)); if (f.some(([, e]) => e > 1)) return 0; return f.length % 2 ? -1 : 1; };
  NT.omega = n => factorB(B(n)).length;
  NT.bigOmega = n => factorB(B(n)).reduce((a, [, e]) => a + e, 0);
  NT.rad = n => nar(factorB(B(n)).reduce((a, [p]) => a * p, 1n));

  // ------------------------------------------------------------------ phi, lambda
  const phiFac = f => f.reduce((a, [p, e]) => a * (p - 1n) * p ** BigInt(e - 1), 1n);
  function lambdaPP(p, e) { if (p === 2n) return e === 1 ? 1n : e === 2 ? 2n : 1n << BigInt(e - 2); return (p - 1n) * p ** BigInt(e - 1); }
  const lambdaFac = f => f.reduce((a, [p, e]) => lcmB(a, lambdaPP(p, e)), 1n);
  NT.phi = n => { const v = B(n); if (v === 1n) return 1; return nar(phiFac(factorB(v))); };
  NT.lambda = n => { const v = B(n); if (v === 1n) return 1; return nar(lambdaFac(factorB(v))); };
  NT.carmichaelLambda = NT.lambda;
  NT.lambda0 = n => nar(factorB(B(n)).reduce((a, [p]) => lcmB(a, p - 1n), 1n)); // Somer's lambda'
  /* phiSteps / lambdaSteps: the derivation, prime power by prime power (for displays). */
  NT.phiSteps = n => factorB(B(n)).map(([p, e]) => ({ p: nar(p), e, value: nar(lambdaPPphi(p, e)), formula: e === 1 ? p + '-1' : p + '^' + (e - 1) + '(' + p + '-1)' }));
  function lambdaPPphi(p, e) { return (p - 1n) * p ** BigInt(e - 1); }
  NT.lambdaSteps = n => factorB(B(n)).map(([p, e]) => ({ p: nar(p), e, value: nar(lambdaPP(p, e)), formula: p === 2n ? (e <= 2 ? String(lambdaPP(p, e)) : '2^' + (e - 2)) : (e === 1 ? p + '-1' : p + '^' + (e - 1) + '(' + p + '-1)') }));

  // ------------------------------------------------------------------ multiplicative order
  /* order(b, n): least L >= 1 with b^L = 1 mod n (null if gcd(b,n) > 1). Uses the factorization of n and of
     each p-1: L is the lcm of the orders modulo the prime powers, each found by stripping prime factors
     from the group order. opts.ops = {mul: 0} counts modular multiplications. */
  function orderPP(b, p, e, ops) {
    const m = p ** BigInt(e); const bb = modB(b, m);
    if (bb === 1n) return 1n;
    let t = p === 2n ? lambdaPP(p, e) : (p - 1n) * p ** BigInt(e - 1);
    const fac = p === 2n ? [[2n, Math.max(0, e - 2) || 1]] : mergeFac(factorB(p - 1n), e > 1 ? [[p, e - 1]] : []);
    for (const [q] of fac) { while (t % q === 0n && powmodB(bb, t / q, m, ops) === 1n) t /= q; }
    return t;
  }
  function mergeFac(a, b) { const m = new Map(); for (const [p, e] of a.concat(b)) m.set(p, (m.get(p) || 0) + e); return [...m.entries()].sort((x, y) => (x[0] < y[0] ? -1 : 1)); }
  function orderB(b, n, ops, fac) {
    if (n === 1n) return 1n; b = modB(b, n); if (gcdB(b, n) !== 1n) return null;
    fac = fac || factorB(n); let L = 1n;
    for (const [p, e] of fac) L = lcmB(L, orderPP(b, p, e, ops));
    return L;
  }
  NT.order = (b, n, opts) => { const r = orderB(B(b), B(n), opts && opts.ops); return r === null ? null : nar(r); };
  NT.ord = NT.order;
  /* orderWithExponent(b, n, E, facE): order when a multiple E of it and the factorization of E are known
     (the "few modular powers" method). */
  NT.orderFromMultiple = function (b, n, E, facE, ops) {
    const bb = B(b), nn = B(n); let t = B(E); facE = facE || factorB(t);
    if (powmodB(bb, t, nn, ops) !== 1n) return null;
    for (const [q] of facE.map(([p, e]) => [B(p), e])) { while (t % q === 0n && powmodB(bb, t / q, nn, ops) === 1n) t /= q; }
    return nar(t);
  };
  /* orderNaive(b, n, maxSteps): step x -> b x mod n until x = 1; returns {L, steps, path(first 200)} */
  NT.orderNaive = function (b, n, maxSteps = 1e7) {
    const nn = B(n), bb = modB(B(b), nn); if (gcdB(bb, nn) !== 1n) return { L: null, steps: 0, reason: 'gcd(b,n) > 1' };
    if (nn < 4294967296n) { const N = Number(nn), bN = Number(bb); let x = bN % N, k = 1; const path = [1, x];
      while (x !== 1 % N) { x = mulmodN(x, bN, N); k++; if (path.length < 200) path.push(x); if (k > maxSteps) return { L: null, steps: k, path, reason: 'step limit' }; }
      return { L: k, steps: k, path }; }
    let x = bb, k = 1; const path = [1, nar(x)];
    while (x !== 1n) { x = x * bb % nn; k++; if (path.length < 200) path.push(nar(x)); if (k > maxSteps) return { L: null, steps: k, path, reason: 'step limit' }; }
    return { L: k, steps: k, path };
  };
  /* orderBSGS(b, n, bound): baby-step giant-step, ~2 sqrt(bound) multiplications, bound defaults to n. */
  NT.orderBSGS = function (b, n, bound) {
    const nn = B(n), bb = modB(B(b), nn); if (gcdB(bb, nn) !== 1n) return { L: null, mul: 0 };
    const bd = bound ? B(bound) : nn; const m = isqrtB(bd) + 1n; if (m > 50000000n) return { L: null, mul: 0, reason: 'table too large' };
    const M = Number(m); let mul = 0; const table = new Map(); let x = 1n;
    for (let j = 0; j < M; j++) { if (j > 0 && x === 1n) return { L: j, mul, baby: j, giant: 0 }; if (!table.has(x)) table.set(x, j); x = x * bb % nn; mul++; }
    const bm = x; // b^m
    let y = bm, i = 1;
    for (; i <= M + 1; i++) { // y = b^(i m)
      if (table.has(y)) { // b^(im) = b^j  -> b^(im-j) = 1 ; largest j in the table with this value is the only one
        const j = table.get(y); return { L: i * M - j, mul, baby: M, giant: i, tableSize: table.size };
      }
      y = y * bm % nn; mul++;
    }
    return { L: null, mul, reason: 'not found below bound' };
  };

  // ------------------------------------------------------------------ expansions of 1/n
  /* expand(n, b, maxDigits): base-b expansion of 1/n.
     -> {pre:[digits], rep:[digits], preLen, L, remainders:[r_0..] for the repetend (r_0 = first remainder of the
        period), truncated} ; L is exact (computed by order); digits are listed up to maxDigits. */
  NT.expand = function (n, b = 10, maxDigits = 600) {
    const nn = B(n), bb = B(b);
    // pre-period: n = n1 n2, n1 composed of primes of b
    let n2 = nn, g; let preLen = 0;
    const fb = factorB(bb);
    for (const [p, e] of fb) { let v = 0; while (n2 % p === 0n) { n2 /= p; v++; } preLen = Math.max(preLen, Math.ceil(v / e)); }
    const L = n2 === 1n ? 0n : orderB(bb, n2);
    const pre = [], rep = [], rems = [], preRems = [];
    let r = 1n % nn;
    for (let k = 0; k < preLen; k++) { preRems.push(nar(r)); const t = r * bb; pre.push(Number(t / nn)); r = t % nn; }
    const lim = Math.min(Number(L > 100000000n ? 100000000n : L), maxDigits);
    for (let k = 0; k < lim; k++) { rems.push(nar(r)); const t = r * bb; rep.push(Number(t / nn)); r = t % nn; }
    void g;
    return { n: nar(nn), b: nar(bb), pre, rep, preLen, L: nar(L), remainders: rems, preRemainders: preRems, truncated: Number(L) > lim, terminating: n2 === 1n };
  };
  NT.period = (n, b = 10) => { const nn = B(n), bb = B(b); let n2 = nn; for (const [p] of factorB(bb)) while (n2 % p === 0n) n2 /= p; return n2 === 1n ? 0 : nar(orderB(bb, n2)); };
  /* repetendInteger(n, b): R = (b^L - 1)/n for gcd(n,b)=1 (BigInt; L limited to 200000). */
  NT.repetendInteger = function (n, b = 10) { const nn = B(n), bb = B(b); const L = orderB(bb, nn); if (L === null) return null; if (L > 200000n) throw new Error('period too long'); return (bb ** L - 1n) / nn; };
  /* indexInBase(n, b): d = (n-1)/L_b(n) if L divides n-1, else null (n is then not a b-pseudoprime / prime). */
  NT.indexInBase = function (n, b = 10) { const nn = B(n), L = orderB(B(b), nn); if (L === null) return null; return (nn - 1n) % L === 0n ? nar((nn - 1n) / L) : null; };
  NT.indexFraction = function (n, b = 10) { const nn = B(n), L = orderB(B(b), nn); if (L === null) return null; const g = gcdB(nn - 1n, L); return { num: nar((nn - 1n) / g), den: nar(L / g), L: nar(L) }; };

  // ------------------------------------------------------------------ base-free indices (papers A-D)
  /* anatomy(n): everything about the position of an odd n > 1 in the two spectra.
     L* = gcd(n-1, lambda) (longest admissible period = exponent of the Fermat liar group),
     d_lambda = (n-1)/L*, kappa = lambda/L*, H = phi/lambda, j = phi/L* = kappa H (paper A),
     d_phi = (n-1)/gcd(n-1,phi), j_phi = phi/gcd(n-1,phi) (paper D), K = n/rad(n). */
  NT.anatomy = function (n, opts) {
    const nn = B(n); if (nn < 3n || (nn & 1n) === 0n) throw new Error('anatomy: odd n >= 3 expected');
    const fp = opts && opts.factors ? opts.factors.map(([p, e]) => [B(p), e]) : factorB(nn);
    const phi = phiFac(fp), lam = lambdaFac(fp), m = nn - 1n;
    const Lstar = gcdB(m, lam), gphi = gcdB(m, phi);
    const rad = fp.reduce((a, [p]) => a * p, 1n);
    const liarCount = fp.reduce((a, [p]) => a * gcdB(m, p - 1n), 1n);
    const prime = fp.length === 1 && fp[0][1] === 1;
    const res = {
      n: nar(nn), factors: fp.map(([p, e]) => [nar(p), e]), factorString: NT.formatFactors(fp.map(([p, e]) => [nar(p), e])), prime,
      omega: fp.length, phi: nar(phi), lambda: nar(lam), Lstar: nar(Lstar), dLambda: nar(m / Lstar), kappa: nar(lam / Lstar),
      H: nar(phi / lam), j: nar(phi / Lstar), dPhi: nar(m / gphi), jPhi: nar(phi / gphi), K: nar(nn / rad), rad: nar(rad),
      liarCount: nar(liarCount), liarExponent: nar(Lstar), liarShare: Number(liarCount) / Number(phi),
      carmichael: !prime && m % lam === 0n && fp.length >= 2,
      lambda0: nar(fp.reduce((a, [p]) => lcmB(a, p - 1n), 1n)),
    };
    return res;
  };
  NT.dLambda = n => { const nn = B(n); return nar((nn - 1n) / gcdB(nn - 1n, B(NT.lambda(nn)))); };
  NT.dPhi = n => { const nn = B(n); return nar((nn - 1n) / gcdB(nn - 1n, B(NT.phi(nn)))); };
  NT.jPhi = n => { const nn = B(n), ph = B(NT.phi(nn)); return nar(ph / gcdB(nn - 1n, ph)); };
  NT.isCarmichael = n => { const nn = B(n); if (nn < 3n || (nn & 1n) === 0n) return false; const f = factorB(nn); if (f.length < 2 || f.some(([, e]) => e > 1)) return false; return f.every(([p]) => (nn - 1n) % (p - 1n) === 0n); };
  NT.korselt = n => { const nn = B(n), f = factorB(nn); return { squarefree: f.every(([, e]) => e === 1), conditions: f.map(([p]) => ({ p: nar(p), pm1: nar(p - 1n), divides: (nn - 1n) % (p - 1n) === 0n })), carmichael: NT.isCarmichael(nn) }; };

  // ------------------------------------------------------------------ liars
  /* Fermat liars: bases b mod n with b^(n-1) = 1. Count = prod over p^e || n of gcd(n-1, p-1) (n odd);
     they form a group of exponent gcd(n-1, lambda(n)). */
  NT.fermatLiarCount = n => { const nn = B(n); return nar(factorB(nn).reduce((a, [p]) => a * gcdB(nn - 1n, p - 1n), 1n)); };
  NT.fermatLiarExponent = n => { const nn = B(n); return nar(gcdB(nn - 1n, B(NT.lambda(nn)))); };
  NT.fermatLiars = function (n, limit = 200000) { const N = NT.N(n); if (N > limit) throw new Error('n too large to list'); const out = []; for (let b = 1; b < N; b++) if (gcdN(b, N) === 1 && NT.modpow(b, N - 1, N) === 1 % N) out.push(b); return out; };
  /* Strong liars: Monier's formula. n-1 = 2^s n*, p_i - 1 = 2^{s_i} p_i*, k = min s_i, w = omega(n):
     S(n) = (1 + (2^{w k} - 1)/(2^w - 1)) prod gcd(n*, p_i*). */
  NT.strongLiarCount = function (n) {
    const nn = B(n); if ((nn & 1n) === 0n || nn < 3n) throw new Error('odd n expected');
    const f = factorB(nn); let ns = nn - 1n; while ((ns & 1n) === 0n) ns >>= 1n;
    let k = Infinity, prod = 1n;
    for (const [p] of f) { let q = p - 1n, s = 0; while ((q & 1n) === 0n) { q >>= 1n; s++; } k = Math.min(k, s); prod *= gcdB(ns, q); }
    const w = BigInt(f.length), K = BigInt(k);
    return nar((1n + (2n ** (w * K) - 1n) / (2n ** w - 1n)) * prod);
  };
  NT.strongLiars = function (n, limit = 200000) { const N = NT.N(n); if (N > limit) throw new Error('n too large to list'); const out = []; for (let b = 1; b < N; b++) if (gcdN(b, N) === 1 && strongN(N, b)) out.push(b); return out; };
  /* baseTable(n): for every b in [1, n-1] coprime to n: period L_b(n), Fermat liar, strong liar (n <= 20000). */
  NT.baseTable = function (n, limit = 20000) {
    const N = NT.N(n); if (N > limit) throw new Error('n too large');
    const f = factorB(BigInt(N)); const out = [];
    for (let b = 1; b < N; b++) { if (gcdN(b, N) !== 1) { out.push({ b, unit: false }); continue; }
      const L = Number(orderB(BigInt(b), BigInt(N), null, f)); const fl = (N - 1) % L === 0; out.push({ b, unit: true, L, fermat: fl, strong: fl && (N % 2 === 1) && strongN(N, b), index: fl ? (N - 1) / L : null }); }
    return out;
  };

  // ------------------------------------------------------------------ Midy
  /* midy(n, b, r): split the repetend of 1/n (gcd(n,b)=1) into r blocks of h = L/r digits.
     -> {applicable, L, h, blocks (strings), sum, target = b^h - 1, multiple = sum/(b^h-1) or null,
         holds (sum divisible by b^h-1), cyclo (n | 1 + b^h + ... + b^{(r-1)h}), reason} */
  NT.midy = function (n, b = 10, r = 2) {
    const nn = B(n), bb = B(b), R = BigInt(r);
    if (gcdB(nn, bb) !== 1n) return { applicable: false, reason: 'gcd(n, b) > 1: 1/n is not purely periodic' };
    const L = orderB(bb, nn);
    if (L % R !== 0n) return { applicable: false, L: nar(L), reason: r + ' does not divide the period ' + L };
    if (L > 50000n) return { applicable: false, L: nar(L), reason: 'period too long to split here' };
    const h = L / R; const Rint = (bb ** L - 1n) / nn; const bh = bb ** h; const blocks = []; let x = Rint;
    for (let i = 0n; i < R; i++) { blocks.unshift(x % bh); x /= bh; }
    const sum = blocks.reduce((a, y) => a + y, 0n); const target = bh - 1n;
    const holds = sum % target === 0n;
    const cyclo = geomSumMod(bh % nn, R, nn) === 0n;
    const width = Number(h);
    return { applicable: true, n: nar(nn), b: nar(bb), r, L: nar(L), h: nar(h), blocks: blocks.map(y => y.toString(Number(bb)).padStart(width, '0')), blockValues: blocks.map(nar), sum: nar(sum), target: nar(target), holds, multiple: holds ? nar(sum / target) : null, cyclo,
      reason: holds ? 'n divides 1 + b^h + ... + b^((r-1)h)' : 'n does not divide 1 + b^h + ... + b^((r-1)h) (= ' + nar(geomSumMod(bh % nn, R, nn)) + ' mod n)' };
  };
  /* midyHalf(n,b): two-block property  <=>  b^(L/2) = -1 mod n */
  NT.midyHalf = (n, b = 10) => { const nn = B(n), bb = B(b), L = orderB(bb, nn); if (L === null || L % 2n) return { applicable: false, L: L === null ? null : nar(L) }; const x = powmodB(bb, L / 2n, nn); return { applicable: true, L: nar(L), value: nar(x), holds: x === nn - 1n }; };
  /* totalMidy(n, b): ord_p(b) = L for every prime p | n  (Castillo et al.; toolbox Prop. "prime-only characterizations").
     Also returns the q-block test for each prime q | L. A composite with totalMidy is an overpseudoprime. */
  NT.totalMidy = function (n, b = 10) {
    const nn = B(n), bb = B(b); if (gcdB(nn, bb) !== 1n) return { applicable: false };
    const f = factorB(nn), L = orderB(bb, nn, null, f);
    const perPrime = f.map(([p, e]) => ({ p: nar(p), e, ordP: nar(orderB(bb, p)), ordPe: nar(orderPP(bb, p, e)) }));
    const qs = factorB(L).map(([q]) => q);
    const perQ = qs.map(q => ({ q: nar(q), holds: geomSumMod(powmodB(bb, L / q, nn), q, nn) === 0n }));
    const holds = perPrime.every(x => B(x.ordP) === L);
    const prime = f.length === 1 && f[0][1] === 1;
    return { applicable: true, n: nar(nn), b: nar(bb), L: nar(L), perPrime, perQ, holds, holdsByQ: perQ.every(x => x.holds), prime, overpseudoprime: holds && !prime };
  };
  NT.isOverpseudoprime = (n, b = 10) => { const t = NT.totalMidy(n, b); return !!(t.applicable && t.overpseudoprime); };

  // ------------------------------------------------------------------ certificates
  /* lucasCertificate(n): find a base g with g^(n-1) = 1 and g^((n-1)/q) != 1 for every prime q | n-1. */
  NT.lucasCertificate = function (n, opts) {
    const nn = B(n); if (nn < 3n) return { valid: nn === 2n };
    const qs = factorB(nn - 1n).map(([q]) => q); const maxBase = (opts && opts.maxBase) || 2000;
    for (let g = 2n; g < BigInt(maxBase) && g < nn; g++) {
      if (powmodB(g, nn - 1n, nn) !== 1n) return { n: nar(nn), valid: false, composite: true, witness: nar(g), reason: 'Fermat fails for base ' + g + ': n is composite' };
      const checks = qs.map(q => ({ q: nar(q), value: nar(powmodB(g, (nn - 1n) / q, nn)) }));
      if (checks.every(c => B(c.value) !== 1n)) return { n: nar(nn), base: nar(g), qs: qs.map(nar), checks, valid: true, statement: 'ord_n(' + g + ') = n-1, so n is prime (Lucas)' };
    }
    return { n: nar(nn), valid: false, reason: 'no base found below ' + maxBase };
  };
  NT.verifyLucas = function (c) { const n = B(c.n), g = B(c.base); if (powmodB(g, n - 1n, n) !== 1n) return false; let m = n - 1n; for (const q of c.qs.map(B)) { if (!isPrimeB(q)) return false; while (m % q === 0n) m /= q; if (powmodB(g, (n - 1n) / q, n) === 1n) return false; } return m === 1n; };
  /* pocklington(n, qs, opts): use the prime powers q^e || n-1 for the listed primes q (default: all known).
     For each q a base a_q is searched with a^(n-1) = 1 and gcd(a^((n-1)/q) - 1, n) = 1.
     F = prod q^e. Verdicts: 'prime (Pocklington, F^2 > n)', 'prime (BLS cube-root, F^3 > n, nonsquare)',
     'composite (Fermat fails)', 'composite (factor g)', 'inconclusive'. */
  NT.pocklington = function (n, qs, opts) {
    const nn = B(n), m = nn - 1n; opts = opts || {};
    const fm = opts.factorsNm1 ? opts.factorsNm1.map(([p, e]) => [B(p), e]) : factorB(m);
    const use = qs ? qs.map(B) : fm.map(([q]) => q);
    let F = 1n; const per = [];
    for (const q of use) {
      const ent = fm.find(([p]) => p === q); if (!ent) { per.push({ q: nar(q), ok: false, note: 'not a prime factor of n-1' }); continue; }
      const e = ent[1]; const qe = q ** BigInt(e); let found = null;
      const bases = opts.bases ? opts.bases.map(B) : null;
      for (let a = 2n, tries = 0; tries < (opts.maxBase || 200); a++, tries++) {
        const aa = bases ? bases[tries] : a; if (aa === undefined) break; if (aa >= nn) break;
        const f = powmodB(aa, m, nn);
        if (f !== 1n) return { n: nar(nn), F: nar(F), per, verdict: 'composite', proof: 'Fermat fails: ' + aa + '^(n-1) = ' + f + ' mod n', status: 'proved' };
        const x = powmodB(aa, m / q, nn); const g = gcdB(x - 1n, nn);
        if (g === 1n) { found = { a: nar(aa), x: nar(x), g: 1 }; break; }
        if (g > 1n && g < nn) return { n: nar(nn), F: nar(F), per, verdict: 'composite', proof: 'gcd(' + aa + '^((n-1)/' + q + ') - 1, n) = ' + g + ' is a proper factor', factor: nar(g), status: 'proved' };
      }
      per.push(found ? { q: nar(q), e, qe: nar(qe), ok: true, base: found.a } : { q: nar(q), e, qe: nar(qe), ok: false, note: 'no base with gcd 1 found' });
      if (found) F *= qe;
    }
    const F2 = F * F > nn, F3 = F * F * F > nn;
    let cube = null;
    if (!F2 && F3 && F > 1n) { const t = m / F; const c1 = t % F, c2 = t / F; const disc = c1 * c1 - 4n * c2; const sq = disc >= 0n && isqrtB(disc) ** 2n === disc; cube = { c1: nar(c1), c2: nar(c2), disc: nar(disc), square: sq }; }
    let verdict = 'inconclusive', proof = 'F = ' + F + ' is below the cube root of n';
    if (F2) { verdict = 'prime'; proof = 'every prime factor p of n is 1 mod F and F^2 > n, so a factor p <= sqrt(n) is impossible (Pocklington)'; }
    else if (cube && !cube.square) { verdict = 'prime'; proof = 'n^(1/3) < F < sqrt(n) and c1^2 - 4 c2 = ' + cube.disc + ' is not a square (BLS cube-root criterion)'; }
    else if (cube && cube.square) { proof = 'n^(1/3) < F < sqrt(n) but c1^2 - 4 c2 = ' + cube.disc + ' is a square: no conclusion'; }
    return { n: nar(nn), F: nar(F), R: nar(m / F), per, F2, F3, cube, verdict, proof, status: verdict === 'inconclusive' ? null : 'proved', log: { F: NT.log10(F), n: NT.log10(nn) } };
  };
  /* exposedFactor(n, d): F_L = prod of q^e || n-1 with q not dividing d (toolbox, eq. F_L). */
  NT.exposedFactor = function (n, d) { const nn = B(n), dd = B(d); return nar(factorB(nn - 1n).filter(([q]) => dd % q !== 0n).reduce((a, [q, e]) => a * q ** BigInt(e), 1n)); };
  /* periodCertificate(n, b): the toolbox route from a known period L | n-1: g_q for q | F_L, Pocklington / BLS. */
  NT.periodCertificate = function (n, b = 10) {
    const nn = B(n), bb = B(b), L = orderB(bb, nn); if (L === null) return { applicable: false, reason: 'gcd(b,n) > 1' };
    if ((nn - 1n) % L !== 0n) return { applicable: false, L: nar(L), reason: 'L does not divide n-1: n is composite (Fermat fails)', composite: true };
    const d = (nn - 1n) / L; const fm = factorB(nn - 1n); const exposed = fm.filter(([q]) => d % q !== 0n);
    const gq = exposed.map(([q, e]) => { const g = gcdB(powmodB(bb, (nn - 1n) / q, nn) - 1n, nn); return { q: nar(q), e, g: nar(g) }; });
    const leak = gq.find(x => B(x.g) > 1n);
    const FL = exposed.reduce((a, [q, e]) => a * q ** BigInt(e), 1n);
    const pk = leak ? null : NT.pocklington(nn, exposed.map(([q]) => q), { bases: exposed.map(() => bb), maxBase: 1, factorsNm1: fm });
    return { applicable: true, n: nar(nn), b: nar(bb), L: nar(L), d: nar(d), FL: nar(FL), gq, leak: leak ? leak.g : null, pocklington: pk, verdict: leak ? 'composite' : pk.verdict };
  };
  /* qMidyForcing(n, b, q): n-1 = q^s t. The i in [0,s) with n | Phi_q(b^(q^i t)) force q^(i+1) | p-1 for all p | n. */
  NT.qMidyForcing = function (n, b, q) {
    const r = NT.qStrongTest(n, b, q); if (!r.applicable) return r;
    const nn = B(n), Q = B(q); const best = r.hits.length ? Math.max(...r.hits) : -1;
    const forced = best >= 0 ? Q ** BigInt(best + 1) : 1n;
    const primeByIneq = best >= 0 && Q ** BigInt(2 * (best + 1)) > nn - 1n;
    return Object.assign(r, { forcedPower: best + 1, forced: nar(forced), provesPrime: primeByIneq });
  };
  /* forcedModulusVerdict(n, F): every p | n is 1 mod F. */
  NT.forcedModulusVerdict = function (n, F) {
    const nn = B(n), FF = B(F); if (FF * FF > nn) return { verdict: 'prime', how: 'F^2 > n' };
    if (FF ** 3n > nn && (nn - 1n) % FF === 0n) { const t = (nn - 1n) / FF, c1 = t % FF, c2 = t / FF, disc = c1 * c1 - 4n * c2; const sq = disc >= 0n && isqrtB(disc) ** 2n === disc; return { verdict: sq ? 'inconclusive' : 'prime', how: 'cube root: c1 = ' + c1 + ', c2 = ' + c2 + ', c1^2-4c2 = ' + disc + (sq ? ' is a square' : ' is not a square'), c1: nar(c1), c2: nar(c2), disc: nar(disc) }; }
    return { verdict: 'inconclusive', how: 'F below n^(1/3)' };
  };
  /* provePrime(n, {timeMs}): recursive N-1 certificate (Pocklington / BLS cube root). Returns
     {proved, tree} or {proved:false, reason}. Small primes (< psi_13) are leaves 'MR13'. */
  NT.provePrime = function (n, opts) {
    const deadline = Date.now() + ((opts && opts.timeMs) || 5000);
    function rec(x, depth) {
      if (x < PSI13) return isPrimeB(x) ? { n: nar(x), method: x < 4294967296n ? 'MR(2,7,61)' : 'MR13' } : null;
      if (!isPrimeB(x)) return null;
      const fp = factorPartialB(x - 1n, { timeMs: Math.max(100, deadline - Date.now()) });
      // proved part F: primes that we can prove recursively
      let F = 1n; const kids = [];
      const cand = fp.factors.sort((a, b) => (a[0] < b[0] ? 1 : -1));
      for (const [p, e] of cand) {
        if (Date.now() > deadline) break;
        const sub = rec(p, depth + 1); if (!sub) continue;
        kids.push({ q: nar(p), e, proof: sub }); F *= p ** BigInt(e);
        if (F ** 3n > x) { const v = NT.pocklington(x, kids.map(k => k.q), { factorsNm1: fp.factors.map(([a, b]) => [a, b]) }); if (v.verdict === 'prime') return { n: nar(x), method: v.F2 ? 'Pocklington' : 'BLS cube root', F: v.F, bases: v.per.map(z => [z.q, z.base]), kids }; }
      }
      return null;
    }
    const t = rec(B(n), 0);
    return t ? { proved: true, tree: t } : { proved: false, reason: 'no certificate within the time limit' };
  };

  // ------------------------------------------------------------------ cyclotomic polynomials
  function polyMulXdMinus1(c, d) { const out = new Array(c.length + d).fill(0); for (let i = 0; i < c.length; i++) { out[i] -= c[i]; out[i + d] += c[i]; } return out; }
  function polyDivXdMinus1(c, d) { // exact division by x^d - 1
    const n = c.length - 1, out = new Array(n - d + 1).fill(0); const r = c.slice();
    for (let i = n; i >= d; i--) { const q = r[i]; out[i - d] = q; r[i] -= q; r[i - d] += q; }
    return out; }
  const cycloCache = new Map();
  /* cycloPoly(k): integer coefficients of Phi_k(x), constant term first. */
  NT.cycloPoly = function (k) {
    k = Number(k); if (cycloCache.has(k)) return cycloCache.get(k).slice();
    const ds = NT.divisors(k).map(Number); let num = [1], den = [];
    for (const d of ds) { const mu = NT.mobius(k / d); if (mu === 1) num = polyMulXdMinus1(num, d); else if (mu === -1) den.push(d); }
    for (const d of den) num = polyDivXdMinus1(num, d);
    if (k === 1) num = [-1, 1];
    cycloCache.set(k, num); return num.slice();
  };
  /* cycloValue(k, x): Phi_k(x) for an integer x (BigInt-exact). */
  function cycloValue(k, x) {
    k = Number(k); const X = B(x); let num = 1n, den = 1n;
    for (const d of NT.divisors(k).map(Number)) { const mu = NT.mobius(k / d); if (mu === 0) continue; const t = X ** BigInt(d) - 1n; if (mu === 1) num *= t; else den *= t; }
    return nar(num / den);
  }
  NT.cycloValue = cycloValue;
  NT.cycloString = function (k) { const c = NT.cycloPoly(k); const parts = []; for (let i = c.length - 1; i >= 0; i--) { const a = c[i]; if (!a) continue; const mon = i === 0 ? '' : i === 1 ? 'x' : 'x^' + i; const coef = Math.abs(a) === 1 && i > 0 ? '' : String(Math.abs(a)); parts.push((a < 0 ? '- ' : (parts.length ? '+ ' : '')) + coef + mon); } return parts.join(' '); };
  /* cycloPattern(b, k, {timeMs}): b^k - 1 = prod_{d|k} Phi_d(b), with the factorization of each value,
     the primitive prime factors (order of b exactly d) and the intrinsic factor. */
  NT.cycloPattern = function (b, k, opts) {
    const bb = B(b); const ds = NT.divisors(k).map(Number); const tms = (opts && opts.timeMs) || 2000;
    return ds.map(d => { const v = B(cycloValue(d, bb)); const fp = factorPartialB(v, { timeMs: tms });
      const fac = fp.factors.map(([p, e, s]) => ({ p: nar(p), e, status: s, primitive: orderB(bb, p) === BigInt(d), order: nar(orderB(bb, p) || 0n) }));
      return { d, value: nar(v), digits: v.toString().length, factors: fac, cofactors: fp.cofactors.map(nar), complete: fp.complete }; });
  };
  NT.repunit = (k, b = 10) => nar((B(b) ** B(k) - 1n) / (B(b) - 1n));

  // ------------------------------------------------------------------ primitive roots, Wieferich
  NT.hasPrimitiveRoot = function (n) { const nn = B(n); if (nn === 1n || nn === 2n || nn === 4n) return true; let f = factorB(nn); if (f[0][0] === 2n) { if (f[0][1] > 1) return false; f = f.slice(1); } return f.length === 1; };
  NT.primitiveRoot = function (n) { const nn = B(n); if (!NT.hasPrimitiveRoot(nn)) return null; if (nn <= 2n) return nar(nn - 1n); const ph = B(NT.phi(nn)); const qs = factorB(ph).map(([q]) => q);
    for (let g = 2n; g < nn; g++) { if (gcdB(g, nn) !== 1n) continue; if (qs.every(q => powmodB(g, ph / q, nn) !== 1n)) return nar(g); } return null; };
  NT.isPrimitiveRoot = (g, n) => { const o = NT.order(g, n); return o !== null && B(o) === B(NT.phi(n)); };
  NT.isWieferich = (p, b = 2) => { const P = B(p); return powmodB(B(b), P - 1n, P * P) === 1n; };
  /* periodPrimePower(p, k, b): period of 1/p^k in base b. */
  NT.periodPrimePowers = function (p, b = 10, kmax = 4) { const out = []; for (let k = 1; k <= kmax; k++) out.push({ k, L: NT.order(b, B(p) ** BigInt(k)) }); return out; };

  // ------------------------------------------------------------------ sieve and statistics
  /* sieveSPF(N): Int32Array of smallest prime factors (spf[i] = i for primes, 0 for 0 and 1). N up to ~ 2e7. */
  NT.sieveSPF = function (N) { N = Number(N); const spf = new Int32Array(N + 1);
    for (let i = 2; i <= N; i++) { if (spf[i] === 0) { spf[i] = i; if (i <= Math.floor(N / i)) for (let j = i * i; j <= N; j += i) if (spf[j] === 0) spf[j] = i; } }
    return spf; };
  NT.factorSPF = function (x, spf) { const out = []; while (x > 1) { const p = spf[x]; let e = 0; while (x % p === 0) { x /= p; e++; } out.push([p, e]); } return out; };
  /* orderModPrimeSPF(b, p, spf): ord_p(b) for a prime p <= N using the sieve to factor p - 1 (Numbers). */
  NT.orderModPrimeSPF = function (b, p, spf) { let t = p - 1; let x = p - 1; const bb = ((b % p) + p) % p; if (bb === 0) return 0;
    while (x > 1) { const q = spf[x]; while (x % q === 0) x /= q; while (t % q === 0 && powmodN(bb, t / q, p) === 1) t /= q; } return t; };
  /* primeIndexCounts(b, N, spf, checkpoints, onProgress): counts of primes p <= X (p not dividing b) by index
     d = (p-1)/ord_p(b), for each checkpoint X. Returns {checkpoints:[X...], counts:[Map d->count ...], primes:[pi*(X)]}. */
  NT.primeIndexCounts = function (b, N, spf, checkpoints, onProgress) {
    checkpoints = (checkpoints || [N]).slice().sort((a, c) => a - c); const res = []; const counts = new Map(); let total = 0, ci = 0, tick = 0;
    for (let p = 2; p <= N; p++) { if (spf[p] !== p) continue;
      if (onProgress && ++tick % 50000 === 0) onProgress(p / N);
      while (ci < checkpoints.length && p > checkpoints[ci]) { res.push({ X: checkpoints[ci], total, counts: new Map(counts) }); ci++; }
      if (b % p === 0) continue; const L = NT.orderModPrimeSPF(b, p, spf); const d = (p - 1) / L; counts.set(d, (counts.get(d) || 0) + 1); total++; }
    while (ci < checkpoints.length) { res.push({ X: checkpoints[ci], total, counts: new Map(counts) }); ci++; }
    return res;
  };

  // ------------------------------------------------------------------ Artin densities
  /* Artin's constant A = prod_p (1 - 1/(p(p-1))) = 0.373955813619202288054728054346..., recomputed to 30
     digits by shared/tools/artin_constant.py (prime zeta series, mpmath); output in shared/tests. */
  NT.ARTIN = 0.3739558136192023;
  /* artinE(d): the generic (correction-free) Wagstaff density of primes p with index (p-1)/ord_p(b) = d:
       E(d) = A/d^2 * prod_{q | d} (q^2 - 1)/(q^2 - q - 1).                     [toolbox, eq. (A2)] */
  NT.artinE = function (d) { d = Number(d); let r = NT.ARTIN / (d * d); for (const [q] of NT.factor(d)) r *= (q * q - 1) / (q * q - q - 1); return r; };
  /* artinDensity(b, d): delta(b, d) under GRH, for an integer base b > 1 that is not a perfect power
     (Moree's h = 1 formula as tabulated in the toolbox paper, Lemma "Explicit positive non-perfect-power
     correction factor"). For perfect powers and negative bases the corrections are not implemented: null.
     Checked numerically against prime counts to 1e8 for b = 2, 3, 5, 6, 7, 10 (shared/data/prime_index_counts.js). */
  NT.artinDensity = function (b, d) {
    b = Number(b); d = Number(d); if (b < 2) return null; if (NT.perfectPower(b).exp > 1) return null;
    const g = NT.factor(b).filter(([, e]) => e % 2 === 1).reduce((a, [p]) => a * p, 1);
    let Bgd = 1; for (const [q] of NT.factor(g)) if (d % q !== 0) Bgd *= -1 / (q * q - q - 1);
    const d2 = 2 ** NT.v(2, d), gm = g % 4; let ratio;
    if (gm === 1) ratio = d2 === 1 ? 1 - Bgd : 1 + Bgd;
    else if (gm === 2) ratio = d2 < 4 ? 1 : d2 === 4 ? 1 - Bgd / 3 : 1 + Bgd;
    else ratio = d2 === 1 ? 1 : d2 === 2 ? 1 - Bgd / 3 : 1 + Bgd;
    return NT.artinE(d) * ratio;
  };
  NT.artinMass = (b, D) => { let s = 0; for (let d = 1; d <= D; d++) s += NT.artinDensity(b, d); return s; };
  NT.squarefreePart = b => NT.factor(b).filter(([, e]) => e % 2 === 1).reduce((a, [p]) => a * p, 1);

  /* probPrime(X, d, e): the line-sampling probability of the toolbox paper (Thm "Primality probability on a
     fixed existential line"): uniform n <= X on the existential line d; the prime part counts p <= X with
     p = 1 mod d, approx. Li(X)/phi(d); the composite part is e = |E(d) cap [1, X]| (pass the exact count).
     Variant with a fixed base: delta(b,d) Li(X) primes against e_b(d) composites. */
  NT.Li = function (x) { // offset logarithmic integral li(x) - li(2), Ramanujan series for li
    if (x < 2) return 0; const L = Math.log(x); const g = 0.5772156649015329; let s = 0, term = 1, inner = 0;
    for (let k = 1; k < 400; k++) { term *= L / k; if ((k - 1) % 2 === 0) inner += 1 / k; // inner = sum_{j <= (k-1)/2} 1/(2j+1)
      const t = ((k - 1) % 2 === 0 ? 1 : -1) * term / Math.pow(2, k - 1) * inner; s += t; if (Math.abs(t) < 1e-17 * Math.abs(s)) break; }
    const li = g + Math.log(L) + Math.sqrt(x) * s; return li - 1.045163780117493; };
  NT.probPrimeLine = function (X, d, eCount) { const primes = NT.Li(X) / NT.phi(d); return { primes, composites: eCount, prob: primes / (primes + eCount) }; };
  NT.probPrimeBase = function (X, b, d, eCount) { const delta = NT.artinDensity(b, d); if (delta === null) return null; const primes = delta * NT.Li(X); return { primes, composites: eCount, delta, prob: primes / (primes + eCount) }; };

  /* ---- the "rescue" of the period test: generalized Miller-Rabin ladders (q-strong tests) in several bases.
     ladderProfile(n, b): Fermat, then for every prime q | n-1 the q-ladder y_i = b^(t q^i) (n-1 = q^s t):
     pass iff y_0 = 1 or Phi_q(y_i) = 0 mod n for some i < s. Given Fermat, passing the q-ladder is equivalent
     to v_q(ord_{p^e}(b)) being the same for all p^e || n (checked in test_nt.mjs); passing every q-ladder
     means equal local orders (total Midy / overpseudoprime). A pass with Phi_q(y_i) = 0 forces q^(i+1) | p-1
     for every prime p | n (toolbox, q-Midy forcing). */
  NT.ladderProfile = function (n, b, opts) {
    opts = opts || {}; const nn = B(n), bb = B(b); const m = nn - 1n;
    if (gcdB(nn, bb) !== 1n) return { n: nar(nn), b: nar(bb), fermat: false, coprime: false, perQ: [], allQ: false, forced: 1 };
    const fermat = powmodB(bb, m, nn) === 1n; const qs = opts.qs ? opts.qs.map(B) : factorB(m).map(([q]) => q);
    const perQ = qs.map(q => { const r = NT.qStrongTest(nn, bb, q); const hit = r.hits.length ? Math.max(...r.hits) : -1; return { q: nar(q), s: r.s, pass: r.pass, trivial: B(r.xs[0]) === 1n, hit, forced: hit >= 0 ? nar(q ** BigInt(hit + 1)) : 1 }; });
    const forced = perQ.reduce((a, x) => a * B(x.forced), 1n);
    const allQ = fermat && perQ.every(x => x.pass);
    return { n: nar(nn), b: nar(bb), coprime: true, fermat, perQ, strong: fermat && perQ.length > 0 && perQ[0].q === 2 ? perQ[0].pass : null, allQ, forced: nar(forced), L: opts.noOrder ? null : nar(orderB(bb, nn)) };
  };
  /* rescue(n, bases): Fermat + all q-ladders in each base; combined period lcm of the periods and combined index
     (n-1)/lcm; forced modulus F (the q-powers forced by the ladders, and L_b for a base in which every ladder
     passes, since then ord_p(b) = L_b for every p | n); verdict from F (sqrt / cube-root BLS). */
  NT.rescue = function (n, bases, opts) { // opts: {qs: primes of n-1 to use (default: all), noOrder: skip the periods}
    const nn = B(n); const prof = bases.map(b => NT.ladderProfile(nn, b, opts));
    const caught = prof.find(p => !p.fermat || !p.allQ);
    let Lc = 1n; for (const p of prof) if (p.coprime && p.L !== null) Lc = lcmB(Lc, B(p.L)); const haveL = prof.every(p => p.L !== null);
    let F = 1n; for (const p of prof) { F = lcmB(F, B(p.forced)); if (p.allQ && p.L !== null && !(opts && opts.qs)) F = lcmB(F, B(p.L)); }
    const fermatAll = prof.every(p => p.fermat);
    const res = { n: nar(nn), bases: bases.map(nar), profiles: prof, combinedL: haveL ? nar(Lc) : null, combinedIndex: haveL && fermatAll && m1div(nn, Lc) ? nar((nn - 1n) / Lc) : null, F: nar(F) };
    if (caught) { res.verdict = 'composite'; res.how = !caught.coprime ? 'gcd(' + caught.b + ', n) > 1' : !caught.fermat ? 'Fermat fails in base ' + caught.b : 'the ' + caught.perQ.find(x => !x.pass).q + '-ladder fails in base ' + caught.b; res.status = 'proved'; return res; }
    const fv = NT.forcedModulusVerdict(nn, F); res.verdict = fv.verdict === 'prime' ? 'prime' : 'passes'; res.how = fv.verdict === 'prime' ? 'every prime factor is 1 mod F = ' + F + '; ' + fv.how : 'passes every ladder in every base; forced modulus F = ' + F + ' (' + fv.how + ')'; res.status = fv.verdict === 'prime' ? 'proved' : null; res.forcedVerdict = fv;
    return res;
  };
  function m1div(nn, L) { return (nn - 1n) % L === 0n; }
  /* ladderLiars(n, qs): for odd composite n <= 20000: the bases b in [1, n-1] coprime to n that pass Fermat,
     the q-ladder for each q in qs (with Fermat), and all ladders. */
  NT.ladderLiars = function (n, limit = 20000) {
    const N = NT.N(n); if (N > limit) throw new Error('n too large'); const qs = factorB(BigInt(N - 1)).map(([q]) => Number(q));
    const out = { n: N, qs, fermat: [], perQ: Object.fromEntries(qs.map(q => [q, []])), all: [] };
    for (let b = 1; b < N; b++) { if (gcdN(b, N) !== 1 || powmodN(b, N - 1, N) !== 1) continue; out.fermat.push(b); let all = true;
      for (const q of qs) { if (NT.qStrongTest(N, b, q).pass) out.perQ[q].push(b); else all = false; } if (all) out.all.push(b); }
    return out;
  };

  /* ---- liar counts by formula (toolbox arXiv8, Theorem 5.11 "one-sixth bound" and Remark "fewer ladders").
     N = p_1^e_1 ... p_k^e_k odd, k distinct primes, g = gcd(p_i - 1). For a set Q of primes of N-1 (the ladders used,
     each together with Fermat):
       A_Q(N) = prod_{q in Q} (1 + sum_{j=1..v_q(g)} phi(q^j)^k) * prod_{q | N-1, q not in Q} prod_i q^min(v_q(N-1), v_q(p_i-1)).
     Q = {} gives the Fermat liars, Q = {2} Monier's strong liars, Q = all primes of N-1 the all-ladder liars
     A(N) = sum_{L | g} phi(L)^k. PROVED: A(N) <= phi(N)/6 for odd composite N not in {9, 15, 25} (equality only 21);
     A(N) <= phi(N)/24 when k >= 3 (equality only 105). Checked against NT.ladderLiars in test_nt.mjs. */
  function liarCountF(f, fm, Qset) { // f: factorization of N, fm: of N-1 (BigInt pairs), Qset: Set of q as strings
    const k = BigInt(f.length); let A = 1n;
    for (const [q, a] of fm) { const cs = f.map(([p]) => { let c = 0, x = p - 1n; while (c < a && x % q === 0n) { x /= q; c++; } return c; });
      if (Qset.has(String(q))) { const nu = Math.min(...cs); let s = 1n; for (let j = 1; j <= nu; j++) s += ((q - 1n) * q ** BigInt(j - 1)) ** k; A *= s; }
      else A *= q ** BigInt(cs.reduce((x, y) => x + y, 0)); }
    return A;
  }
  NT.ladderLiarCount = function (n, Q) { // Q: array of primes of n-1 whose ladders are used; 'all' for every prime
    const nn = B(n); const f = factorB(nn), fm = factorB(nn - 1n); const qs = Q === 'all' ? fm.map(([q]) => q) : (Q || []).map(B);
    return nar(liarCountF(f, fm, new Set(qs.map(String))));
  };
  NT.ONE_SIXTH = { status: 'PROVED', source: 'toolbox paper (arXiv8), Theorem 5.11', exceptions: [[9, 1 / 3], [15, 1 / 4], [25, 1 / 5]], equality: 21, equality24: 105,
    strongWorst: [91, 703, 1891, 8911], family: [133, 341, 1541, 653333], worst: [9, 15, 25, 21, 91, 653333] };
  /* liarCounts(n): odd composite n (factorable): phi, k, g, Fermat liars, strong liars, liars of the first j ladders
     (j = 1..number of primes of n-1; j = 1 is the strong test), all-ladder liars, the sum formula, shares, bound. */
  NT.liarCounts = function (n) {
    const nn = B(n); if (nn < 9n || (nn & 1n) === 0n) throw new Error('odd n >= 9 expected');
    const f = factorB(nn), fm = factorB(nn - 1n); const qs = fm.map(([q]) => q);
    let phiN = 1n; for (const [p, e] of f) phiN *= (p - 1n) * p ** BigInt(e - 1);
    let g = 0n; for (const [p] of f) g = gcdB(g, p - 1n);
    const fermat = liarCountF(f, fm, new Set()); const firstK = []; const S = new Set();
    for (const q of qs) { S.add(String(q)); firstK.push(liarCountF(f, fm, new Set(S))); }
    const all = firstK.length ? firstK[firstK.length - 1] : fermat;
    let sum = 0n; const k = f.length; for (const L of NT.divisors(g)) sum += B(NT.phi(L)) ** BigInt(k);
    const share = x => Number(x * 10n ** 15n / phiN) / 1e15;
    const prime = f.length === 1 && f[0][1] === 1;
    const exc = NT.ONE_SIXTH.exceptions.find(([e]) => BigInt(e) === nn);
    return { n: nar(nn), prime, factors: f.map(([p, e]) => [nar(p), e]), qs: qs.map(nar), k, g: nar(g), phi: nar(phiN), fermat: nar(fermat), strong: nar(firstK[0]), firstK: firstK.map(nar), all: nar(all), sumFormula: nar(sum),
      shares: { fermat: share(fermat), strong: share(firstK[0]), firstK: firstK.map(share), all: share(all) },
      bound: prime ? null : exc ? { value: exc[1], text: 'exception: share ' + ['1/3', '1/4', '1/5'][NT.ONE_SIXTH.exceptions.indexOf(exc)] } : k >= 3 ? { value: 1 / 24, text: 'k >= 3: share <= 1/24' } : { value: 1 / 6, text: 'share <= 1/6' } };
  };

  /* passesLadders(n, bases, k): the test (k, B) of the least-escaper search (shared/data/least_escapers.js): n passes,
     to every base of the set, Fermat and the q-ladders of the first k primes q of n-1 (all of them if k = 'all' or
     n-1 has fewer than k primes); k = 1 is the strong test. Returns {pass, qs, profiles}. */
  NT.passesLadders = function (n, bases, k) {
    const nn = B(n); const all = factorB(nn - 1n).map(([q]) => q); const qs = k === 'all' || k === undefined ? all : all.slice(0, Number(k));
    const profiles = bases.map(b => NT.ladderProfile(nn, b, { qs, noOrder: true }));
    return { n: nar(nn), qs: qs.map(nar), pass: profiles.every(p => p.coprime && p.fermat && p.perQ.every(x => x.pass)), profiles };
  };

  /* bestLiar(n): a base b with b^(n-1) = 1 mod n and the longest possible period ord_n(b) = gcd(n-1, lambda(n))
     (the exponent of the Fermat liar group), built by the Chinese remainder theorem from a primitive root g_p
     of each p^e || n:  b = g_p^(phi(p^e)/gcd(n-1, p-1)) mod p^e. Odd n >= 3. Its index (n-1)/L is d_lambda(n). */
  NT.bestLiar = function (n) {
    const nn = B(n); if (nn < 3n || (nn & 1n) === 0n) throw new Error('odd n expected');
    const f = factorB(nn); const rs = [], ms = [];
    for (const [p, e] of f) { const m = p ** BigInt(e); const ph = (p - 1n) * p ** BigInt(e - 1); const g = B(NT.primitiveRoot(m)); const k = gcdB(nn - 1n, p - 1n); rs.push(powmodB(g, ph / k, m)); ms.push(m); }
    const x = crtB(rs, ms); let b = x.r; if (b === 1n && nn > 3n) { /* L* = 1: every liar is 1 or has order 1 */ }
    const L = orderB(b, nn, null, f);
    return { b: nar(b), L: nar(L), index: nar((nn - 1n) / L), parts: f.map(([p, e], i) => ({ p: nar(p), e, residue: nar(rs[i]), order: nar(gcdB(nn - 1n, p - 1n)) })) };
  };

  // ------------------------------------------------------------------ formatting helpers
  NT.group = function (x, sep = '\u2009') { const s = String(x); const neg = s[0] === '-'; const t = neg ? s.slice(1) : s; if (t.length <= 4) return s; return (neg ? '-' : '') + t.replace(/\B(?=(\d{3})+(?!\d))/g, sep); };
  NT.short = function (x, keep = 12) { const s = String(x); if (s.length <= keep * 2 + 3) return s; return s.slice(0, keep) + '\u2026' + s.slice(-keep) + ' (' + s.length + ' digits)'; };
  NT.version = '1.0.0';

  return NT;
}
/* NT_FACTORY.toString() is used by the Explorer to build a Web Worker from a Blob (file:// pages cannot load worker files). */
(function (g) { const NT = NT_FACTORY(g); g.NT = NT; g.NT_FACTORY = NT_FACTORY; if (typeof module !== 'undefined' && module.exports) { module.exports = NT; module.exports.NT_FACTORY = NT_FACTORY; } })(typeof globalThis !== 'undefined' ? globalThis : this);
