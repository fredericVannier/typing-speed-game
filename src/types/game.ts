export interface Score {
  wpm: number;
  accuracy: number;
  timestamp: number;
  duration: number;
  streak: number;
  bestStreak: number;
}

export interface GameState {
  isPlaying: boolean;
  isFinished: boolean;
  startTime: number | null;
  sentences: string[];
  currentSentenceIndex: number;
  typedText: string;
  totalCharsTyped: number;
  totalWordsTyped: number;
  errors: number;
  currentStreak: number;
  bestStreak: number;
}

export type Duration = 30 | 60;