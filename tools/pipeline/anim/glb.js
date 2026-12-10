// Minimal GLB reader: nodes, hierarchy, animations as sampled arrays.
const fs = require('fs');
const THREE = require('three');
const CT = { 5120: Int8Array, 5121: Uint8Array, 5122: Int16Array, 5123: Uint16Array, 5125: Uint32Array, 5126: Float32Array };
const NC = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4, MAT4: 16 };
function load(path) {
  const b = fs.readFileSync(path);
  const jl = b.readUInt32LE(12);
  const j = JSON.parse(b.slice(20, 20 + jl));
  const bo = 20 + jl + 8;
  const bin = b.slice(bo);
  function acc(i) {
    const a = j.accessors[i], v = j.bufferViews[a.bufferView];
    const T = CT[a.componentType], n = NC[a.type];
    const off = (v.byteOffset || 0) + (a.byteOffset || 0);
    const out = new Float32Array(a.count * n);
    const stride = v.byteStride || n * T.BYTES_PER_ELEMENT;
    for (let k = 0; k < a.count; k++) for (let c = 0; c < n; c++) {
      const p = bin.byteOffset + off + k * stride + c * T.BYTES_PER_ELEMENT;
      let x = new T(bin.buffer.slice(p, p + T.BYTES_PER_ELEMENT))[0];
      if (a.normalized) x = T === Int16Array ? Math.max(x / 32767, -1) : T === Int8Array ? Math.max(x / 127, -1) : T === Uint16Array ? x / 65535 : T === Uint8Array ? x / 255 : x;
      out[k * n + c] = x;
    }
    return out;
  }
  const nodes = j.nodes.map((n, i) => ({
    i, name: n.name || ('n' + i), parent: -1, children: n.children || [],
    t: new THREE.Vector3().fromArray(n.translation || [0, 0, 0]),
    r: new THREE.Quaternion().fromArray(n.rotation || [0, 0, 0, 1]),
    s: new THREE.Vector3().fromArray(n.scale || [1, 1, 1]),
  }));
  nodes.forEach(n => n.children.forEach(c => nodes[c].parent = n.i));
  const anims = (j.animations || []).map(a => ({
    name: a.name,
    ch: a.channels.map(c => {
      const s = a.samplers[c.sampler];
      return { node: c.target.node, path: c.target.path, times: acc(s.input), vals: acc(s.output), interp: s.interpolation || 'LINEAR' };
    }),
  }));
  anims.forEach(a => a.dur = Math.max(...a.ch.map(c => c.times[c.times.length - 1])));
  const byName = {}; nodes.forEach(n => byName[n.name] = n);
  return { j, nodes, anims, byName, acc };
}
// sample channel at time t -> array
function sample(ch, t) {
  const T = ch.times, n = ch.path === 'rotation' ? 4 : 3;
  if (t <= T[0]) return Array.from(ch.vals.slice(0, n));
  if (t >= T[T.length - 1]) return Array.from(ch.vals.slice((T.length - 1) * n, T.length * n));
  let k = 0; while (T[k + 1] < t) k++;
  const f = (t - T[k]) / (T[k + 1] - T[k]);
  if (n === 4) {
    const a = new THREE.Quaternion().fromArray(ch.vals, k * 4), b = new THREE.Quaternion().fromArray(ch.vals, k * 4 + 4);
    return a.slerp(b, f).toArray();
  }
  const o = []; for (let c = 0; c < n; c++) o.push(ch.vals[k * n + c] * (1 - f) + ch.vals[k * n + n + c] * f);
  return o;
}
// pose: per node local {t,r,s}; apply anim at time t
function pose(g, anim, t) {
  const P = g.nodes.map(n => ({ t: n.t.clone(), r: n.r.clone(), s: n.s.clone() }));
  if (anim) for (const c of anim.ch) {
    const v = sample(c, t), p = P[c.node];
    if (c.path === 'rotation') p.r.fromArray(v); else if (c.path === 'translation') p.t.fromArray(v); else if (c.path === 'scale') p.s.fromArray(v);
  }
  return P;
}
function worlds(g, P) {
  const W = new Array(g.nodes.length);
  const rec = i => {
    if (W[i]) return W[i];
    const n = g.nodes[i], m = new THREE.Matrix4().compose(P[i].t, P[i].r, P[i].s);
    W[i] = n.parent >= 0 ? rec(n.parent).clone().multiply(m) : m;
    return W[i];
  };
  g.nodes.forEach(n => rec(n.i));
  return W;
}
module.exports = { load, sample, pose, worlds, THREE };
