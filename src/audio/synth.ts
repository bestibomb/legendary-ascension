export function pickup() {
  tone(960, 1580, 0.11, 0.14);
}
import { S } from "./../game/state";
import { engineAudio } from "./context";
import { $, icon } from "./../ui/dom";
export function audioStart() {
  try {
    if (!S.ac) {
      S.ac = engineAudio() ?? new AudioContext();
      S.master = S.ac.createGain();
      S.master.connect(S.ac.destination);
      S.master.gain.value = S.muted ? 0 : 0.32;
    }
    if (S.ac.state === "suspended") S.ac.resume();
  } catch {}
}
export function tone(
  f: number,
  to: number,
  d: number,
  v: number = 0.22,
  type: OscillatorType = "sine",
  delay = 0,
) {
  if (S.demo || !S.master || S.muted || S.voices >= 28) return;
  S.voices++;
  const t = S.ac.currentTime + delay,
    o = S.ac.createOscillator(),
    g = S.ac.createGain();
  o.onended = () => S.voices--;
  o.type = type;
  o.frequency.setValueAtTime(f, t);
  o.frequency.exponentialRampToValueAtTime(to, t + d);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(v, t + 0.006);
  g.gain.exponentialRampToValueAtTime(0.0001, t + d);
  o.connect(g);
  g.connect(S.master);
  o.start(t);
  o.stop(t + d + 0.01);
}
export function tune(
  notes: number[],
  d = 0.11,
  type: OscillatorType = "triangle",
) {
  notes.forEach((n, i) => tone(n, n * 0.99, d * 2.7, 0.32, type, i * d));
}
export function soundUI() {
  $("audio").innerHTML = icon(S.muted ? "silent" : "sound");
  $("audio").title = (S.muted ? "Unmute" : "Mute") + " (M)";
  $("audio").setAttribute("aria-label", S.muted ? "Unmute" : "Mute");
}
export function mute() {
  audioStart();
  S.muted = !S.muted;
  if (S.master) S.master.gain.value = S.muted ? 0 : 0.32;
  try {
    localStorage.legendary_ascension_phaser_mute_v1 = S.muted ? "1" : "0";
  } catch {}
  soundUI();
  tone(550, 830, 0.13);
}
