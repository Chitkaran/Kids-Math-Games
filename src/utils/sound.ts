import type { GalleryGameId } from '../components/GameCatalog';

let audioCtx: AudioContext | null = null;
let musicMasterGain: GainNode | null = null;
let noiseBuffer: AudioBuffer | null = null;

export type MusicTrackId = GalleryGameId;

type LeadTimbre = 'marimba' | 'synth' | 'banjo' | 'steelpan' | 'celesta' | 'bell';
type RhythmStyle = 'march' | 'turbo' | 'calypso' | 'waltz' | 'twinkle';

interface TrackConfig {
  bpm: number;
  timbre: LeadTimbre;
  rhythm: RhythmStyle;
  melody: number[];
  bass: number[];
}

interface MusicState {
  isPlaying: boolean;
  trackId: MusicTrackId;
  timerId: number | null;
  nextNoteTime: number;
  stepIndex: number;
  tempoMultiplier: number;
}

const musicState: MusicState = {
  isPlaying: false,
  trackId: 'tug_of_war',
  timerId: null,
  nextNoteTime: 0,
  stepIndex: 0,
  tempoMultiplier: 1,
};

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const AudioContextClass =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (AudioContextClass) {
      audioCtx = new AudioContextClass();
    }
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function getMusicGain(ctx: AudioContext): GainNode {
  if (!musicMasterGain) {
    musicMasterGain = ctx.createGain();
    musicMasterGain.gain.setValueAtTime(0.24, ctx.currentTime);
    musicMasterGain.connect(ctx.destination);
  }
  return musicMasterGain;
}

function getNoiseBuffer(ctx: AudioContext): AudioBuffer {
  if (noiseBuffer) return noiseBuffer;
  const bufferSize = Math.floor(ctx.sampleRate * 0.12);
  const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i++) {
    data[i] = Math.random() * 2 - 1;
  }
  noiseBuffer = buffer;
  return buffer;
}

// Note frequencies in Hz (0 = rest)
const N = {
  R: 0,
  G2: 98.0,
  A2: 110.0,
  Bb2: 116.54,
  B2: 123.47,
  C3: 130.81,
  Cs3: 138.59,
  D3: 146.83,
  Eb3: 155.56,
  E3: 164.81,
  F3: 174.61,
  Fs3: 185.0,
  G3: 196.0,
  Ab3: 207.65,
  A3: 220.0,
  Bb3: 233.08,
  B3: 246.94,
  C4: 261.63,
  Cs4: 277.18,
  D4: 293.66,
  Eb4: 311.13,
  E4: 329.63,
  F4: 349.23,
  Fs4: 369.99,
  G4: 392.0,
  Ab4: 415.3,
  A4: 440.0,
  Bb4: 466.16,
  B4: 493.88,
  C5: 523.25,
  Cs5: 554.37,
  D5: 587.33,
  Eb5: 622.25,
  E5: 659.25,
  F5: 698.46,
  Fs5: 739.99,
  G5: 783.99,
  Gs5: 830.61,
  Ab5: 830.61,
  A5: 880.0,
  Bb5: 932.33,
  B5: 987.77,
  C6: 1046.5,
};

