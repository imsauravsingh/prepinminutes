/** PrepDB timing in ms, measured frame by frame from the reference behaviour. Speed scales the whole clock. */
export const TIME = {
  /** A row or card travelling to its place. */
  move: 780,
  /** Delay between one row and the next. */
  stagger: 48,
  leave: 540,
  calloutIn: 420,
  calloutOut: 240,
  cut: 700,
  cutDelay: 470,
  camera: 700,
  /** First movement in each panel: the database, then the result, then the app. */
  source: 120,
  result: 280,
  app: 690,
  /** A request has to reach the database before any row can leave it. */
  request: 620,
  /** Autoplay: shortest step, and the reading pause after the last movement. */
  step: 3200,
  read: 1500,
} as const;

export const inOut = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);
export const out = (t: number) => 1 - (1 - t) ** 3;
