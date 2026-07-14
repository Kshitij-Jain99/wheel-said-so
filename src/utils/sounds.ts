import { Howl } from 'howler';

function writeString(view: DataView, offset: number, string: string) {
  for (let i = 0; i < string.length; i++) {
    view.setUint8(offset + i, string.charCodeAt(i));
  }
}

function createWavDataUri(samples: Float32Array, sampleRate = 44100): string {
  const numSamples = samples.length;
  const buffer = new ArrayBuffer(44 + numSamples * 2);
  const view = new DataView(buffer);

  // RIFF chunk descriptor
  writeString(view, 0, 'RIFF');
  view.setUint32(4, 36 + numSamples * 2, true);
  writeString(view, 8, 'WAVE');

  // fmt sub-chunk
  writeString(view, 12, 'fmt ');
  view.setUint32(16, 16, true); // Subchunk1Size
  view.setUint16(20, 1, true); // AudioFormat (1 for PCM)
  view.setUint16(22, 1, true); // NumChannels (1 mono)
  view.setUint32(24, sampleRate, true); // SampleRate
  view.setUint32(28, sampleRate * 2, true); // ByteRate
  view.setUint16(32, 2, true); // BlockAlign
  view.setUint16(34, 16, true); // BitsPerSample

  // data sub-chunk
  writeString(view, 36, 'data');
  view.setUint32(40, numSamples * 2, true);

  let offset = 44;
  for (let i = 0; i < numSamples; i++) {
    const sample = Math.max(-1, Math.min(1, samples[i]));
    const intSample = sample < 0 ? sample * 32768 : sample * 32767;
    view.setInt16(offset, intSample, true);
    offset += 2;
  }

  const bytes = new Uint8Array(buffer);
  let binaryString = '';
  const chunkSize = 8192;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    const chunk = bytes.subarray(i, i + chunkSize);
    binaryString += String.fromCharCode(...Array.from(chunk));
  }

  return `data:audio/wav;base64,${btoa(binaryString)}`;
}

function generateTickWavDataUri(): string {
  const sampleRate = 44100;
  const duration = 0.035;
  const numSamples = Math.floor(sampleRate * duration);
  const samples = new Float32Array(numSamples);

  for (let i = 0; i < numSamples; i++) {
    const t = i / sampleRate;
    const envelope = Math.exp(-120 * t);
    const phase = 2 * Math.PI * (350 * t - (900 / 300) * Math.exp(-300 * t));
    const tonal = Math.sin(phase) * 0.7;
    const transient = Math.sin(2 * Math.PI * 2400 * t) * Math.exp(-450 * t) * 0.4;
    samples[i] = (tonal + transient) * envelope;
  }

  return createWavDataUri(samples, sampleRate);
}

function generateWinnerWavDataUri(): string {
  const sampleRate = 44100;
  const duration = 0.85;
  const numSamples = Math.floor(sampleRate * duration);
  const samples = new Float32Array(numSamples);

  const notes = [
    { freq: 523.25, start: 0.0 },   // C5
    { freq: 659.25, start: 0.08 },  // E5
    { freq: 783.99, start: 0.16 },  // G5
    { freq: 1046.50, start: 0.24 }, // C6
    { freq: 1318.51, start: 0.32 }, // E6 sparkle
  ];

  for (let i = 0; i < numSamples; i++) {
    const t = i / sampleRate;
    let sampleVal = 0;

    for (const note of notes) {
      if (t >= note.start) {
        const tau = t - note.start;
        const attack = Math.min(tau / 0.012, 1);
        const decay = Math.exp(-3.8 * tau);
        const envelope = attack * decay;

        const tone =
          Math.sin(2 * Math.PI * note.freq * tau) * 0.65 +
          Math.sin(2 * Math.PI * note.freq * 2 * tau) * 0.25 +
          Math.sin(2 * Math.PI * note.freq * 3 * tau) * 0.1;

        sampleVal += tone * envelope * 0.35;
      }
    }

    samples[i] = sampleVal;
  }

  return createWavDataUri(samples, sampleRate);
}

let tickHowlInstance: Howl | null = null;
let winnerHowlInstance: Howl | null = null;

function getTickHowl(): Howl {
  if (!tickHowlInstance) {
    tickHowlInstance = new Howl({
      src: [generateTickWavDataUri()],
      format: ['wav'],
      volume: 0.8,
    });
  }
  return tickHowlInstance;
}

function getWinnerHowl(): Howl {
  if (!winnerHowlInstance) {
    winnerHowlInstance = new Howl({
      src: [generateWinnerWavDataUri()],
      format: ['wav'],
      volume: 0.9,
    });
  }
  return winnerHowlInstance;
}

export function playTick({
  velocity = 500,
  soundEnabled = true,
}: {
  velocity?: number;
  soundEnabled?: boolean;
} = {}) {
  if (!soundEnabled) {
    return;
  }

  const vel = Math.max(0, velocity);
  const normalizedSpeed = Math.min(vel / 1600, 1);
  const rate = 0.80 + normalizedSpeed * 0.55;
  const vol = 0.35 + normalizedSpeed * 0.65;

  const howl = getTickHowl();
  const soundId = howl.play();
  howl.rate(rate, soundId);
  howl.volume(vol, soundId);
}

function generateTouchGrassWavDataUri(): string {
  const sampleRate = 44100;
  const duration = 1.2;
  const numSamples = Math.floor(sampleRate * duration);
  const samples = new Float32Array(numSamples);

  const notes = [
    { freq: 440.0, start: 0.0 },    // A4
    { freq: 554.37, start: 0.12 },  // C#5
    { freq: 659.25, start: 0.24 },  // E5
    { freq: 880.0, start: 0.36 },   // A5
    { freq: 1108.73, start: 0.48 }, // C#6
    { freq: 1318.51, start: 0.60 }, // E6 sparkle
  ];

  for (let i = 0; i < numSamples; i++) {
    const t = i / sampleRate;
    let sampleVal = 0;

    for (const note of notes) {
      if (t >= note.start) {
        const tau = t - note.start;
        const attack = Math.min(tau / 0.015, 1);
        const decay = Math.exp(-3.2 * tau);
        const envelope = attack * decay;

        const tone =
          Math.sin(2 * Math.PI * note.freq * tau) * 0.7 +
          Math.sin(2 * Math.PI * note.freq * 1.5 * tau) * 0.2 +
          Math.sin(2 * Math.PI * note.freq * 2.5 * tau) * 0.1;

        sampleVal += tone * envelope * 0.35;
      }
    }

    samples[i] = sampleVal;
  }

  return createWavDataUri(samples, sampleRate);
}

let touchGrassHowlInstance: Howl | null = null;

function getTouchGrassHowl(): Howl {
  if (!touchGrassHowlInstance) {
    touchGrassHowlInstance = new Howl({
      src: [generateTouchGrassWavDataUri()],
      format: ['wav'],
      volume: 0.95,
    });
  }
  return touchGrassHowlInstance;
}

export function playWinner(soundEnabled = true) {
  if (!soundEnabled) {
    return;
  }

  const howl = getWinnerHowl();
  howl.play();
}

export function playTouchGrassSound(soundEnabled = true) {
  if (!soundEnabled) {
    return;
  }

  const howl = getTouchGrassHowl();
  howl.play();
}

export function createSilentHowl() {
  return new Howl({
    src: [],
    volume: 0,
  });
}