const GAME_TRACKS: Record<GalleryGameId, TrackConfig> = {
  // 1. Tug of War: Energetic C Major playground anthem
  tug_of_war: {
    bpm: 126,
    timbre: 'marimba',
    rhythm: 'march',
    melody: [
      N.E5, N.G5, N.E5, N.C5, N.D5, N.E5, N.G5, N.R,
      N.D5, N.G5, N.B4, N.D5, N.F5, N.E5, N.D5, N.R,
      N.C5, N.E5, N.A5, N.G5, N.F5, N.E5, N.D5, N.C5,
      N.D5, N.E5, N.G5, N.E5, N.C5, N.R, N.G4, N.R,
    ],
    bass: [
      N.C3, N.R, N.G3, N.R, N.C3, N.R, N.G3, N.E3,
      N.G3, N.R, N.D3, N.R, N.G3, N.R, N.B3, N.R,
      N.A3, N.R, N.E3, N.R, N.F3, N.R, N.C3, N.R,
      N.G3, N.R, N.D3, N.R, N.C3, N.G3, N.C3, N.R,
    ],
  },

  // 2. Rocket Race: Cosmic A Minor synth-wave arpeggio
  rocket_race: {
    bpm: 132,
    timbre: 'synth',
    rhythm: 'turbo',
    melody: [
      N.A4, N.C5, N.E5, N.A5, N.G5, N.E5, N.C5, N.E5,
      N.G4, N.B4, N.D5, N.G5, N.Fs5, N.D5, N.B4, N.D5,
      N.F4, N.A4, N.C5, N.F5, N.E5, N.C5, N.A4, N.C5,
      N.E4, N.G4, N.B4, N.E5, N.D5, N.B4, N.G4, N.B4,
    ],
    bass: [
      N.A2, N.A3, N.A2, N.A3, N.A2, N.A3, N.A2, N.E3,
      N.G2, N.G3, N.G2, N.G3, N.G2, N.G3, N.G2, N.D3,
      N.F3, N.F3, N.C3, N.F3, N.F3, N.C3, N.F3, N.C3,
      N.E3, N.E3, N.B2, N.E3, N.E3, N.B2, N.E3, N.G3,
    ],
  },

  // 3. Sack Race: Bouncy G Major meadow folk-skip
  sack_race: {
    bpm: 120,
    timbre: 'banjo',
    rhythm: 'march',
    melody: [
      N.G4, N.B4, N.D5, N.G5, N.E5, N.D5, N.B4, N.R,
      N.C5, N.E5, N.G5, N.E5, N.D5, N.B4, N.G4, N.R,
      N.A4, N.C5, N.E5, N.D5, N.C5, N.B4, N.A4, N.Fs4,
      N.G4, N.B4, N.D5, N.B4, N.G4, N.R, N.D5, N.R,
    ],
    bass: [
      N.G3, N.R, N.D3, N.R, N.G3, N.R, N.D3, N.R,
      N.C3, N.R, N.G3, N.R, N.G3, N.R, N.D3, N.R,
      N.D3, N.R, N.A3, N.R, N.D3, N.R, N.A3, N.R,
      N.G3, N.R, N.D3, N.R, N.G3, N.D3, N.G3, N.R,
    ],
  },

  // 4. Lily Pad Hop: Tropical F Major steel-drum pond groove
  frog_hop: {
    bpm: 114,
    timbre: 'steelpan',
    rhythm: 'calypso',
    melody: [
      N.F5, N.R, N.C5, N.D5, N.F5, N.R, N.A5, N.G5,
      N.Bb4, N.D5, N.F5, N.R, N.G5, N.F5, N.D5, N.R,
      N.C5, N.E5, N.G5, N.R, N.F5, N.E5, N.D5, N.C5,
      N.A4, N.C5, N.F5, N.C5, N.F5, N.R, N.C5, N.R,
    ],
    bass: [
      N.F3, N.R, N.R, N.C3, N.F3, N.R, N.C3, N.R,
      N.Bb2, N.R, N.R, N.F3, N.Bb2, N.R, N.F3, N.R,
      N.C3, N.R, N.R, N.G3, N.C3, N.R, N.G3, N.R,
      N.F3, N.R, N.C3, N.R, N.F3, N.R, N.C3, N.R,
    ],
  },

  // 5. Missing Number: Sneaky playful D Minor detective pizzicato
  missing_number: {
    bpm: 106,
    timbre: 'bell',
    rhythm: 'twinkle',
    melody: [
      N.D5, N.R, N.F5, N.R, N.E5, N.D5, N.A4, N.R,
      N.Bb4, N.R, N.D5, N.R, N.C5, N.Bb4, N.A4, N.R,
      N.G4, N.A4, N.Bb4, N.C5, N.D5, N.E5, N.F5, N.R,
      N.E5, N.R, N.Cs5, N.R, N.D5, N.R, N.A4, N.R,
    ],
    bass: [
      N.D3, N.R, N.A3, N.R, N.D3, N.R, N.A3, N.R,
      N.Bb2, N.R, N.F3, N.R, N.A2, N.R, N.E3, N.R,
      N.G3, N.R, N.D3, N.R, N.Bb2, N.R, N.F3, N.R,
      N.A2, N.R, N.E3, N.R, N.D3, N.R, N.A3, N.R,
    ],
  },

  // 6. True or False: Snappy E Minor / G Major quiz-show funk
  true_false: {
    bpm: 118,
    timbre: 'bell',
    rhythm: 'march',
    melody: [
      N.E5, N.R, N.G5, N.E5, N.B4, N.D5, N.E5, N.R,
      N.Fs5, N.R, N.D5, N.B4, N.A4, N.B4, N.D5, N.R,
      N.E5, N.Fs5, N.G5, N.R, N.A5, N.G5, N.Fs5, N.E5,
      N.D5, N.B4, N.G4, N.B4, N.E5, N.R, N.B4, N.R,
    ],
    bass: [
      N.E3, N.R, N.B3, N.R, N.E3, N.R, N.B2, N.D3,
      N.D3, N.R, N.A3, N.R, N.G3, N.R, N.D3, N.R,
      N.C3, N.R, N.G3, N.R, N.A2, N.R, N.E3, N.R,
      N.B2, N.R, N.Fs3, N.R, N.E3, N.B2, N.E3, N.R,
    ],
  },

  // 7. Math Sprint: High-speed D Major turbo rush
  math_sprint: {
    bpm: 140,
    timbre: 'synth',
    rhythm: 'turbo',
    melody: [
      N.D5, N.Fs5, N.A5, N.Fs5, N.D5, N.Fs5, N.A5, N.R,
      N.E5, N.G5, N.B5, N.G5, N.E5, N.G5, N.B5, N.R,
      N.Fs5, N.A5, N.D5, N.Fs5, N.G5, N.B5, N.A5, N.G5,
      N.Fs5, N.E5, N.D5, N.Cs5, N.D5, N.A4, N.D5, N.R,
    ],
    bass: [
      N.D3, N.D3, N.A3, N.D3, N.D3, N.D3, N.A3, N.D3,
      N.G3, N.G3, N.D3, N.G3, N.G3, N.G3, N.D3, N.G3,
      N.A3, N.A3, N.E3, N.A3, N.G3, N.G3, N.D3, N.G3,
      N.A3, N.E3, N.A3, N.E3, N.D3, N.A3, N.D3, N.R,
    ],
  },

  // 8. Greater or Less: Bb Major balanced 3/4 waltz chime (24-step 4 bars of 6 eighth notes)
  compare_numbers: {
    bpm: 116,
    timbre: 'celesta',
    rhythm: 'waltz',
    melody: [
      N.Bb4, N.D5, N.F5, N.D5, N.F5, N.Bb5,
      N.A5, N.F5, N.C5, N.F5, N.A5, N.R,
      N.G5, N.Eb5, N.Bb4, N.Eb5, N.G5, N.R,
      N.F5, N.D5, N.C5, N.Bb4, N.R, N.R,
    ],
    bass: [
      N.Bb2, N.F3, N.F3, N.Bb2, N.F3, N.F3,
      N.F3, N.C3, N.C3, N.F3, N.C3, N.C3,
      N.Eb3, N.Bb3, N.Bb3, N.Eb3, N.Bb3, N.Bb3,
      N.F3, N.C3, N.C3, N.Bb2, N.R, N.R,
    ],
  },

  // 9. Number Order: Bright C Lydian ascending xylophone climb
  number_order: {
    bpm: 112,
    timbre: 'marimba',
    rhythm: 'calypso',
    melody: [
      N.C5, N.D5, N.E5, N.Fs5, N.G5, N.R, N.E5, N.R,
      N.D5, N.E5, N.Fs5, N.G5, N.A5, N.R, N.Fs5, N.R,
      N.E5, N.Fs5, N.G5, N.A5, N.B5, N.A5, N.G5, N.Fs5,
      N.G5, N.E5, N.D5, N.C5, N.G4, N.R, N.C5, N.R,
    ],
    bass: [
      N.C3, N.R, N.R, N.G3, N.C3, N.R, N.G3, N.R,
      N.D3, N.R, N.R, N.A3, N.D3, N.R, N.A3, N.R,
      N.E3, N.R, N.B3, N.R, N.D3, N.R, N.A3, N.R,
      N.G3, N.R, N.D3, N.R, N.C3, N.R, N.G3, N.R,
    ],
  },

  // 10. Count Stars: Dreamy Eb Major starry music-box pop
  count_stars: {
    bpm: 98,
    timbre: 'celesta',
    rhythm: 'twinkle',
    melody: [
      N.Eb5, N.G5, N.Bb5, N.R, N.Ab5, N.G5, N.F5, N.R,
      N.C5, N.Eb5, N.Ab5, N.R, N.G5, N.F5, N.Eb5, N.R,
      N.Bb4, N.D5, N.F5, N.Ab5, N.G5, N.F5, N.Eb5, N.D5,
      N.Eb5, N.G5, N.Bb5, N.G5, N.Eb5, N.R, N.Bb4, N.R,
    ],
    bass: [
      N.Eb3, N.R, N.Bb3, N.R, N.Eb3, N.R, N.Bb3, N.R,
      N.Ab3, N.R, N.Eb3, N.R, N.Ab3, N.R, N.Eb3, N.R,
      N.Bb2, N.R, N.F3, N.R, N.Bb2, N.R, N.F3, N.R,
      N.Eb3, N.R, N.Bb3, N.R, N.Eb3, N.R, N.Bb2, N.R,
    ],
  },

  // 11. Make Ten: Sunny A Major upbeat workshop pop
  make_ten: {
    bpm: 116,
    timbre: 'steelpan',
    rhythm: 'march',
    melody: [
      N.A4, N.Cs5, N.E5, N.A5, N.Fs5, N.E5, N.Cs5, N.R,
      N.D5, N.Fs5, N.A5, N.Fs5, N.E5, N.Cs5, N.B4, N.R,
      N.Cs5, N.E5, N.A5, N.Gs5, N.Fs5, N.E5, N.D5, N.Cs5,
      N.B4, N.Cs5, N.E5, N.Gs5, N.A5, N.R, N.E5, N.R,
    ],
    bass: [
      N.A2, N.R, N.E3, N.R, N.A2, N.R, N.E3, N.R,
      N.D3, N.R, N.A3, N.R, N.A2, N.R, N.E3, N.R,
      N.Fs3, N.R, N.Cs3, N.R, N.D3, N.R, N.A3, N.R,
      N.E3, N.R, N.B2, N.R, N.A2, N.E3, N.A2, N.R,
    ],
  },

  // 12. Balloon Race: Floating G Major sky waltz (24 steps)
  balloon_race: {
    bpm: 122,
    timbre: 'celesta',
    rhythm: 'waltz',
    melody: [
      N.G4, N.B4, N.D5, N.G5, N.Fs5, N.D5,
      N.E5, N.C5, N.G4, N.C5, N.E5, N.G5,
      N.Fs5, N.D5, N.A4, N.D5, N.Fs5, N.A5,
      N.G5, N.D5, N.B4, N.G4, N.R, N.R,
    ],
    bass: [
      N.G3, N.D3, N.D3, N.G3, N.D3, N.D3,
      N.C3, N.G3, N.G3, N.C3, N.G3, N.G3,
      N.D3, N.A3, N.A3, N.D3, N.A3, N.A3,
      N.G3, N.D3, N.D3, N.G3, N.R, N.R,
    ],
  },

  // 13. Pirate Ship Race: Swashbuckling E Minor sea shanty
  boat_race: {
    bpm: 128,
    timbre: 'banjo',
    rhythm: 'calypso',
    melody: [
      N.E4, N.G4, N.B4, N.E5, N.D5, N.B4, N.G4, N.R,
      N.C5, N.D5, N.E5, N.G5, N.Fs5, N.D5, N.B4, N.R,
      N.A4, N.B4, N.C5, N.E5, N.D5, N.C5, N.B4, N.A4,
      N.G4, N.Fs4, N.E4, N.B4, N.E5, N.R, N.B4, N.R,
    ],
    bass: [
      N.E3, N.R, N.B2, N.R, N.E3, N.R, N.B2, N.R,
      N.C3, N.R, N.G3, N.R, N.D3, N.R, N.A3, N.R,
      N.A2, N.R, N.E3, N.R, N.B2, N.R, N.Fs3, N.R,
      N.E3, N.R, N.B2, N.R, N.E3, N.B2, N.E3, N.R,
    ],
  },

  // 14. Dino Dash: Jungle D Mixolydian marimba stomp
  dino_dash: {
    bpm: 124,
    timbre: 'marimba',
    rhythm: 'turbo',
    melody: [
      N.D5, N.R, N.D5, N.A4, N.C5, N.D5, N.F5, N.R,
      N.G5, N.F5, N.D5, N.C5, N.D5, N.A4, N.G4, N.R,
      N.C5, N.D5, N.E5, N.G5, N.F5, N.E5, N.D5, N.C5,
      N.A4, N.C5, N.D5, N.F5, N.D5, N.R, N.A4, N.R,
    ],
    bass: [
      N.D3, N.D3, N.A3, N.D3, N.C3, N.C3, N.G3, N.C3,
      N.G3, N.G3, N.D3, N.G3, N.D3, N.D3, N.A3, N.D3,
      N.C3, N.C3, N.G3, N.C3, N.F3, N.F3, N.C3, N.F3,
      N.A3, N.E3, N.D3, N.A3, N.D3, N.R, N.A3, N.R,
    ],
  },

  // 15. Turbo Car Rally: High-octane E Major racing synth
  car_rally: {
    bpm: 138,
    timbre: 'synth',
    rhythm: 'turbo',
    melody: [
      N.E5, N.Gs5, N.B5, N.E5, N.Cs5, N.E5, N.Gs5, N.R,
      N.A4, N.Cs5, N.E5, N.A5, N.Gs5, N.E5, N.Cs5, N.R,
      N.B4, N.Eb5, N.Fs5, N.B5, N.A5, N.Gs5, N.Fs5, N.E5,
      N.Gs5, N.Fs5, N.E5, N.B4, N.E5, N.R, N.B4, N.R,
    ],
    bass: [
      N.E3, N.E3, N.B2, N.E3, N.E3, N.E3, N.B2, N.E3,
      N.A2, N.A2, N.E3, N.A2, N.A2, N.A2, N.E3, N.A2,
      N.B2, N.B2, N.Fs3, N.B2, N.B2, N.B2, N.Fs3, N.B2,
      N.E3, N.B2, N.E3, N.B2, N.E3, N.R, N.B2, N.R,
    ],
  },

  // 16. Skip Counting: Hopping C Pentatonic chiptune-bell
  skip_count: {
    bpm: 115,
    timbre: 'bell',
    rhythm: 'calypso',
    melody: [
      N.C5, N.D5, N.E5, N.G5, N.A5, N.G5, N.E5, N.R,
      N.D5, N.E5, N.G5, N.A5, N.C6, N.A5, N.G5, N.R,
      N.A5, N.G5, N.E5, N.D5, N.C5, N.D5, N.E5, N.G5,
      N.E5, N.D5, N.C5, N.G4, N.C5, N.R, N.G4, N.R,
    ],
    bass: [
      N.C3, N.R, N.R, N.G3, N.C3, N.R, N.G3, N.R,
      N.D3, N.R, N.R, N.A3, N.G3, N.R, N.D3, N.R,
      N.F3, N.R, N.C3, N.R, N.G3, N.R, N.D3, N.R,
      N.C3, N.R, N.G3, N.R, N.C3, N.R, N.G3, N.R,
    ],
  },

  // 17. Even or Odd: Bouncy Ab Major synth-pop groove
  even_odd: {
    bpm: 120,
    timbre: 'marimba',
    rhythm: 'march',
    melody: [
      N.Ab4, N.C5, N.Eb5, N.R, N.Ab5, N.G5, N.Eb5, N.R,
      N.F5, N.Eb5, N.C5, N.Ab4, N.Bb4, N.C5, N.Eb5, N.R,
      N.C5, N.Eb5, N.Ab5, N.R, N.G5, N.F5, N.Eb5, N.C5,
      N.Bb4, N.C5, N.Eb5, N.G5, N.Ab5, N.R, N.Eb5, N.R,
    ],
    bass: [
      N.Ab3, N.R, N.Eb3, N.R, N.Ab3, N.R, N.Eb3, N.R,
      N.F3, N.R, N.C3, N.R, N.Eb3, N.R, N.Bb2, N.R,
      N.Ab3, N.R, N.Eb3, N.R, N.Eb3, N.R, N.Bb2, N.R,
      N.Eb3, N.R, N.Bb2, N.R, N.Ab3, N.Eb3, N.Ab3, N.R,
    ],
  },

  // 18. Shape Sides: Geometric G Lydian steelpan puzzle
  shape_sides: {
    bpm: 110,
    timbre: 'steelpan',
    rhythm: 'twinkle',
    melody: [
      N.G4, N.B4, N.D5, N.Fs5, N.G5, N.R, N.E5, N.R,
      N.Cs5, N.E5, N.G5, N.Fs5, N.D5, N.B4, N.A4, N.R,
      N.B4, N.D5, N.Fs5, N.A5, N.G5, N.Fs5, N.E5, N.D5,
      N.Cs5, N.D5, N.E5, N.Fs5, N.G5, N.R, N.D5, N.R,
    ],
    bass: [
      N.G3, N.R, N.D3, N.R, N.G3, N.R, N.D3, N.R,
      N.A3, N.R, N.E3, N.R, N.D3, N.R, N.A3, N.R,
      N.B2, N.R, N.Fs3, N.R, N.E3, N.R, N.B2, N.R,
      N.A2, N.R, N.D3, N.R, N.G3, N.R, N.D3, N.R,
    ],
  },

  // 19. Double Machine: Mechanical F# Minor / A Major quirky workshop
  double_it: {
    bpm: 124,
    timbre: 'banjo',
    rhythm: 'march',
    melody: [
      N.A4, N.A4, N.E5, N.R, N.Cs5, N.Cs5, N.A5, N.R,
      N.Fs5, N.E5, N.D5, N.Cs5, N.B4, N.Cs5, N.E5, N.R,
      N.D5, N.D5, N.Fs5, N.R, N.E5, N.E5, N.Gs5, N.R,
      N.A5, N.Gs5, N.Fs5, N.E5, N.A4, N.R, N.E5, N.R,
    ],
    bass: [
      N.A2, N.R, N.E3, N.R, N.A2, N.R, N.E3, N.R,
      N.D3, N.R, N.A3, N.R, N.E3, N.R, N.B2, N.R,
      N.D3, N.R, N.A3, N.R, N.E3, N.R, N.B2, N.R,
      N.A2, N.R, N.E3, N.R, N.A2, N.E3, N.A2, N.R,
    ],
  },

  // 20. Tell the Time: Crisp C Major ticking grandfather-bell groove
  clock_time: {
    bpm: 104,
    timbre: 'bell',
    rhythm: 'twinkle',
    melody: [
      N.G5, N.R, N.E5, N.R, N.C5, N.R, N.G4, N.R,
      N.A4, N.C5, N.F5, N.R, N.E5, N.D5, N.C5, N.R,
      N.D5, N.F5, N.A5, N.R, N.G5, N.E5, N.C5, N.R,
      N.F5, N.D5, N.B4, N.G4, N.C5, N.R, N.G5, N.R,
    ],
    bass: [
      N.C3, N.R, N.G3, N.R, N.C3, N.R, N.G3, N.R,
      N.F3, N.R, N.C3, N.R, N.C3, N.R, N.G3, N.R,
      N.D3, N.R, N.A3, N.R, N.C3, N.R, N.G3, N.R,
      N.G3, N.R, N.D3, N.R, N.C3, N.R, N.G3, N.R,
    ],
  },

  // 21. Pattern Match: Playful F Major toy-train marimba melody
  pattern_match: {
    bpm: 120,
    timbre: 'marimba',
    rhythm: 'march',
    melody: [
      N.F4, N.A4, N.C5, N.F5, N.D5, N.C5, N.A4, N.R,
      N.Bb4, N.D5, N.F5, N.D5, N.C5, N.A4, N.G4, N.R,
      N.A4, N.C5, N.F5, N.E5, N.D5, N.C5, N.Bb4, N.A4,
      N.G4, N.A4, N.Bb4, N.C5, N.F5, N.R, N.C5, N.R,
    ],
    bass: [
      N.F3, N.R, N.C3, N.R, N.F3, N.R, N.C3, N.R,
      N.Bb2, N.R, N.F3, N.R, N.C3, N.R, N.G3, N.R,
      N.F3, N.R, N.C3, N.R, N.Bb2, N.R, N.F3, N.R,
      N.C3, N.R, N.G3, N.R, N.F3, N.C3, N.F3, N.R,
    ],
  },

  // 22. Step Counting: Bouncy G Major bunny-hop calypso
  step_count: {
    bpm: 126,
    timbre: 'steelpan',
    rhythm: 'calypso',
    melody: [
      N.G4, N.B4, N.D5, N.R, N.G5, N.E5, N.D5, N.R,
      N.C5, N.E5, N.G5, N.E5, N.D5, N.B4, N.A4, N.R,
      N.B4, N.D5, N.G5, N.Fs5, N.E5, N.D5, N.C5, N.B4,
      N.A4, N.B4, N.D5, N.Fs5, N.G5, N.R, N.D5, N.R,
    ],
    bass: [
      N.G3, N.R, N.R, N.D3, N.G3, N.R, N.D3, N.R,
      N.C3, N.R, N.R, N.G3, N.G3, N.R, N.D3, N.R,
      N.E3, N.R, N.B2, N.R, N.C3, N.R, N.G3, N.R,
      N.D3, N.R, N.A3, N.R, N.G3, N.R, N.D3, N.R,
    ],
  },

  // 23. Times Table Challenge: High-energy D Major turbo wave synth
  times_table: {
    bpm: 134,
    timbre: 'synth',
    rhythm: 'turbo',
    melody: [
      N.D5, N.Fs5, N.A5, N.D5, N.B4, N.D5, N.Fs5, N.R,
      N.G4, N.B4, N.D5, N.G5, N.Fs5, N.D5, N.B4, N.R,
      N.A4, N.Cs5, N.E5, N.A5, N.G5, N.Fs5, N.E5, N.D5,
      N.Fs5, N.E5, N.D5, N.A4, N.D5, N.R, N.A4, N.R,
    ],
    bass: [
      N.D3, N.D3, N.A3, N.D3, N.D3, N.D3, N.A3, N.D3,
      N.G3, N.G3, N.D3, N.G3, N.G3, N.G3, N.D3, N.G3,
      N.A3, N.A3, N.E3, N.A3, N.A3, N.A3, N.E3, N.A3,
      N.D3, N.A3, N.D3, N.A3, N.D3, N.R, N.A3, N.R,
    ],
  },
};

