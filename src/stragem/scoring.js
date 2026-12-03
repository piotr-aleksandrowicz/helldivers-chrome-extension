import config from './config';

/**
 * Points for one completed stratagem.
 *
 *   base  = basePerArrow * arrowCount            (longer stratagem = more points)
 *   par   = (arrowCount - 1) * parMsPerArrow     (the timer starts on the first arrow,
 *                                                 so only the gaps between arrows count)
 *   bonus = base * speedBonusFactor * clamp(1 - elapsedMs / par, 0, 1)
 *
 * Par scales with length, so a 3 arrow and a 9 arrow stratagem are judged by the
 * same per-arrow speed. Slower than par earns the base points and no bonus.
 *
 * @param {number} arrowCount stratagem length
 * @param {number} elapsedMs  time from the first to the last arrow, in milliseconds
 * @param {object} scoring    tunables, defaults to config.scoring
 * @returns {{ base: number, bonus: number, total: number, parMs: number }}
 */
export function calculateScore(arrowCount, elapsedMs, scoring = config.scoring) {
  const { basePerArrow, parMsPerArrow, speedBonusFactor } = scoring;

  const base = basePerArrow * arrowCount;
  const parMs = Math.max(arrowCount - 1, 1) * parMsPerArrow;

  // A bad measurement (NaN, Infinity) earns no bonus, a negative one is treated as instant.
  const elapsed = Number.isNaN(elapsedMs) ? Infinity : Math.max(elapsedMs, 0);
  const underPar = Math.min(Math.max(1 - elapsed / parMs, 0), 1);

  const bonus = Math.round(base * speedBonusFactor * underPar);

  return { base, bonus, total: base + bonus, parMs };
}
