import React from 'react';

export const QuestionText: React.FC<{ text: string }> = ({ text }) => {
  const parts = text.split(/(_[^_]+_)/g);
  return (
    <div className="q-text">
      {parts.map((part, idx) => {
        if (part.startsWith('_') && part.endsWith('_') && part.length > 2) {
          return (
            <span key={idx} className="q-underline">
              {part.slice(1, -1)}
            </span>
          );
        }
        return <React.Fragment key={idx}>{part}</React.Fragment>;
      })}
    </div>
  );
};