function playLeadVoice(
  ctx: AudioContext,
  dest: GainNode,
  freq: number,
  time: number,
  dur: number,
  timbre: LeadTimbre
): void {
  if (timbre === 'synth') {
    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const env = ctx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(freq, time);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(2100, time);
    filter.frequency.exponentialRampToValueAtTime(650, time + dur * 0.85);

    env.gain.setValueAtTime(0.001, time);
    env.gain.linearRampToValueAtTime(0.14, time + 0.01);
    env.gain.exponentialRampToValueAtTime(0.001, time + dur * 0.88);

    osc.connect(filter);
    filter.connect(env);
    env.connect(dest);
    osc.start(time);
    osc.stop(time + dur);
    return;
  }

  if (timbre === 'banjo') {
    const osc = ctx.createOscillator();
    const over = ctx.createOscillator();
    const overGain = ctx.createGain();
    const env = ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, time);
    over.type = 'sine';
    over.frequency.setValueAtTime(freq * 3, time);
    overGain.gain.setValueAtTime(0.12, time);

    env.gain.setValueAtTime(0.001, time);
    env.gain.linearRampToValueAtTime(0.22, time + 0.006);
    env.gain.exponentialRampToValueAtTime(0.001, time + dur * 0.65);

    osc.connect(env);
    over.connect(overGain);
    overGain.connect(env);
    env.connect(dest);
    osc.start(time);
    over.start(time);
    osc.stop(time + dur * 0.7);
    over.stop(time + dur * 0.7);
    return;
  }

  if (timbre === 'steelpan') {
    const osc = ctx.createOscillator();
    const over = ctx.createOscillator();
    const overGain = ctx.createGain();
    const env = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, time);
    over.type = 'sine';
    over.frequency.setValueAtTime(freq * 2, time);
    overGain.gain.setValueAtTime(0.28, time);

    env.gain.setValueAtTime(0.001, time);
    env.gain.linearRampToValueAtTime(0.21, time + 0.014);
    env.gain.exponentialRampToValueAtTime(0.001, time + dur * 1.15);

    osc.connect(env);
    over.connect(overGain);
    overGain.connect(env);
    env.connect(dest);
    osc.start(time);
    over.start(time);
    osc.stop(time + dur * 1.2);
    over.stop(time + dur * 1.2);
    return;
  }

  if (timbre === 'celesta') {
    const osc = ctx.createOscillator();
    const chime = ctx.createOscillator();
    const chimeGain = ctx.createGain();
    const env = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, time);
    chime.type = 'sine';
    chime.frequency.setValueAtTime(freq * 2, time);
    chimeGain.gain.setValueAtTime(0.15, time);

    env.gain.setValueAtTime(0.001, time);
    env.gain.linearRampToValueAtTime(0.2, time + 0.015);
    env.gain.exponentialRampToValueAtTime(0.001, time + dur * 1.35);

    osc.connect(env);
    chime.connect(chimeGain);
    chimeGain.connect(env);
    env.connect(dest);
    osc.start(time);
    chime.start(time);
    osc.stop(time + dur * 1.4);
    chime.stop(time + dur * 1.4);
    return;
  }

  if (timbre === 'bell') {
    const osc = ctx.createOscillator();
    const harmonic = ctx.createOscillator();
    const harmonicGain = ctx.createGain();
    const env = ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, time);
    harmonic.type = 'sine';
    harmonic.frequency.setValueAtTime(freq * 2.5, time);
    harmonicGain.gain.setValueAtTime(0.14, time);

    env.gain.setValueAtTime(0.001, time);
    env.gain.linearRampToValueAtTime(0.2, time + 0.008);
    env.gain.exponentialRampToValueAtTime(0.001, time + dur * 0.9);

    osc.connect(env);
    harmonic.connect(harmonicGain);
    harmonicGain.connect(env);
    env.connect(dest);
    osc.start(time);
    harmonic.start(time);
    osc.stop(time + dur);
    harmonic.stop(time + dur);
    return;
  }

  // Default: marimba
  const osc = ctx.createOscillator();
  const harmonic = ctx.createOscillator();
  const harmonicGain = ctx.createGain();
  const env = ctx.createGain();

  osc.type = 'triangle';
  osc.frequency.setValueAtTime(freq, time);
  harmonic.type = 'sine';
  harmonic.frequency.setValueAtTime(freq * 2, time);
  harmonicGain.gain.setValueAtTime(0.18, time);

  env.gain.setValueAtTime(0.001, time);
  env.gain.linearRampToValueAtTime(0.22, time + 0.012);
  env.gain.exponentialRampToValueAtTime(0.001, time + dur * 0.92);

  osc.connect(env);
  harmonic.connect(harmonicGain);
  harmonicGain.connect(env);
  env.connect(dest);
  osc.start(time);
  harmonic.start(time);
  osc.stop(time + dur);
  harmonic.stop(time + dur);
}

