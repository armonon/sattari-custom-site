// Runs G Funk's own sound engine, compiled for the web, on the browser's audio thread.
const nop = () => 0, QUIET = 12 * 48000 / 128;
registerProcessor('g-funk', class extends AudioWorkletProcessor {
  constructor(o) {
    super();
    const { wasm, params } = o.processorOptions;
    const x = this.x = new WebAssembly.Instance(new WebAssembly.Module(wasm), { wasi_snapshot_preview1: { fd_close: nop, fd_seek: nop, fd_write: nop } }).exports;
    x._initialize(); this.params = params; this.ready = !!x.prepare(sampleRate); this.keys = new Set(); this.quiet = 0; this.busy = this.blocks = 0;
    this.port.onmessage = e => { this.quiet = 0; this.read(e.data); };
  }
  cables(c) { const x = this.x; new Uint16Array(x.memory.buffer, x.cables(), c.length).set(c); x.patch(c.length / 2); }
  read(m) {
    const x = this.x, p = () => new Float32Array(x.memory.buffer, x.params(), this.params);
    if (m.load) { p().set(m.load); x.controls(); this.cables(m.cables); x.restart(); }
    else if (m.cables) this.cables(m.cables);
    if (m.set) { p()[m.set[0]] = m.set[1]; x.controls(); }
    if (m.on != null) { this.keys.add(m.on); x.note(m.on, .8, 1); }
    if (m.off != null) { this.keys.delete(m.off); x.note(m.off, 0, 0); }
    if (m.bend != null) x.bend(m.bend);
    if (m.wheel != null) x.wheel(m.wheel);
    if (m.trigger) x.trigger();
    if (m.panic) { this.keys.clear(); x.panic(); }
  }
  process(_, [out]) {
    if (!this.ready || this.quiet > QUIET) return true;
    const x = this.x, n = out[0].length, t = Date.now(); let peak = 0;
    for (let at = 0; at < n; at += 128) {
      const k = Math.min(128, n - at); x.process(k);
      const y = new Float32Array(x.memory.buffer, x.output(), 256);
      out[0].set(y.subarray(0, k), at); (out[1] || out[0]).set(y.subarray(128, 128 + k), at);
      for (let i = 0; i < k; i += 4) peak = Math.max(peak, Math.abs(y[i]), Math.abs(y[128 + i]));
    }
    // Nothing held and nothing sounding for 12 seconds: stop working until something is touched.
    this.quiet = peak < 1e-5 && !this.keys.size ? this.quiet + 1 : 0;
    this.busy += Date.now() - t;
    if (++this.blocks === 400) { this.port.postMessage({ load: this.busy / (400 * n / sampleRate * 1000) }); this.busy = this.blocks = 0; }
    return true;
  }
});
