
import React from 'react';
import { QueryItem } from '../types';
import { ClockIcon, BookmarkIcon } from './icons';

interface HistoryDropdownProps {
  history: QueryItem[];
  favorites: QueryItem[];
  onSelect: (item: QueryItem) => void;
  isVisible: boolean;
}

const HistoryItem: React.FC<{ item: QueryItem; icon: React.ReactNode; onSelect: (item: QueryItem) => void; }> = ({ item, icon, onSelect }) => (
    <li
        className="px-4 py-2 text-left text-slate-700 cursor-pointer hover:bg-slate-50 transition-colors duration-150 flex items-center gap-3"
        onClick={() => onSelect(item)}
        onMouseDown={(e) => e.preventDefault()}
    >
        <span className="text-slate-400">{icon}</span>
        <div className="flex-grow">
            <p className="font-medium truncate">{item.query}</p>
            <p className="text-xs text-slate-500">{item.categories.join(', ')}</p>
        </div>
    </li>
)

export const HistoryDropdown: React.FC<HistoryDropdownProps> = ({ history, favorites, onSelect, isVisible }) => {
  if (!isVisible) return null;

  return (
    <div 
        className="absolute top-full left-0 right-0 z-10 mt-2 bg-white border border-slate-200 rounded-lg shadow-xl overflow-y-auto max-h-80 animate-fade-in"
        role="listbox"
    >
      <div className="py-1">
        {favorites.length > 0 && (
            <>
                <h3 className="px-4 pt-2 pb-1 text-xs font-semibold text-slate-500 uppercase tracking-wider">Favoritos</h3>
                <ul>
                    {favorites.map(item => <HistoryItem key={item.id} item={item} onSelect={onSelect} icon={<BookmarkIcon className="w-4 h-4" />} />)}
                </ul>
                <div className="my-1 border-t border-slate-200"></div>
            </>
        )}
        {history.length > 0 && (
            <>
                <h3 className="px-4 pt-2 pb-1 text-xs font-semibold text-slate-500 uppercase tracking-wider">Recientes</h3>
                <ul>
                    {history.map(item => <HistoryItem key={item.id} item={item} onSelect={onSelect} icon={<ClockIcon className="w-4 h-4" />} />)}
                </ul>
            </>
        )}
      </div>
    </div>
  );
};