function playKick(ctx: AudioContext, dest: GainNode, time: number, level = 0.22): void {
  const kickOsc = ctx.createOscillator();
  const kickEnv = ctx.createGain();
  kickOsc.type = 'sine';
  kickOsc.frequency.setValueAtTime(125, time);
  kickOsc.frequency.exponentialRampToValueAtTime(46, time + 0.08);

  kickEnv.gain.setValueAtTime(0.001, time);
  kickEnv.gain.linearRampToValueAtTime(level, time + 0.006);
  kickEnv.gain.exponentialRampToValueAtTime(0.001, time + 0.09);

  kickOsc.connect(kickEnv);
  kickEnv.connect(dest);
  kickOsc.start(time);
  kickOsc.stop(time + 0.1);
}

function playSnareOrWood(
  ctx: AudioContext,
  dest: GainNode,
  time: number,
  freq: number,
  level: number
): void {
  const src = ctx.createBufferSource();
  src.buffer = getNoiseBuffer(ctx);
  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.setValueAtTime(freq, time);
  const env = ctx.createGain();
  env.gain.setValueAtTime(0.001, time);
  env.gain.linearRampToValueAtTime(level, time + 0.005);
  env.gain.exponentialRampToValueAtTime(0.001, time + 0.065);

  src.connect(filter);
  filter.connect(env);
  env.connect(dest);
  src.start(time);
  src.stop(time + 0.07);
}

