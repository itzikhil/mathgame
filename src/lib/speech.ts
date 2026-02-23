class SpeechManager {
  private synth: SpeechSynthesis | null = null;
  private enabled = true;
  private rate = 0.9;
  private voice: SpeechSynthesisVoice | null = null;

  constructor() {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      this.synth = window.speechSynthesis;
      this.loadVoice();
    }
  }

  private loadVoice() {
    if (!this.synth) return;

    const setVoice = () => {
      const voices = this.synth!.getVoices();
      // Prefer a friendly female voice for a children's game
      this.voice = voices.find(v =>
        v.lang.startsWith('en') && v.name.toLowerCase().includes('samantha')
      ) || voices.find(v =>
        v.lang.startsWith('en-US') && v.name.toLowerCase().includes('female')
      ) || voices.find(v =>
        v.lang.startsWith('en')
      ) || voices[0] || null;
    };

    // Voices may load asynchronously
    if (this.synth.getVoices().length > 0) {
      setVoice();
    } else {
      this.synth.addEventListener('voiceschanged', setVoice);
    }
  }

  setEnabled(enabled: boolean) {
    this.enabled = enabled;
    if (!enabled) {
      this.stop();
    }
  }

  setRate(rate: number) {
    this.rate = Math.max(0.5, Math.min(1.5, rate));
  }

  speak(text: string, priority = false) {
    if (!this.enabled || !this.synth) return;

    if (priority) {
      this.synth.cancel();
    }

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = this.rate;
    utterance.pitch = 1.1; // Slightly higher pitch for friendliness
    utterance.volume = 1;

    if (this.voice) {
      utterance.voice = this.voice;
    }

    this.synth.speak(utterance);
  }

  stop() {
    this.synth?.cancel();
  }

  // Game-specific speech helpers
  greet(name: string) {
    this.speak(`Welcome back, ${name}! Ready for some magical math adventures?`, true);
  }

  readProblem(problem: string) {
    this.speak(problem, true);
  }

  praiseCorrect() {
    const praises = [
      "Amazing job!",
      "You're a math wizard!",
      "Fantastic!",
      "You got it!",
      "Brilliant!",
      "Super star!",
      "Magical!",
      "Wonderful!",
    ];
    const praise = praises[Math.floor(Math.random() * praises.length)];
    this.speak(praise);
  }

  encourageWrong() {
    const encouragements = [
      "Almost! Try again!",
      "Keep trying, you've got this!",
      "Don't give up!",
      "So close! One more try!",
    ];
    const encouragement = encouragements[Math.floor(Math.random() * encouragements.length)];
    this.speak(encouragement);
  }

  announceStreak(streak: number) {
    if (streak === 3) {
      this.speak("Wow! Three in a row! You're on fire!");
    } else if (streak === 5) {
      this.speak("Five in a row! You're unstoppable!");
    } else if (streak === 10) {
      this.speak("Ten in a row! You're a math superstar!");
    }
  }

  announceBossStart(bossName: string) {
    this.speak(`It's time for the boss battle! Let's wake up ${bossName}!`, true);
  }

  announceVictory(chapterName: string) {
    this.speak(`Congratulations! You've completed ${chapterName}! A new area has been unlocked!`, true);
  }
}

// Singleton instance
export const speechManager = typeof window !== 'undefined' ? new SpeechManager() : null;
