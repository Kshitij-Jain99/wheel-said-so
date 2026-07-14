import confetti from 'canvas-confetti';

export function triggerCelebration() {
  return confetti({
    particleCount: 100,
    spread: 70,
    origin: { y: 0.6 },
  });
}

function randomInRange(min: number, max: number) {
  return Math.random() * (max - min) + min;
}

export function triggerFireworksCelebration() {
  const duration = 2.5 * 1000;
  const animationEnd = Date.now() + duration;
  const defaults = { startVelocity: 35, spread: 360, ticks: 60, zIndex: 100 };

  const interval: ReturnType<typeof setInterval> = setInterval(function () {
    const timeLeft = animationEnd - Date.now();
    if (timeLeft <= 0) {
      return clearInterval(interval);
    }
    const particleCount = 50 * (timeLeft / duration);
    confetti({ ...defaults, particleCount, origin: { x: randomInRange(0.1, 0.3), y: Math.random() - 0.2 } });
    confetti({ ...defaults, particleCount, origin: { x: randomInRange(0.7, 0.9), y: Math.random() - 0.2 } });
  }, 250);
}

export function celebratePlaceholder() {
  return confetti({
    particleCount: 0,
    spread: 0,
  });
}