function playHat(ctx: AudioContext, dest: GainNode, time: number, level = 0.032): void {
  const src = ctx.createBufferSource();
  src.buffer = getNoiseBuffer(ctx);
  const filter = ctx.createBiquadFilter();
  filter.type = 'highpass';
  filter.frequency.setValueAtTime(6000, time);
  const env = ctx.createGain();
  env.gain.setValueAtTime(0.001, time);
  env.gain.linearRampToValueAtTime(level, time + 0.003);
  env.gain.exponentialRampToValueAtTime(0.001, time + 0.035);

  src.connect(filter);
  filter.connect(env);
  env.connect(dest);
  src.start(time);
  src.stop(time + 0.04);
}

function scheduleRhythm(
  ctx: AudioContext,
  dest: GainNode,
  time: number,
  step: number,
  rhythm: RhythmStyle
): void {
  if (rhythm === 'waltz') {
    const beat = step % 6;
    if (beat === 0) playKick(ctx, dest, time, 0.18);
    else if (beat === 2 || beat === 4) playHat(ctx, dest, time, 0.028);
    return;
  }

  const beat = step % 8;
  if (rhythm === 'turbo') {
    if (beat % 2 === 0) playKick(ctx, dest, time, 0.24);
    if (beat === 2 || beat === 6) playSnareOrWood(ctx, dest, time, 2100, 0.08);
    playHat(ctx, dest, time, beat % 2 === 1 ? 0.04 : 0.02);
    return;
  }

  if (rhythm === 'calypso') {
    if (beat === 0 || beat === 3 || beat === 4) playKick(ctx, dest, time, 0.18);
    if (beat === 2 || beat === 5 || beat === 7) playSnareOrWood(ctx, dest, time, 1400, 0.055);
    return;
  }

  if (rhythm === 'twinkle') {
    if (beat === 0) playKick(ctx, dest, time, 0.14);
    if (beat === 4) playSnareOrWood(ctx, dest, time, 1200, 0.04);
    return;
  }

  // Default: 'march'
  if (beat === 0 || beat === 4) playKick(ctx, dest, time, 0.22);
  else if (beat === 2 || beat === 6) playSnareOrWood(ctx, dest, time, 1900, 0.07);
  else playHat(ctx, dest, time, 0.03);
}

