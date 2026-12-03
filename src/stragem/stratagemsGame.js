import React, { useState, useEffect, useRef } from 'react';

import { availableStratagems, groupedStratagems, stratagemTypes } from './avaliableStratgems';
import {
  useArrowKeys,
  useStopwatch,
  pickArrow,
  randomGameText,
  seconds,
  milliseconds,
  randomArrayElement,
  parseGameMode
} from './helpers';
import { calculateScore } from './scoring';
import config from './config';

function StratagemsGame(props) {
  const randomMode = props.mode === 'random';

  // States
  // stopwatch: `time` is in centiseconds, measured with performance.now()
  const stopwatch = useStopwatch();
  const { time } = stopwatch;
  const [bestTime, setBestTime] = useState(0);
  const [timeToBeat, setTimeToBeat] = useState(config.timeToBeat);
  // dropdown state
  const [dropdownOpen, setDropdownOpen] = useState(false);
  // game states
  const [stratgem, setStratgem] = useState(availableStratagems[0]);
  const [arrows, setArrows] = useState(stratgem.arrows);
  const [gameText, setGameText] = useState('');
  const [game, setGame] = useState();
  const [bestCombo, setBestCombo] = useState(0);
  const [combo, setCombo] = useState(0);
  // score states, the score is a streak: a failed stratagem resets it
  const [score, setScore] = useState(0);
  const [bestScore, setBestScore] = useState(0);
  const [lastScore, setLastScore] = useState(null);

  // performance.now() at the first arrow of the stratagem being played
  const attemptStartRef = useRef(0);
  // bumped whenever the game mode changes, so a flashing animation of the old mode stops
  const runIdRef = useRef(0);

  const sleep = ms => new Promise(r => setTimeout(r, ms));

  const handleDropdownOpen = () => {
    if(!randomMode && time === 0) setDropdownOpen(!dropdownOpen);
  };

  function selectStratagem(value) {
    const newStratgem = availableStratagems.find((stratgem) => stratgem.value === value);
    setStratgem(newStratgem);
    setDropdownOpen(false);
  }

  function randomStratagem() {
    let nextStratagem = randomArrayElement(availableStratagems);
    while(nextStratagem === stratgem) {
      nextStratagem = randomArrayElement(availableStratagems);
    }
    return nextStratagem;
  }

  // Flashes the arrows (and in random mode the progress bar). Returns false when the
  // game mode changed meanwhile and the caller should stop.
  async function flashArrows(runId, restoreTime, wait = 0, failed = false) {
    await sleep(wait);
    const blankArrows = arrows.map((arrow) => {
      return { id: arrow.id, class: arrow.class, active: false, completed: false, failed: false };
    });
    const completdArrows = arrows.map((arrow) => {
      return { id: arrow.id, class: arrow.class, active: false, completed: failed ? arrow.completed : true, failed: failed };
    });
    let interval = 0;
    while(interval < 15) {
      if(runIdRef.current !== runId) return false;
      if(interval % 2 === 0) {
        setArrows(blankArrows);
        if(randomMode) stopwatch.set(timeToBeat);
      } else {
        setArrows(completdArrows);
        if(randomMode) stopwatch.set(0);
      }
      interval +=1;

      await sleep(100);
    }
    if(runIdRef.current !== runId) return false;
    if(randomMode) stopwatch.set(restoreTime);
    return true;
  }

  async function checkArrow(arrowPressed) {
    let failedArrows = arrows.filter((arrow) => arrow.failed);
    if(failedArrows.length) return;

    let completedArrows = arrows.filter((arrow) => arrow.completed);
    if(completedArrows.length === arrows.length) return;

    let activeArrow = arrows.find((arrow) => arrow.active);
    if(!activeArrow) return;

    const runId = runIdRef.current;

    if(activeArrow.class === arrowPressed) {
      const pressedAt = performance.now();
      if(completedArrows.length === 0) {
        attemptStartRef.current = pressedAt;
        stopwatch.start();
      }
      const nextArrows = arrows.map((arrow) => {
        if (arrow.id === activeArrow.id) {
          return { id: arrow.id, class: arrow.class, active: false, completed: true, failed: arrow.failed };
        } else if (arrow.id === activeArrow.id + 1) {
          return { id: arrow.id, class: arrow.class, active: true, completed: arrow.completed, failed: arrow.failed };
        } else {
          return arrow;
        }
      });

      completedArrows = nextArrows.filter((arrow) => arrow.completed);
      if(completedArrows.length === arrows.length) {
        // time from the first to the last arrow, the same span par is calculated for
        const elapsedMs = pressedAt - attemptStartRef.current;
        const result = calculateScore(arrows.length, elapsedMs);
        const finalTime = stopwatch.stop();
        const newScore = score + result.total;

        setGame('succesfull');
        if (!randomMode && (bestTime === 0 || finalTime < bestTime)) setBestTime(finalTime);
        setScore(newScore);
        setBestScore(Math.max(bestScore, newScore));
        setLastScore(result);
        setGameText(randomGameText('succesfull', gameText));
        if(!await flashArrows(runId, finalTime)) return;

        if(randomMode) {
          setStratgem(randomStratagem());
          stopwatch.start(finalTime);
          setTimeToBeat(timeToBeat + config.timeBonus + ( arrows.length * 10 ) + ( combo * 0.9 ));
          setCombo(combo + 1);
        } else {
          resetArrows()
        }
        setGame(null);
      } else {
        setArrows(nextArrows);
      }

    } else {
      const failedTime = stopwatch.stop();
      const nextArrows = arrows.map((arrow) => {
        return { id: arrow.id, class: arrow.class, active: arrow.active, completed: arrow.completed, failed: true };
      });
      setArrows(nextArrows);
      setGame('failed');
      setGameText(randomGameText('failed', gameText));

      if(!await flashArrows(runId, failedTime, 500, true)) return;
      setGame(null);
      resetArrows();
      setTimeToBeat(config.timeToBeat);
      setCombo(0);
      setScore(0);
      setLastScore(null);
    }
  }

  function resetArrows() {
    setArrows(stratgem.arrows);
    stopwatch.reset();
  }

  // Game mode changed: new stratagem, and the streak and the clock start over.
  // The best scores stay.
  useEffect(() => {
    runIdRef.current += 1;
    stopwatch.stop();
    stopwatch.reset();
    setGame(null);
    setDropdownOpen(false);
    setTimeToBeat(config.timeToBeat);
    setCombo(0);
    setScore(0);
    setLastScore(null);
    setGameText('');
    randomMode ? setStratgem(randomStratagem()) : setStratgem(availableStratagems[0]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [props.mode]);

  useEffect(() => {
    if(combo > bestCombo) setBestCombo(combo);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [combo]);

  useEffect(() => {
    setArrows(stratgem.arrows);
  }, [stratgem]);

  // Arrow keys and WASD. While the dropdown is open the keys are left to the browser (scrolling).
  useArrowKeys((arrow) => {
    if (dropdownOpen) return false;
    if (!game) checkArrow(arrow);
    return true;
  });

  // Random mode: out of time counts as a failed stratagem
  useEffect(() => {
    if (randomMode && timeToBeat - time < 0) checkArrow('nonExistentButton');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [time]);

  return (
    <div>
      <div className="stratagemSelector">
        <button
          className='stratagemButton'
          onClick={handleDropdownOpen}
          aria-haspopup="true"
          aria-expanded={dropdownOpen && !randomMode}
        >
          <img src={stratgem.logo} alt="" />
          { stratgem.label }
        </button>
        <div className={ dropdownOpen && !randomMode ? 'stratagemDropown open' : 'stratagemDropown closed' }>
          {dropdownOpen && !randomMode ? (
            stratagemTypes.map(type => (
              <div className='stratagemGroup' key={type.value}>
                <span>{type.label}</span>
                {groupedStratagems[type.value].map(s => (
                  <div key={s.value}>
                    <button className='stratagemOption' onClick={ () => { selectStratagem(s.value)} }><img src={s.logo} alt="" />{s.label}</button>
                  </div>
                ))}
              </div>
            ))
          ) : null}
        </div>
      </div>
      <div className="stratgemGame">
        {arrows.map((arrow) => {
          return <img key={arrow.id} src={pickArrow(arrow)} className={`arrow ${arrow.class}`} alt="" />
        })}
      </div>

      <div className="freedomSpeach">
        <p>{gameText}</p>
      </div>

      <div className="scores">
        <p>Score: { score }</p>
        <p>Best Score: { bestScore }</p>
      </div>

      <div className="lastScore">
        {lastScore ? (
          <p>
            +{ lastScore.total } ({ lastScore.base }{ lastScore.bonus > 0 ? ` + ${lastScore.bonus} speed` : '' })
          </p>
        ) : null}
      </div>

      {randomMode ? (
        <div>
          <div className="scores">
            <p>Combo: { combo }</p>
            <p>Best Combo: { bestCombo }</p>
          </div>

          <div className="progrss-bar-parent">
            <div className="progress-bar" style={{width: `${Math.max(0, parseInt(100 - (time * 100) / timeToBeat))}%`}}></div>
          </div>
        </div>
      ) : (
        <div>
          <div className="scores">
            <p>Time: {seconds(time).toString().padStart(2, "0")}:{milliseconds(time).toString().padStart(2, "0")}</p>
            <p>Best Time: {seconds(bestTime).toString().padStart(2, "0")}:{milliseconds(bestTime).toString().padStart(2, "0")}</p>
          </div>
        </div>
      )}

      {!time ? (
        <div className="tips">
          <p>Press arrow to start game</p>
          <p>click {parseGameMode(props.mode)} button to change game mode</p>
        </div>
      ) : null }
    </div>
  );
}

export default StratagemsGame;
