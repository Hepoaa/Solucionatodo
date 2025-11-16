
import React from 'react';
import { Category, CategoryConfidence } from '../types';
import { PRESETS } from '../constants';

interface CategoryChipsProps {
  detectedCategories: CategoryConfidence[];
  selectedCategories: Category[];
  onCategoryToggle: (category: Category) => void;
  onPresetClick: (preset: string) => void;
}

export const CategoryChips: React.FC<CategoryChipsProps> = ({ detectedCategories, selectedCategories, onCategoryToggle, onPresetClick }) => {
  const primaryCategory = selectedCategories[0] || detectedCategories[0]?.category;
  const reasonText = detectedCategories.length > 0 && detectedCategories[0].reason ? `Sugerencias basadas en: ${detectedCategories[0].reason}` : '';

  return (
    <div>
      <div className="flex flex-wrap justify-center gap-2">
        {detectedCategories.map(({ category, score }) => (
          <button
            key={category}
            type="button"
            onClick={() => onCategoryToggle(category)}
            className={`relative px-4 py-2 text-sm font-semibold rounded-full transition-all duration-200 overflow-hidden border ${
              selectedCategories.includes(category)
                ? 'bg-indigo-600 text-white border-transparent shadow-md'
                : 'bg-white text-slate-700 hover:bg-slate-100 border-slate-200'
            }`}
          >
            <span 
                className="absolute top-0 left-0 h-full bg-indigo-100 z-0" 
                style={{ width: `${score}%` }}
              ></span>
             {selectedCategories.includes(category) && (
              <span 
                className="absolute top-0 left-0 h-full bg-indigo-500 z-0 transition-all" 
                style={{ width: '100%' }}
              ></span>
            )}
            <span className="relative z-10">{category}</span>
          </button>
        ))}
         {detectedCategories.length === 0 && (
             <p className="text-sm text-slate-400 py-2">Empieza a escribir para ver categorías sugeridas...</p>
        )}
      </div>

      {reasonText && <p className="text-xs text-slate-500 mt-3 text-center italic">{reasonText}</p>}
      
      {primaryCategory && PRESETS[primaryCategory] && PRESETS[primaryCategory].length > 0 && (
        <div className="mt-4 flex flex-wrap justify-center gap-2 px-4">
            {PRESETS[primaryCategory].map(preset => (
                <button
                    key={preset}
                    type="button"
                    onClick={() => onPresetClick(preset)}
                    className="px-3 py-1 text-xs bg-slate-100 text-slate-600 rounded-full hover:bg-indigo-100 hover:text-indigo-700 transition-colors"
                >
                    {preset}
                </button>
            ))}
        </div>
      )}
    </div>
  );
};