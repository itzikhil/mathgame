type SoundType = 'effect' | 'ambient' | 'music';

interface AudioTrack {
  audio: HTMLAudioElement | null;
  type: SoundType;
  loop: boolean;
}

class AudioManager {
  private tracks: Map<string, AudioTrack> = new Map();
  private effectsEnabled = true;
  private musicEnabled = true;
  private currentAmbient: string | null = null;

  setEffectsEnabled(enabled: boolean) {
    this.effectsEnabled = enabled;
    if (!enabled) {
      this.stopAllOfType('effect');
    }
  }

  setMusicEnabled(enabled: boolean) {
    this.musicEnabled = enabled;
    if (!enabled) {
      this.stopAllOfType('ambient');
      this.stopAllOfType('music');
    } else if (this.currentAmbient) {
      this.playAmbient(this.currentAmbient);
    }
  }

  private stopAllOfType(type: SoundType) {
    this.tracks.forEach((track, key) => {
      if (track.type === type && track.audio) {
        track.audio.pause();
        track.audio.currentTime = 0;
      }
    });
  }

  playEffect(name: string) {
    if (!this.effectsEnabled) return;

    // Create a new audio element for effects (allows overlapping)
    const audio = new Audio(`/sounds/${name}.mp3`);
    audio.volume = 0.5;
    audio.play().catch(() => {
      // Ignore autoplay errors
    });
  }

  playAmbient(name: string) {
    this.currentAmbient = name;
    if (!this.musicEnabled) return;

    // Stop current ambient if different
    this.stopAllOfType('ambient');

    const key = `ambient-${name}`;
    let track = this.tracks.get(key);

    if (!track) {
      const audio = new Audio(`/sounds/${name}.mp3`);
      audio.loop = true;
      audio.volume = 0.3;
      track = { audio, type: 'ambient', loop: true };
      this.tracks.set(key, track);
    }

    track.audio?.play().catch(() => {
      // Ignore autoplay errors
    });
  }

  stopAmbient() {
    this.stopAllOfType('ambient');
    this.currentAmbient = null;
  }

  // Preload sounds for better performance
  preload(sounds: string[]) {
    sounds.forEach(name => {
      const audio = new Audio(`/sounds/${name}.mp3`);
      audio.preload = 'auto';
    });
  }
}

// Singleton instance
export const audioManager = typeof window !== 'undefined' ? new AudioManager() : null;

// Sound effect helpers
export const playCorrectSound = () => audioManager?.playEffect('correct');
export const playWrongSound = () => audioManager?.playEffect('wrong');
export const playStreakSound = () => audioManager?.playEffect('streak');
export const playCoinSound = () => audioManager?.playEffect('coin');
export const playUnlockSound = () => audioManager?.playEffect('unlock');
export const playVictorySound = () => audioManager?.playEffect('victory');
export const playClickSound = () => audioManager?.playEffect('click');
