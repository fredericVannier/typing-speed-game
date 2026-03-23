import { useState, useEffect, useCallback, useRef } from "react";
import { TypingDisplay } from "./components/TypingDisplay";
import { TypingInput } from "./components/TypingInput";
import { Stats } from "./components/Stats";
import { Leaderboard } from "./components/Leaderboard";
import { sentences as allSentences } from "./data/sentences";
import type { Score, GameState, Duration } from "./types/game";

const STORAGE_KEY = "typing-game-scores";
const BEST_WPM_KEY = "typing-game-best-wpm";
const MAX_SCORES = 10;
const SENTENCES_PER_ROUND = 10;

function getRandomSentences(count: number): string[] {
  const shuffled = [...allSentences].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, count);
}

function App() {
  const [duration, setDuration] = useState<Duration>(60);
  const [gameState, setGameState] = useState<GameState>({
    isPlaying: false,
    isFinished: false,
    startTime: null,
    sentences: [],
    currentSentenceIndex: 0,
    typedText: "",
    totalCharsTyped: 0,
    totalWordsTyped: 0,
    errors: 0,
    currentStreak: 0,
    bestStreak: 0,
  });

  const [scores, setScores] = useState<Score[]>([]);
  const [bestWpm, setBestWpm] = useState(0);
  const [timeLeft, setTimeLeft] = useState(60);
  const [currentInput, setCurrentInput] = useState("");
  const displayRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const savedScores = localStorage.getItem(STORAGE_KEY);
    if (savedScores) {
      try {
        setScores(JSON.parse(savedScores));
      } catch {
        console.error("Failed to parse scores");
      }
    }
    const savedBest = localStorage.getItem(BEST_WPM_KEY);
    if (savedBest) {
      setBestWpm(parseInt(savedBest, 10));
    }
  }, []);

  useEffect(() => {
    let interval: number | undefined;
    if (gameState.isPlaying && !gameState.isFinished) {
      interval = window.setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [gameState.isPlaying, gameState.isFinished]);

  useEffect(() => {
    if (timeLeft === 0 && gameState.isPlaying && !gameState.isFinished) {
      finishGame();
    }
  }, [timeLeft, gameState.isPlaying, gameState.isFinished]);

  useEffect(() => {
    if (displayRef.current && gameState.isPlaying) {
      const container = displayRef.current;
      const currentElement = container.querySelector('.text-xl');
      if (currentElement) {
        currentElement.scrollIntoView({ behavior: "smooth", block: "center" });
      }
    }
  }, [gameState.currentSentenceIndex, gameState.isPlaying]);

  const resetGame = useCallback(() => {
    setGameState({
      isPlaying: false,
      isFinished: false,
      startTime: null,
      sentences: getRandomSentences(SENTENCES_PER_ROUND),
      currentSentenceIndex: 0,
      typedText: "",
      totalCharsTyped: 0,
      totalWordsTyped: 0,
      errors: 0,
      currentStreak: 0,
      bestStreak: 0,
    });
    setTimeLeft(duration);
    setCurrentInput("");
  }, [duration]);

  useEffect(() => {
    resetGame();
  }, []);

  const handleDurationChange = (newDuration: Duration) => {
    setDuration(newDuration);
    setTimeLeft(newDuration);
    setGameState(prev => ({
      ...prev,
      isPlaying: false,
      isFinished: false,
    }));
    setCurrentInput("");
  };

  const handleInputChange = (value: string) => {
    if (gameState.isFinished) return;

    const currentSentence = gameState.sentences[gameState.currentSentenceIndex];
    const prevTypedText = gameState.typedText;
    
    let isError = false;
    
    if (value.length > prevTypedText.length) {
      const newCharIndex = value.length - 1;
      const expectedChar = currentSentence[newCharIndex];
      const typedChar = value[newCharIndex];
      
      if (typedChar !== expectedChar) {
        isError = true;
      }
    }
    
    if (!gameState.isPlaying && value.length > 0) {
      setGameState((prev) => ({
        ...prev,
        isPlaying: true,
        startTime: Date.now(),
        typedText: value,
        totalCharsTyped: value.length,
      }));
    }

    setCurrentInput(value);

    if (value === currentSentence) {
      const wordsInSentence = currentSentence.split(" ").length;
      
      if (isError) {
        setGameState((prev) => ({
          ...prev,
          typedText: value,
          totalCharsTyped: prev.totalCharsTyped + (value.length - prev.typedText.length),
          totalWordsTyped: prev.totalWordsTyped + wordsInSentence,
          errors: prev.errors + 1,
          currentStreak: 0,
        }));
      } else {
        const newStreak = gameState.currentStreak + wordsInSentence;
        setGameState((prev) => ({
          ...prev,
          typedText: value,
          totalCharsTyped: prev.totalCharsTyped + (value.length - prev.typedText.length),
          totalWordsTyped: prev.totalWordsTyped + wordsInSentence,
          currentStreak: newStreak,
          bestStreak: Math.max(prev.bestStreak, newStreak),
        }));
      }
      advanceToNextSentence();
    } else {
      setGameState((prev) => ({
        ...prev,
        typedText: value,
        totalCharsTyped: Math.max(prev.totalCharsTyped, value.length),
        errors: isError ? prev.errors + 1 : prev.errors,
        currentStreak: isError ? 0 : prev.currentStreak,
      }));
    }
  };

  const advanceToNextSentence = () => {
    const nextIndex = gameState.currentSentenceIndex + 1;
    
    if (nextIndex >= gameState.sentences.length) {
      const newSentences = getRandomSentences(SENTENCES_PER_ROUND);
      setGameState((prev) => ({
        ...prev,
        sentences: [...prev.sentences, ...newSentences],
        currentSentenceIndex: nextIndex,
        typedText: "",
      }));
    } else {
      setGameState((prev) => ({
        ...prev,
        currentSentenceIndex: nextIndex,
        typedText: "",
      }));
    }
    setCurrentInput("");
  };

  const finishGame = useCallback(() => {
    if (!gameState.startTime) return;
    
    const elapsed = (Date.now() - gameState.startTime) / 1000;
    const timeInMinutes = elapsed / 60;
    const wordsTyped = gameState.totalWordsTyped;
    const wpm = timeInMinutes > 0 ? Math.round(wordsTyped / timeInMinutes) : 0;
    const charsTyped = gameState.totalCharsTyped;
    const accuracy = charsTyped > 0 ? Math.max(0, Math.round(((charsTyped - gameState.errors) / charsTyped) * 100)) : 0;

    const newScore: Score = {
      wpm,
      accuracy,
      timestamp: Date.now(),
      duration,
      streak: gameState.currentStreak,
      bestStreak: gameState.bestStreak,
    };

    const updatedScores = [newScore, ...scores].slice(0, MAX_SCORES);
    setScores(updatedScores);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedScores));

    if (wpm > bestWpm) {
      setBestWpm(wpm);
      localStorage.setItem(BEST_WPM_KEY, wpm.toString());
    }

    setGameState((prev) => ({
      ...prev,
      isPlaying: false,
      isFinished: true,
    }));
  }, [gameState.startTime, gameState.totalWordsTyped, gameState.totalCharsTyped, gameState.errors, gameState.currentStreak, gameState.bestStreak, duration, scores, bestWpm]);

  const handleClearLeaderboard = () => {
    setScores([]);
    setBestWpm(0);
    localStorage.removeItem(STORAGE_KEY);
    localStorage.removeItem(BEST_WPM_KEY);
  };

  const calculateWpm = (): number => {
    if (!gameState.startTime) return 0;
    const elapsed = (Date.now() - gameState.startTime) / 1000;
    if (elapsed === 0) return 0;
    const wordsTyped = gameState.totalWordsTyped;
    return Math.round(wordsTyped / (elapsed / 60));
  };

  const calculateAccuracy = (): number => {
    if (gameState.totalCharsTyped === 0) return 100;
    return Math.max(0, Math.round(((gameState.totalCharsTyped - gameState.errors) / gameState.totalCharsTyped) * 100));
  };

  return (
    <div className="min-h-screen bg-gray-900 text-white py-12 px-4">
      <div className="max-w-2xl mx-auto">
        <h1 className="text-4xl font-bold text-center mb-2 text-purple-400">
          Typing Speed Game
        </h1>
        <p className="text-center text-gray-400 mb-8">
          Type as many sentences as you can in {duration} seconds!
        </p>

        <div className="flex justify-center gap-4 mb-6">
          <button
            onClick={() => handleDurationChange(30)}
            className={`px-4 py-2 rounded-lg font-semibold transition-colors ${
              duration === 30
                ? "bg-purple-500 text-white"
                : "bg-gray-700 text-gray-300 hover:bg-gray-600"
            }`}
          >
            30s
          </button>
          <button
            onClick={() => handleDurationChange(60)}
            className={`px-4 py-2 rounded-lg font-semibold transition-colors ${
              duration === 60
                ? "bg-purple-500 text-white"
                : "bg-gray-700 text-gray-300 hover:bg-gray-600"
            }`}
          >
            60s
          </button>
        </div>

        <div ref={displayRef}>
          <TypingDisplay
            sentences={gameState.sentences}
            currentIndex={gameState.currentSentenceIndex}
            typedText={gameState.typedText}
          />
        </div>

        <TypingInput
          value={currentInput}
          onChange={handleInputChange}
          disabled={gameState.isFinished}
        />

        <Stats
          wpm={calculateWpm()}
          timeLeft={timeLeft}
          accuracy={calculateAccuracy()}
          currentStreak={gameState.currentStreak}
          bestStreak={gameState.bestStreak}
        />

        {gameState.isFinished && (
          <div className="mt-6 text-center">
            <p className="text-2xl font-bold text-green-400 mb-4">
              Time's Up!
            </p>
            <p className="text-lg text-gray-300 mb-2">
              You typed {gameState.totalCharsTyped} characters
            </p>
            <button
              onClick={resetGame}
              className="px-6 py-3 bg-purple-500 hover:bg-purple-600 text-white font-semibold rounded-lg transition-colors"
            >
              Play Again
            </button>
          </div>
        )}

        <Leaderboard scores={scores} bestWpm={bestWpm} onClear={handleClearLeaderboard} />
      </div>
    </div>
  );
}

export default App;