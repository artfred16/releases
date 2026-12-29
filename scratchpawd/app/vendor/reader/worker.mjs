// Reads one picture of a few handwritten words. It runs beside the app, so the pen never waits for it.
// The reader is Microsoft's TrOCR (small, handwritten): the encoder looks at the picture, the decoder writes word pieces one by one.
import * as ort from './ort.wasm.min.mjs';

const SIDE = 384;
const LAYERS = 6;
const END = 2; // also what the decoder starts with
const LONGEST = 48;
let encoder, decoder, words;

async function start(files) {
  ort.env.wasm.numThreads = 1; // more need two HTTP headers that GitHub Pages cannot send
  ort.env.wasm.wasmBinary = files.wasm;
  ort.env.wasm.wasmPaths = { mjs: new URL('./ort-wasm-simd-threaded.mjs', import.meta.url).href };
  words = JSON.parse(new TextDecoder().decode(files.words));
  encoder = await ort.InferenceSession.create(new Uint8Array(files.encoder));
  decoder = await ort.InferenceSession.create(new Uint8Array(files.decoder));
}

/** `picture` is SIDE x SIDE x 3, from -1 (black) to 1 (white). `sure` goes from 0 to 1. */
async function read(picture) {
  const { last_hidden_state: seen } = await encoder.run({ pixel_values: new ort.Tensor('float32', picture, [1, 3, SIDE, SIDE]) });
  const past = {};
  for (let i = 0; i < LAYERS; i++) for (const a of ['decoder', 'encoder']) for (const k of ['key', 'value']) {
    past[`past_key_values.${i}.${a}.${k}`] = new ort.Tensor('float32', new Float32Array(0), [1, 8, 0, 32]);
  }
  const out = [];
  let last = END;
  let sum = 0;
  while (out.length < LONGEST) {
    const first = !out.length;
    const answer = await decoder.run({
      input_ids: new ort.Tensor('int64', BigInt64Array.of(BigInt(last)), [1, 1]), encoder_hidden_states: seen, use_cache_branch: new ort.Tensor('bool', [!first], [1]), ...past,
    });
    const scores = answer.logits.data;
    let best = 0;
    for (let i = 1; i < scores.length; i++) if (scores[i] > scores[best]) best = i;
    if (best === END) break;
    let all = 0;
    for (const score of scores) all += Math.exp(score - scores[best]);
    sum -= Math.log(all);
    out.push(best);
    last = best;
    // What the picture looks like stays the same after the first step.
    for (const name in past) if (first || name.includes('.decoder.')) past[name] = answer[name.replace('past_key_values', 'present')];
  }
  const text = out.filter((i) => i > 3).map((i) => words[i] ?? '').join('').replaceAll('▁', ' ').trim();
  return { text, sure: out.length ? Math.exp(sum / out.length) : 0 };
}

self.onmessage = async ({ data }) => {
  try {
    if (data.files) await start(data.files);
    self.postMessage(data.files ? { ready: true } : { id: data.id, ...(await read(data.picture)) });
  } catch (e) {
    self.postMessage({ id: data.id, error: String(e) });
  }
};
