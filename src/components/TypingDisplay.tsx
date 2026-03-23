interface TypingDisplayProps {
  sentences: string[];
  currentIndex: number;
  typedText: string;
}

export function TypingDisplay({ sentences, currentIndex, typedText }: TypingDisplayProps) {
  return (
    <div className="bg-gray-900 p-6 rounded-lg border border-gray-700 h-64 overflow-y-auto">
      <div className="text-xl leading-relaxed tracking-wide font-mono">
        {sentences.map((sentence, sentenceIdx) => {
          const isCompleted = sentenceIdx < currentIndex;
          const isCurrent = sentenceIdx === currentIndex;
          
          return (
            <span key={sentenceIdx} className={isCompleted ? "text-green-400" : isCurrent ? "" : "opacity-30"}>
              {sentence.split("").map((char, charIdx) => {
                let className = "";
                
                if (isCompleted) {
                  className = "text-green-400";
                } else if (isCurrent && charIdx < typedText.length) {
                  className = typedText[charIdx] === char 
                    ? "text-green-400" 
                    : "text-red-400 bg-red-900/30";
                } else if (isCurrent && charIdx === typedText.length) {
                  className = "bg-yellow-500/50 animate-pulse";
                } else if (!isCompleted && !isCurrent) {
                  className = "text-gray-500";
                }
                
                return (
                  <span key={charIdx} className={className}>
                    {char}
                  </span>
                );
              })}
              {sentenceIdx < sentences.length - 1 && <span> </span>}
            </span>
          );
        })}
      </div>
    </div>
  );
}