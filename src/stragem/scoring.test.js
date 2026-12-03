import { calculateScore } from './scoring';

const scoring = { basePerArrow: 10, parMsPerArrow: 350, speedBonusFactor: 2 };

describe('calculateScore', () => {
  test('base points grow with stratagem length', () => {
    expect(calculateScore(3, 99999, scoring).base).toBe(30);
    expect(calculateScore(9, 99999, scoring).base).toBe(90);
  });

  test('par time is one par interval for every gap between arrows', () => {
    expect(calculateScore(3, 0, scoring).parMs).toBe(2 * 350);
    expect(calculateScore(9, 0, scoring).parMs).toBe(8 * 350);
  });

  test('exactly par earns no bonus', () => {
    expect(calculateScore(5, 4 * 350, scoring)).toEqual({ base: 50, bonus: 0, total: 50, parMs: 1400 });
  });

  test('slower than par earns the base points only', () => {
    expect(calculateScore(5, 60000, scoring)).toMatchObject({ base: 50, bonus: 0, total: 50 });
  });

  test('half of par doubles the points with factor 2', () => {
    expect(calculateScore(5, 700, scoring)).toMatchObject({ base: 50, bonus: 50, total: 100 });
  });

  test('faster always scores more', () => {
    const times = [1400, 1200, 1000, 800, 600, 400, 200];
    const totals = times.map((ms) => calculateScore(5, ms, scoring).total);
    for (let i = 1; i < totals.length; i++) {
      expect(totals[i]).toBeGreaterThan(totals[i - 1]);
    }
  });

  test('bonus is capped at factor * base, an instant run is the maximum', () => {
    expect(calculateScore(5, 0, scoring)).toMatchObject({ bonus: 100, total: 150 });
    expect(calculateScore(5, -500, scoring)).toMatchObject({ bonus: 100, total: 150 });
  });

  test('same per-arrow speed gives the same bonus ratio, longer stratagem pays more', () => {
    const short = calculateScore(3, 2 * 250, scoring);
    const long = calculateScore(9, 8 * 250, scoring);
    expect(long.bonus / long.base).toBeCloseTo(short.bonus / short.base, 1);
    expect(long.total).toBeGreaterThan(short.total);
  });

  test('a broken measurement earns no bonus', () => {
    expect(calculateScore(5, NaN, scoring).bonus).toBe(0);
    expect(calculateScore(5, Infinity, scoring).bonus).toBe(0);
  });

  test('values from the design table', () => {
    expect(calculateScore(3, 2 * 175, scoring).total).toBe(60);
    expect(calculateScore(5, 4 * 250, scoring).total).toBe(79);
    expect(calculateScore(9, 8 * 120, scoring).total).toBe(208);
  });

  test('uses config.scoring by default', () => {
    expect(calculateScore(4, 0).total).toBeGreaterThan(calculateScore(4, 99999).total);
  });
});