function scheduleMusicStep(
  ctx: AudioContext,
  dest: GainNode,
  time: number,
  step: number,
  trackId: MusicTrackId,
  tempoMultiplier: number
): void {
  const track = GAME_TRACKS[trackId];
  const effectiveBpm = track.bpm * Math.max(0.75, Math.min(1.75, tempoMultiplier));
  const dur = 60 / effectiveBpm / 2;
  const idx = step % track.melody.length;
  const leadFreq = track.melody[idx];
  const bassFreq = track.bass[idx];

  if (leadFreq > 0) {
    playLeadVoice(ctx, dest, leadFreq, time, dur, track.timbre);
  }

  if (bassFreq > 0) {
    const bassOsc = ctx.createOscillator();
    const bassEnv = ctx.createGain();
    bassOsc.type = 'sine';
    bassOsc.frequency.setValueAtTime(bassFreq, time);

    bassEnv.gain.setValueAtTime(0.001, time);
    bassEnv.gain.linearRampToValueAtTime(0.26, time + 0.015);
    bassEnv.gain.exponentialRampToValueAtTime(0.001, time + dur * 1.4);

    bassOsc.connect(bassEnv);
    bassEnv.connect(dest);
    bassOsc.start(time);
    bassOsc.stop(time + dur * 1.45);
  }

  scheduleRhythm(ctx, dest, time, step, track.rhythm);
}

