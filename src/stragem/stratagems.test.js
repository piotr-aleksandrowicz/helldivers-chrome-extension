import { stratagemData } from './stratagemData';
import { availableStratagems, groupedStratagems, stratagemTypes, mapArrows } from './avaliableStratgems';

const byValue = (value) => stratagemData.find((s) => s.value === value);

describe('stratagem data', () => {
  test('contains every stratagem from the wiki code table', () => {
    expect(stratagemData).toHaveLength(81);
  });

  test('values, labels and codes are unique', () => {
    ['value', 'label', 'code'].forEach((field) => {
      const all = stratagemData.map((s) => s[field]);
      expect(new Set(all).size).toBe(all.length);
    });
  });

  test('codes are 3 to 9 of U, D, L, R', () => {
    stratagemData.forEach((s) => {
      expect(s.code).toMatch(/^[UDLR]{3,9}$/);
    });
  });

  test('every stratagem has a type from stratagemTypes', () => {
    const types = stratagemTypes.map((t) => t.value);
    stratagemData.forEach((s) => expect(types).toContain(s.type));
  });

  test('every stratagem has an icon', () => {
    availableStratagems.forEach((s) => {
      expect(s.logo).toBeTruthy();
    });
  });

  test('groups cover all stratagems and no group is empty', () => {
    let count = 0;
    stratagemTypes.forEach((type) => {
      expect(groupedStratagems[type.value].length).toBeGreaterThan(0);
      count += groupedStratagems[type.value].length;
    });
    expect(count).toBe(availableStratagems.length);
    expect(Object.keys(groupedStratagems).sort()).toEqual(stratagemTypes.map((t) => t.value).sort());
  });

  // These four were wrong before v0.3.0
  test('regression: corrected codes', () => {
    expect(byValue('autocannon').code).toBe('DLDUUR');
    expect(byValue('stalwart').code).toBe('DLDUUL');
    expect(byValue('quasarCannon').code).toBe('DDULR');
    expect(byValue('ballisticShieldBackpack').code).toBe('DLDDUL');
    expect(byValue('shieldGeneratorRelay').code).toBe('DDLRLR');
  });
});

describe('mapArrows', () => {
  test('turns a code into arrows with only the first one active', () => {
    expect(mapArrows('DLUR')).toEqual([
      { id: 1, class: 'arrowDown', active: true, completed: false, failed: false },
      { id: 2, class: 'arrowLeft', active: false, completed: false, failed: false },
      { id: 3, class: 'arrowUp', active: false, completed: false, failed: false },
      { id: 4, class: 'arrowRight', active: false, completed: false, failed: false },
    ]);
  });
});
