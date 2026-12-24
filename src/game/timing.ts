// Phaser supplies the RAF timestamp. Advance the deadline by whole periods
// so uneven display intervals do not accumulate drift or trigger extra frames.

export class Pacer {
  last?: number;
  due = 0;
  limit = 0;
  accept(now: number, limit: number) {
    const period = limit ? 1000 / limit : 0;
    if (
      this.last === undefined ||
      limit !== this.limit ||
      now - this.last > 100 ||
      now < this.last
    ) {
      this.due = now;
      this.limit = limit;
    }
    if (now + 0.45 < this.due) return;
    const elapsed = this.last === undefined ? 0 : Math.max(0, now - this.last);
    this.last = now;
    this.due = period
      ? this.due +
        Math.max(1, Math.floor((now + 0.45 - this.due) / period) + 1) * period
      : now;
    return elapsed;
  }
}
export function estimate(samples: number[]) {
  const sorted = samples.slice().sort((a, b) => a - b);
  const rate = 1000 / sorted[Math.floor(sorted.length * 0.5)];
  return (
    [30, 60, 75, 90, 100, 120, 144, 165, 180, 200, 240, 300, 360, 480].find(
      (n) => Math.abs(rate - n) < n * 0.025,
    ) ?? Math.round(rate)
  );
}
export const automatic = (hz: number) =>
  hz >= 230 ? 240 : hz >= 115 ? 120 : hz >= 50 ? 60 : 30;