export function setMusicTempoMultiplier(multiplier: number): void {
  musicState.tempoMultiplier = Math.max(0.8, Math.min(1.75, multiplier));
}

export function startBackgroundMusic(trackId: MusicTrackId, enabled: boolean): void {
  if (!enabled) {
    stopBackgroundMusic();
    return;
  }

  const ctx = getAudioContext();
  if (!ctx) return;

  const dest = getMusicGain(ctx);
  dest.gain.cancelScheduledValues(ctx.currentTime);
  dest.gain.setTargetAtTime(0.24, ctx.currentTime, 0.06);

  if (musicState.isPlaying && musicState.trackId === trackId && musicState.timerId !== null) {
    return;
  }

  stopBackgroundMusic(true);

  musicState.isPlaying = true;
  musicState.trackId = trackId;
  musicState.stepIndex = 0;
  musicState.tempoMultiplier = 1;
  musicState.nextNoteTime = ctx.currentTime + 0.05;

  dest.gain.cancelScheduledValues(ctx.currentTime);
  dest.gain.setValueAtTime(0.001, ctx.currentTime);
  dest.gain.linearRampToValueAtTime(0.24, ctx.currentTime + 0.14);

  musicState.timerId = window.setInterval(() => {
    if (!musicState.isPlaying || !audioCtx) return;
    if (typeof document !== 'undefined' && document.hidden) {
      musicState.nextNoteTime = audioCtx.currentTime + 0.1;
      return;
    }

    const activeTrack = GAME_TRACKS[musicState.trackId];
    const effectiveBpm = activeTrack.bpm * musicState.tempoMultiplier;
    const stepSec = 60 / effectiveBpm / 2;

    while (musicState.nextNoteTime < audioCtx.currentTime + 0.16) {
      scheduleMusicStep(
        audioCtx,
        dest,
        musicState.nextNoteTime,
        musicState.stepIndex,
        musicState.trackId,
        musicState.tempoMultiplier
      );
      musicState.nextNoteTime += stepSec;
      musicState.stepIndex += 1;
    }
  }, 45);
}

