// Both instruments share one audio context. Each engine is the instrument's
// own: G Funk's plug-in engine as WebAssembly, and Sound Bowl's engine in
// JavaScript. Nothing is created until the visitor first plays.
const ASSETS = '/instruments/';

export function createInstrumentSound({ onBowl, onError }) {
  let context = null;
  let master = null;
  let meter = null;
  let samples = null;
  let volume = 0.8;
  let closed = false;
  const nodes = {};
  const queues = { synth: [], bowl: [] };
  const gates = {};
  const starting = {};

  const fail = (error) => {
    if (!closed) onError?.(error);
  };
  const level = (value) => value * value * 1.2;

  function open() {
    if (context) return context;
    const Context = window.AudioContext || window.webkitAudioContext;
    if (!Context || !window.AudioWorkletNode || !window.WebAssembly) {
      throw new Error('This browser has no audio worklet support');
    }
    try {
      // Play through the silent switch on iPhones, as a music app would.
      if (navigator.audioSession) navigator.audioSession.type = 'playback';
    } catch {
      // Older Safari versions refuse the setting; sound still works.
    }
    context = new Context({ latencyHint: 'interactive', sampleRate: 48000 });
    master = context.createGain();
    master.gain.value = level(volume);
    const guard = context.createDynamicsCompressor();
    guard.threshold.value = -6;
    guard.knee.value = 6;
    guard.ratio.value = 12;
    guard.attack.value = 0.003;
    guard.release.value = 0.2;
    meter = context.createAnalyser();
    meter.fftSize = 1024;
    samples = new Float32Array(meter.fftSize);
    master.connect(guard).connect(context.destination);
    guard.connect(meter);
    return context;
  }

  async function create(name) {
    if (name === 'synth') {
      const [bytes] = await Promise.all([
        fetch(`${ASSETS}g-funk.wasm`).then((response) => {
          if (!response.ok) throw new Error(`G Funk engine: HTTP ${response.status}`);
          return response.arrayBuffer();
        }),
        context.audioWorklet.addModule(`${ASSETS}g-funk-audio.js`),
      ]);
      return new AudioWorkletNode(context, 'g-funk', {
        numberOfInputs: 0,
        outputChannelCount: [2],
        processorOptions: { wasm: bytes, params: 99 },
      });
    }
    await context.audioWorklet.addModule(`${ASSETS}sound-bowl-audio.js`);
    return new AudioWorkletNode(context, 'sound-bowl', {
      numberOfInputs: 0,
      outputChannelCount: [2],
    });
  }

  // Call this inside a tap or key press, or the browser keeps audio blocked.
  function start(name) {
    if (closed) return;
    try {
      open();
    } catch (error) {
      fail(error);
      return;
    }
    if (context.state !== 'running') context.resume().catch(() => {});
    starting[name] ||= create(name)
      .then((node) => {
        if (closed) {
          node.disconnect();
          return;
        }
        const trim = context.createGain();
        node.onprocessorerror = fail;
        if (name === 'bowl') node.port.onmessage = (event) => onBowl?.(event.data);
        node.connect(trim).connect(master);
        nodes[name] = { node, trim };
        trim.gain.value = 0;
        if (gates[name]) gate(name, ...gates[name]);
        for (const message of queues[name].splice(0)) send(name, message);
      })
      .catch(fail);
  }

  function send(name, message) {
    if (nodes[name]) nodes[name].node.port.postMessage(message);
    else queues[name].push(message);
  }

  // Open or close an instrument's output: wait, then glide to the new gain.
  function gate(name, gain, wait = 0, glide = 0.005) {
    gates[name] = [gain, wait, glide];
    const output = nodes[name]?.trim.gain;
    if (!output) return;
    const now = context.currentTime;
    if (output.cancelAndHoldAtTime) output.cancelAndHoldAtTime(now);
    else {
      const held = output.value;
      output.cancelScheduledValues(now);
      output.setValueAtTime(held, now);
    }
    output.setTargetAtTime(gain, now + wait, glide);
  }

  return {
    start,
    send,
    gate,
    setVolume(value) {
      volume = value;
      master?.gain.setTargetAtTime(level(value), context.currentTime, 0.02);
    },
    level() {
      if (!meter || context.state !== 'running') return 0;
      meter.getFloatTimeDomainData(samples);
      let sum = 0;
      for (const sample of samples) sum += sample * sample;
      return Math.sqrt(sum / samples.length);
    },
    pause: () => context?.state === 'running' && context.suspend().catch(() => {}),
    close() {
      closed = true;
      context?.close().catch(() => {});
    },
  };
}
