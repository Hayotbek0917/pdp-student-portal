export type RacerMeta = {
  id: string;
  name: string;
  color: string;
  isPlayer?: boolean;
};

/** Mutable race state: read inside useFrame, so React never re-renders the canvas. */
export type RaceState = {
  start: number;
  end: number | null;
  textLen: number;
  speeds: Record<string, number>;
  player: number;
};

export const TRACK = 140;

export function progressOf(race: RaceState, r: RacerMeta, now: number) {
  if (r.isPlayer) return race.player;
  const v = race.speeds[r.id];
  if (!v || !race.start) return 0;
  const sec = ((race.end ?? now) - race.start) / 1000;
  return Math.min(1, (((v * 5) / 60) * sec) / race.textLen);
}

/** Higher = better. Finished racers are ordered by finish time. */
export function rankScore(race: RaceState, r: RacerMeta, now: number) {
  const p = progressOf(race, r, now);
  if (p < 1) return p;
  const fin = r.isPlayer
    ? ((race.end ?? now) - race.start) / 1000
    : race.textLen / ((race.speeds[r.id] * 5) / 60);
  return 1 + 1 / (1 + fin);
}