export function stopBackgroundMusic(immediate = false): void {
  if (musicState.timerId !== null) {
    window.clearInterval(musicState.timerId);
    musicState.timerId = null;
  }
  musicState.isPlaying = false;
  musicState.tempoMultiplier = 1;

  if (audioCtx && musicMasterGain && !immediate) {
    const now = audioCtx.currentTime;
    musicMasterGain.gain.cancelScheduledValues(now);
    musicMasterGain.gain.setTargetAtTime(0.0001, now, 0.04);
  }
}

export function playClickSound(muted: boolean): void {
  if (muted) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = 'sine';
  osc.frequency.setValueAtTime(620, now);
  osc.frequency.exponentialRampToValueAtTime(880, now + 0.05);

  gain.gain.setValueAtTime(0.001, now);
  gain.gain.linearRampToValueAtTime(0.09, now + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.065);

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.start(now);
  osc.stop(now + 0.07);
}

export function playBackSound(muted: boolean): void {
  if (muted) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = 'sine';
  osc.frequency.setValueAtTime(540, now);
  osc.frequency.exponentialRampToValueAtTime(340, now + 0.08);

  gain.gain.setValueAtTime(0.001, now);
  gain.gain.linearRampToValueAtTime(0.09, now + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.start(now);
  osc.stop(now + 0.1);
}

export function playPullSound(isPlayerOne: boolean, muted: boolean): void {
  if (muted) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const notes = isPlayerOne ? [523.25, 659.25] : [587.33, 739.99];

  notes.forEach((freq, idx) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const start = now + idx * 0.055;

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, start);
    osc.frequency.exponentialRampToValueAtTime(freq * 1.15, start + 0.09);

    gain.gain.setValueAtTime(0.001, start);
    gain.gain.linearRampToValueAtTime(0.18, start + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, start + 0.14);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(start);
    osc.stop(start + 0.15);
  });
}

export function playStreakBlastSound(streak: number, muted: boolean): void {
  if (muted) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const base = streak >= 4 ? 659.25 : 523.25;
  const chord = [base, base * 1.25, base * 1.5, base * 2];

  chord.forEach((freq, idx) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const start = now + idx * 0.045;

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, start);

    gain.gain.setValueAtTime(0.001, start);
    gain.gain.linearRampToValueAtTime(0.16, start + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, start + 0.22);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(start);
    osc.stop(start + 0.24);
  });
}

export function playWrongSound(muted: boolean): void {
  if (muted) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = 'sawtooth';
  osc.frequency.setValueAtTime(240, now);
  osc.frequency.exponentialRampToValueAtTime(135, now + 0.18);

  gain.gain.setValueAtTime(0.001, now);
  gain.gain.linearRampToValueAtTime(0.1, now + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.start(now);
  osc.stop(now + 0.21);
}

export function playStartSound(muted: boolean): void {
  if (muted) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  const notes = [523.25, 659.25, 783.99, 1046.5];
  const now = ctx.currentTime;

  notes.forEach((freq, idx) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const start = now + idx * 0.075;

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, start);

    gain.gain.setValueAtTime(0.001, start);
    gain.gain.linearRampToValueAtTime(0.15, start + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, start + 0.16);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(start);
    osc.stop(start + 0.18);
  });
}

export function playCountdownBeep(step: 3 | 2 | 1 | 'go', muted: boolean): void {
  if (muted) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;

  if (step === 'go') {
    const chord = [523.25, 659.25, 783.99, 1046.5];
    chord.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const start = now + idx * 0.04;

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, start);

      gain.gain.setValueAtTime(0.001, start);
      gain.gain.linearRampToValueAtTime(0.18, start + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.28);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(start);
      osc.stop(start + 0.3);
    });
    return;
  }

  const freqMap: Record<3 | 2 | 1, number> = {
    3: 440,
    2: 523.25,
    1: 659.25,
  };
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = 'triangle';
  osc.frequency.setValueAtTime(freqMap[step], now);

  gain.gain.setValueAtTime(0.001, now);
  gain.gain.linearRampToValueAtTime(0.16, now + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.start(now);
  osc.stop(now + 0.24);
}

export function playVictoryFanfare(muted: boolean): void {
  if (muted) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  const melody = [
    { freq: 523.25, delay: 0, duration: 0.13 },
    { freq: 659.25, delay: 0.1, duration: 0.13 },
    { freq: 783.99, delay: 0.2, duration: 0.13 },
    { freq: 1046.5, delay: 0.31, duration: 0.22 },
    { freq: 880.0, delay: 0.5, duration: 0.13 },
    { freq: 1046.5, delay: 0.63, duration: 0.48 },
  ];
  const now = ctx.currentTime;

  melody.forEach(({ freq, delay, duration }) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const start = now + delay;

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, start);

    gain.gain.setValueAtTime(0.001, start);
    gain.gain.linearRampToValueAtTime(0.18, start + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, start + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(start);
    osc.stop(start + duration + 0.02);
  });
}

export function playHurryTickSound(muted: boolean, high = true): void {
  if (muted) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = 'triangle';
  osc.frequency.setValueAtTime(high ? 980 : 760, now);
  osc.frequency.exponentialRampToValueAtTime(high ? 1140 : 840, now + 0.045);

  gain.gain.setValueAtTime(0.001, now);
  gain.gain.linearRampToValueAtTime(0.11, now + 0.008);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.075);

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.start(now);
  osc.stop(now + 0.085);
}
