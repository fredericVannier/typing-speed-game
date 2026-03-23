import type { Score } from "../types/game";

interface LeaderboardProps {
  scores: Score[];
  bestWpm: number;
  onClear: () => void;
}

export function Leaderboard({ scores, bestWpm, onClear }: LeaderboardProps) {
  const formatDate = (timestamp: number): string => {
    const date = new Date(timestamp);
    return date.toLocaleDateString() + " " + date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  };

  return (
    <div className="mt-8 bg-gray-800 rounded-lg p-4 border border-gray-700">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl font-semibold text-white">Leaderboard (Last 10)</h2>
        {scores.length > 0 && (
          <button
            onClick={onClear}
            className="text-sm text-red-400 hover:text-red-300 transition-colors"
          >
            Clear
          </button>
        )}
      </div>

      {scores.length > 0 && (
        <div className="mb-4 p-3 bg-yellow-500/10 rounded-lg border border-yellow-500/30">
          <div className="flex items-center justify-center gap-2">
            <span className="text-yellow-400 text-2xl">★</span>
            <span className="text-yellow-400 font-bold text-xl">{bestWpm}</span>
            <span className="text-yellow-400">WPM Best of All Time</span>
          </div>
        </div>
      )}
      
      {scores.length === 0 ? (
        <p className="text-gray-500 text-center py-4">No scores yet. Complete a game to see your scores!</p>
      ) : (
        <div className="space-y-2">
          {scores.map((score, index) => (
            <div
              key={index}
              className={`flex justify-between items-center bg-gray-700/50 p-3 rounded ${score.wpm === bestWpm ? 'border border-yellow-500/50' : ''}`}
            >
              <div className="flex items-center gap-4">
                <span className="text-gray-400 text-sm">#{index + 1}</span>
                <span className={`font-bold ${score.wpm === bestWpm ? 'text-yellow-400' : 'text-purple-400'}`}>
                  {score.wpm} WPM
                </span>
                <span className="text-green-400">{score.accuracy}%</span>
                <span className="text-orange-400">🔥{score.streak}</span>
                <span className="text-yellow-500">★{score.bestStreak}</span>
                <span className="text-gray-500 text-xs">({score.duration}s)</span>
              </div>
              <span className="text-gray-500 text-sm">{formatDate(score.timestamp)}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}