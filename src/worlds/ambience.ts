import { S } from "../game/state";
import { tone } from "../audio/synth";
import { active as w, randomSeed } from "./registry";

let noise: AudioBuffer | undefined;
let wind: AudioBufferSourceNode | undefined;
export function quiet() {
  wind?.stop();
  wind = undefined;
}
export function ambience(event: boolean) {
  if (!S.master || S.demo || S.muted || S.voices >= 24) return;
  const f = w.frequency,
    ac = S.ac;
  if (w.id === "ice" || w.id === "fire") {
    if (!noise) {
      const r = randomSeed(821);
      noise = ac.createBuffer(1, ac.sampleRate, ac.sampleRate);
      const data = noise.getChannelData(0);
      for (let i = 0; i < data.length; i++) data[i] = r() * 2 - 1;
    }
    quiet();
    const source = (wind = ac.createBufferSource()),
      filter = ac.createBiquadFilter(),
      gain = ac.createGain(),
      now = ac.currentTime;
    source.buffer = noise;
    source.loop = true;
    filter.type = w.id === "ice" ? "bandpass" : "lowpass";
    filter.frequency.setValueAtTime(f * 1.6, now);
    filter.frequency.linearRampToValueAtTime(f * 3, now + 1.6);
    gain.gain.setValueAtTime(0, now);
    gain.gain.linearRampToValueAtTime(event ? 0.24 : 0.12, now + 0.8);
    gain.gain.linearRampToValueAtTime(0, now + 2.38);
    source.connect(filter);
    filter.connect(gain);
    gain.connect(S.master);
    source.start();
    source.stop(now + 2.4);
  }
  switch (w.id) {
    case "fire":
      tone(55, 31, 2.4, 0.11, "triangle");
      tone(275, 65, 0.09, 0.04, "sawtooth", 0.7);
      break;
    case "ice":
      tone(f * 2, f * 1.99, 1.8, 0.025);
      break;
    case "cyber":
      tone(f, f, 1.55, 0.035, "square");
      tone(f * 5, f * 2, 0.24, 0.055, "triangle", 0.38);
      break;
    case "toxic":
      for (let i = 0; i < 4; i++)
        tone(f + i * 26, f * (2 + i * 0.2), 0.18, 0.065, "sine", i * i * 0.19);
      break;
    case "void":
      tone(f, f * 0.92, 3, 0.12);
      tone(f + 1, f * 0.96, 3, 0.09, "triangle");
      break;
    case "sky":
      for (const [i, n] of [1, 1.5, 2.006].entries())
        tone(f * n, f * n * 0.998, 2.5, 0.045, "sine", 0.26 * i);
  }
}
