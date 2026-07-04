/* Ambient sound engine — all sounds are synthesized with the Web Audio API,
   so the app stays 100% offline with zero audio assets. */

export type Ambient = "rain" | "forest" | "library" | "white";

let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let nodes: AudioNode[] = [];
let timers: number[] = [];
let current: Ambient | null = null;

function ensureCtx() {
  if (!ctx) {
    ctx = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
    master = ctx.createGain();
    master.gain.value = 0.35;
    master.connect(ctx.destination);
  }
  if (ctx.state === "suspended") ctx.resume();
  return { ctx: ctx!, master: master! };
}

function noiseBuffer(c: AudioContext, kind: "white" | "pink" | "brown") {
  const len = 2 * c.sampleRate;
  const buf = c.createBuffer(1, len, c.sampleRate);
  const data = buf.getChannelData(0);
  let b0 = 0, b1 = 0, b2 = 0, last = 0;
  for (let i = 0; i < len; i++) {
    const white = Math.random() * 2 - 1;
    if (kind === "white") data[i] = white * 0.6;
    else if (kind === "brown") {
      last = (last + 0.02 * white) / 1.02;
      data[i] = last * 3.5;
    } else {
      b0 = 0.99765 * b0 + white * 0.099046;
      b1 = 0.963 * b1 + white * 0.2965164;
      b2 = 0.57 * b2 + white * 1.0526913;
      data[i] = (b0 + b1 + b2 + white * 0.1848) * 0.11;
    }
  }
  return buf;
}

function loopNoise(c: AudioContext, kind: "white" | "pink" | "brown", filterHz: number | null, gain: number, out: AudioNode) {
  const src = c.createBufferSource();
  src.buffer = noiseBuffer(c, kind);
  src.loop = true;
  const g = c.createGain();
  g.gain.value = gain;
  let head: AudioNode = src;
  if (filterHz) {
    const f = c.createBiquadFilter();
    f.type = "lowpass";
    f.frequency.value = filterHz;
    src.connect(f);
    head = f;
  }
  head.connect(g);
  g.connect(out);
  src.start();
  nodes.push(src, g);
  return g;
}

function chirp(c: AudioContext, out: AudioNode) {
  const o = c.createOscillator();
  const g = c.createGain();
  const base = 2200 + Math.random() * 1800;
  o.frequency.setValueAtTime(base, c.currentTime);
  o.frequency.exponentialRampToValueAtTime(base * (1.2 + Math.random() * 0.5), c.currentTime + 0.12);
  o.frequency.exponentialRampToValueAtTime(base * 0.9, c.currentTime + 0.25);
  g.gain.setValueAtTime(0.0001, c.currentTime);
  g.gain.exponentialRampToValueAtTime(0.05, c.currentTime + 0.03);
  g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + 0.3);
  o.connect(g);
  g.connect(out);
  o.start();
  o.stop(c.currentTime + 0.35);
}

function droplet(c: AudioContext, out: AudioNode) {
  const o = c.createOscillator();
  const g = c.createGain();
  const f = 600 + Math.random() * 900;
  o.frequency.setValueAtTime(f, c.currentTime);
  o.frequency.exponentialRampToValueAtTime(f * 0.5, c.currentTime + 0.08);
  g.gain.setValueAtTime(0.0001, c.currentTime);
  g.gain.exponentialRampToValueAtTime(0.03, c.currentTime + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + 0.1);
  o.connect(g);
  g.connect(out);
  o.start();
  o.stop(c.currentTime + 0.12);
}

export function playAmbient(kind: Ambient) {
  stopAmbient();
  const { ctx: c, master: m } = ensureCtx();
  current = kind;
  if (kind === "white") {
    loopNoise(c, "white", null, 0.5, m);
  } else if (kind === "rain") {
    loopNoise(c, "pink", 1400, 0.9, m);
    const drip = () => {
      if (current !== "rain") return;
      droplet(c, m);
      timers.push(window.setTimeout(drip, 120 + Math.random() * 500));
    };
    drip();
  } else if (kind === "forest") {
    loopNoise(c, "brown", 700, 0.7, m);
    loopNoise(c, "pink", 3000, 0.12, m); // leaves
    const bird = () => {
      if (current !== "forest") return;
      if (Math.random() < 0.7) chirp(c, m);
      timers.push(window.setTimeout(bird, 1500 + Math.random() * 4000));
    };
    bird();
  } else if (kind === "library") {
    loopNoise(c, "brown", 300, 0.5, m); // room tone
    const flutter = () => {
      if (current !== "library") return;
      // soft page turn: short band-passed noise burst
      const src = c.createBufferSource();
      src.buffer = noiseBuffer(c, "white");
      const bp = c.createBiquadFilter();
      bp.type = "bandpass";
      bp.frequency.value = 900;
      const g = c.createGain();
      g.gain.setValueAtTime(0.0001, c.currentTime);
      g.gain.exponentialRampToValueAtTime(0.035, c.currentTime + 0.05);
      g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + 0.4);
      src.connect(bp);
      bp.connect(g);
      g.connect(m);
      src.start();
      src.stop(c.currentTime + 0.45);
      timers.push(window.setTimeout(flutter, 6000 + Math.random() * 12000));
    };
    flutter();
  }
}

export function stopAmbient() {
  current = null;
  timers.forEach((t) => window.clearTimeout(t));
  timers = [];
  nodes.forEach((n) => {
    try {
      if (n instanceof AudioBufferSourceNode) n.stop();
      n.disconnect();
    } catch {
      /* already stopped */
    }
  });
  nodes = [];
}

export function setAmbientVolume(v: number) {
  if (master) master.gain.value = v;
}

export function currentAmbient() {
  return current;
}

/** Short completion chime for timers. */
export function chime() {
  const { ctx: c, master: m } = ensureCtx();
  [523.25, 659.25, 783.99].forEach((f, i) => {
    const o = c.createOscillator();
    const g = c.createGain();
    o.type = "sine";
    o.frequency.value = f;
    const t0 = c.currentTime + i * 0.15;
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(0.2, t0 + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.6);
    o.connect(g);
    g.connect(m);
    o.start(t0);
    o.stop(t0 + 0.7);
  });
}
