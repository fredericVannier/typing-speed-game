interface StatsProps {
  wpm: number;
  timeLeft: number;
  accuracy: number;
  currentStreak: number;
  bestStreak: number;
}

export function Stats({ wpm, timeLeft, accuracy, currentStreak, bestStreak }: StatsProps) {
  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  return (
    <div className="flex justify-center gap-8 mt-6">
      <div className="text-center">
        <div className="text-3xl font-bold text-purple-400">{wpm}</div>
        <div className="text-sm text-gray-400">WPM</div>
      </div>
      <div className="text-center">
        <div className={`text-3xl font-bold ${timeLeft <= 10 ? 'text-red-400' : 'text-blue-400'}`}>
          {formatTime(timeLeft)}
        </div>
        <div className="text-sm text-gray-400">Time Left</div>
      </div>
      <div className="text-center">
        <div className="text-3xl font-bold text-green-400">{accuracy}%</div>
        <div className="text-sm text-gray-400">Accuracy</div>
      </div>
      <div className="text-center">
        <div className="text-3xl font-bold text-orange-400">{currentStreak}</div>
        <div className="text-sm text-gray-400">Streak</div>
      </div>
      <div className="text-center">
        <div className="text-3xl font-bold text-yellow-400">{bestStreak}</div>
        <div className="text-sm text-gray-400">Best Streak</div>
      </div>
    </div>
  );
}