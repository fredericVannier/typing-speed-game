import React from "react";

interface TypingInputProps {
  value: string;
  onChange: (value: string) => void;
  disabled: boolean;
}

export function TypingInput({ value, onChange, disabled }: TypingInputProps) {
  const inputRef = React.useRef<HTMLInputElement>(null);

  React.useEffect(() => {
    if (!disabled && inputRef.current) {
      inputRef.current.focus();
    }
  }, [disabled, value]);

  return (
    <input
      ref={inputRef}
      type="text"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      disabled={disabled}
      placeholder={disabled ? "" : "Start typing..."}
      className="w-full mt-4 p-4 text-lg font-mono bg-gray-800 text-white border-2 border-gray-600 rounded-lg focus:border-purple-500 focus:outline-none transition-colors disabled:opacity-50 disabled:cursor-not-allowed placeholder-gray-500"
      autoFocus
    />
  );
}