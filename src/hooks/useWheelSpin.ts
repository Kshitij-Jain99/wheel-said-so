import { useCallback, useState } from 'react';
import type { WheelOption } from '../data/wheelSegments';
import { type GameplayMode, getEvilWinnerIndex, getRiggedAngles, getRiggedWinnerIndex } from '../utils/modes';
import { triggerHaptic } from '../utils/haptics';

type SpinState = {
  winner: WheelOption | null;
  isSpinning: boolean;
  startRotation: number;
  rotation: number;
  duration: number;
};

const minimumTurns = 5;
const maximumTurns = 9;
const minimumDuration = 4;
const maximumDuration = 7;

function getRandomInteger(minimum: number, maximum: number) {
  return Math.floor(Math.random() * (maximum - minimum + 1)) + minimum;
}

function getRandomDuration() {
  return minimumDuration + Math.random() * (maximumDuration - minimumDuration);
}

function normalizeRotation(rotation: number) {
  return ((rotation % 360) + 360) % 360;
}

export function useWheelSpin() {
  const [state, setState] = useState<SpinState>({
    winner: null,
    isSpinning: false,
    startRotation: 0,
    rotation: 0,
    duration: minimumDuration,
  });

  const spin = useCallback(
    (options: WheelOption[], mode: GameplayMode = 'Normal') => {
      if (state.isSpinning || options.length === 0) {
        return;
      }

      if (options.length === 1) {
        triggerHaptic('success');
        setState((prev) => ({
          ...prev,
          winner: options[0],
          isSpinning: false,
        }));
        return;
      }

      let winnerIndex: number;
      let winningSliceMidpoint: number;
      const segmentAngle = 360 / options.length;

      if (mode === 'Rigged') {
        winnerIndex = getRiggedWinnerIndex(options);
        const angles = getRiggedAngles(options);
        winningSliceMidpoint = angles[winnerIndex]?.midAngle ?? 0;
      } else if (mode === "I'm Feeling Evil") {
        winnerIndex = getEvilWinnerIndex(options);
        winningSliceMidpoint = winnerIndex * segmentAngle + segmentAngle / 2;
      } else {
        // Normal or Emoji Mode
        winnerIndex = Math.floor(Math.random() * options.length);
        winningSliceMidpoint = winnerIndex * segmentAngle + segmentAngle / 2;
      }

      const targetRotation = normalizeRotation(360 - winningSliceMidpoint);
      const currentRotation = normalizeRotation(state.rotation);
      const alignmentRotation = normalizeRotation(targetRotation - currentRotation);
      const fullTurns = getRandomInteger(minimumTurns, maximumTurns);
      const nextRotation = state.rotation + fullTurns * 360 + alignmentRotation;

      triggerHaptic('spin');
      setState({
        winner: options[winnerIndex],
        isSpinning: true,
        startRotation: state.rotation,
        rotation: nextRotation,
        duration: getRandomDuration(),
      });
    },
    [state.isSpinning, state.rotation],
  );

  const completeSpin = useCallback(() => {
    triggerHaptic('success');
    setState((currentState) => ({
      ...currentState,
      isSpinning: false,
    }));
  }, []);

  const setInstantWinner = useCallback((winnerOption: WheelOption) => {
    setState((currentState) => ({
      ...currentState,
      winner: winnerOption,
      isSpinning: false,
    }));
  }, []);

  return {
    winner: state.winner,
    isSpinning: state.isSpinning,
    startRotation: state.startRotation,
    rotation: state.rotation,
    duration: state.duration,
    spin,
    completeSpin,
    setInstantWinner,
  };
}
