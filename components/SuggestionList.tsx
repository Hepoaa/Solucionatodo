
import React from 'react';

interface SuggestionListProps {
  suggestions: string[];
  activeIndex: number;
  onSuggestionClick: (suggestion: string) => void;
  isVisible: boolean;
}

export const SuggestionList: React.FC<SuggestionListProps> = ({ suggestions, activeIndex, onSuggestionClick, isVisible }) => {
  if (!isVisible || suggestions.length === 0) return null;

  return (
    <div 
        className="absolute top-full left-0 right-0 z-10 mt-2 bg-white border border-slate-200 rounded-lg shadow-xl overflow-hidden animate-fade-in"
        role="listbox"
    >
      <ul className="py-1">
        {suggestions.map((suggestion, index) => (
          <li
            key={suggestion}
            className={`px-4 py-2 text-left text-slate-700 cursor-pointer transition-colors duration-150 ${
              index === activeIndex ? 'bg-indigo-100 text-indigo-700' : 'hover:bg-slate-50'
            }`}
            onClick={() => onSuggestionClick(suggestion)}
            onMouseDown={(e) => e.preventDefault()} // Prevents input blur on click
            role="option"
            aria-selected={index === activeIndex}
          >
            {suggestion}
          </li>
        ))}
      </ul>
    </div>
  );
};
