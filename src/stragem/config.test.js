import config from './config';
import { randomGameText } from './helpers';

// The speech line has room for two lines of text in the narrow side panel.
const MAX_LENGTH = 45;

describe.each([
  ['successTexts', config.successTexts],
  ['failureTexts', config.failureTexts],
])('%s', (name, texts) => {
  // randomGameText keeps picking until the line differs from the last one, so 1 line would loop forever
  test('has at least 2 lines', () => {
    expect(texts.length).toBeGreaterThanOrEqual(2);
  });

  test('lines are unique', () => {
    const lower = texts.map((t) => t.toLowerCase());
    expect(new Set(lower).size).toBe(lower.length);
  });

  test(`lines are upper case and fit the panel (max ${MAX_LENGTH} characters)`, () => {
    texts.forEach((text) => {
      expect(text.trim()).toBe(text);
      expect(text.length).toBeGreaterThan(0);
      expect(text.length).toBeLessThanOrEqual(MAX_LENGTH);
      expect(text).toBe(text.toUpperCase());
    });
  });
});

describe('randomGameText', () => {
  test('never repeats the previous line', () => {
    let previous = config.successTexts[0];
    for (let i = 0; i < 200; i++) {
      const next = randomGameText('succesfull', previous);
      expect(next).not.toBe(previous);
      expect(config.successTexts).toContain(next);
      previous = next;
    }
  });

  test('picks from the failure lines for a failed stratagem', () => {
    for (let i = 0; i < 50; i++) {
      expect(config.failureTexts).toContain(randomGameText('failed', ''));
    }
  });
});
