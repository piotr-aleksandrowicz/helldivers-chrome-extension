import { useState, useEffect, useRef, useCallback } from 'react';

import arrowBlank from '../assets/arrow-blank.svg';
import arrowCompleted from '../assets/arrow-completed.svg';
import arrowFailed from '../assets/arrow-failed.svg';
import arrowBlankFailed from '../assets/arrow-blank-failed.svg';
import config from './config';

// Keys that map to a stratagem arrow. Letters are matched lower case, so CapsLock/Shift still work.
const keyToArrow = {
  ArrowUp: 'arrowUp', w: 'arrowUp',
  ArrowDown: 'arrowDown', s: 'arrowDown',
  ArrowLeft: 'arrowLeft', a: 'arrowLeft',
  ArrowRight: 'arrowRight', d: 'arrowRight',
};

/**
 * Calls onArrow('arrowUp' | 'arrowDown' | 'arrowLeft' | 'arrowRight') once per key press.
 * Ignores key repeat (holding a key down) and shortcuts such as Ctrl+W.
 * onArrow may return false to say "not handling this one", then the browser default
 * (for example scrolling with the arrow keys) is left alone.
 */
export function useArrowKeys(onArrow) {
  const handlerRef = useRef(onArrow);

  useEffect(() => {
    handlerRef.current = onArrow;
  });

  useEffect(() => {
    const downHandler = (event) => {
      if (!event.key || event.repeat || event.ctrlKey || event.metaKey || event.altKey) return;

      const arrow = keyToArrow[event.key] || keyToArrow[event.key.toLowerCase()];
      if (!arrow) return;

      if (handlerRef.current(arrow) !== false) event.preventDefault();
    };

    window.addEventListener('keydown', downHandler);
    return () => window.removeEventListener('keydown', downHandler);
  }, []);
}

/**
 * Stopwatch that measures real elapsed time with performance.now(), so it does not
 * drift like counting setInterval ticks does. `time` is in centiseconds (100 = 1 second)
 * and re-renders every 10ms while running.
 */
export function useStopwatch() {
  const [time, setTime] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  const runningRef = useRef(false);
  const originRef = useRef(0); // performance.now() at the moment the clock read 0
  const valueRef = useRef(0);  // clock value while stopped

  const read = useCallback(() => (
    runningRef.current ? Math.floor((performance.now() - originRef.current) / 10) : valueRef.current
  ), []);

  // Start (or continue) from `from` centiseconds. Does nothing when already running.
  const start = useCallback((from = valueRef.current) => {
    if (runningRef.current) return;
    valueRef.current = from;
    originRef.current = performance.now() - from * 10;
    runningRef.current = true;
    setIsRunning(true);
  }, []);

  // Stop and return the final value.
  const stop = useCallback(() => {
    valueRef.current = read();
    runningRef.current = false;
    setIsRunning(false);
    setTime(valueRef.current);
    return valueRef.current;
  }, [read]);

  // Set the clock to a value (only used while stopped).
  const set = useCallback((value) => {
    valueRef.current = value;
    setTime(value);
  }, []);

  const reset = useCallback(() => set(0), [set]);

  useEffect(() => {
    if (!isRunning) return undefined;
    const intervalId = setInterval(() => setTime(read()), 10);
    return () => clearInterval(intervalId);
  }, [isRunning, read]);

  return { time, isRunning, start, stop, set, reset };
}

export function pickArrow(arrow) {
  if(arrow.completed && !arrow.failed) {
    return arrowCompleted;
  } else if(arrow.completed && arrow.failed) {
    return arrowFailed;
  } else if(!arrow.completed && !arrow.failed) {
    return arrowBlank;
  } else {
    return arrowBlankFailed;
  }
}

export function randomArrayElement(array) {
  return array[Math.floor(Math.random() * array.length)];
}

export function randomGameText(game, currentText = null) {
  let text;
  if(game == 'succesfull') {
    text = randomArrayElement(config.successTexts);
  } else if(game == 'failed') {
    text = randomArrayElement(config.failureTexts);
  }

  while(currentText == text) {
    text = randomGameText(game, currentText);
  }

  return text
}

export function seconds(time) {
  return Math.floor((time % 6000) / 100);
}

export function milliseconds(time) {
  return time % 100;
}

export function parseGameMode(currentGame) {
  return currentGame == 'random' ? 'Practice Random Stratagems' : 'Practice Selected Stratagems';
}
