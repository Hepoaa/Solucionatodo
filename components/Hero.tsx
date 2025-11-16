import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Category, QueryItem, ImageMeta, SolutionRequest, CategoryConfidence } from '../types';
import { CATEGORIES, PRESETS, SUGGESTIONS_DATA } from '../constants';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { detectCategories } from '../utils/detectCategory';
import { sendEvent } from '../lib/analytics';
import { SuggestionList } from './SuggestionList';
import { CategoryChips } from './CategoryChips';
import { HistoryDropdown } from './HistoryDropdown';
import { ImageUploader } from './ImageUploader';
import { SendIcon, LockClosedIcon } from './icons';

// Custom hook for debouncing
const useDebounce = (value: string, delay: number) => {
    const [debouncedValue, setDebouncedValue] = useState(value);
    useEffect(() => {
        const handler = setTimeout(() => {
            setDebouncedValue(value);
        }, delay);
        return () => {
            clearTimeout(handler);
        };
    }, [value, delay]);
    return debouncedValue;
};


interface HeroProps {
  onSolve: (request: SolutionRequest, abortController: AbortController) => void;
  isLoading: boolean;
  cancelRequest: () => void;
}

export const Hero: React.FC<HeroProps> = ({ onSolve, isLoading, cancelRequest }) => {
  const [query, setQuery] = useState('');
  const [draftQuery, setDraftQuery] = useLocalStorage('draftQuery', '');
  const [selectedCategories, setSelectedCategories] = useState<Category[]>([]);
  const [detectedCategories, setDetectedCategories] = useState<CategoryConfidence[]>([]);
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [activeSuggestionIndex, setActiveSuggestionIndex] = useState(-1);
  const [isInputFocused, setIsInputFocused] = useState(false);
  
  const [history, setHistory] = useLocalStorage<QueryItem[]>('queryHistory', []);
  const [favorites, setFavorites] = useLocalStorage<QueryItem[]>('queryFavorites', []);

  const [image, setImage] = useState<ImageMeta | null>(null);

  const debouncedQuery = useDebounce(query, 300);
  const debouncedDraft = useDebounce(query, 5000);

  const inputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    // Load draft from local storage on initial mount
    if (draftQuery) {
      setQuery(draftQuery);
    }
  }, []);

  useEffect(() => {
    // Save draft to local storage
    setDraftQuery(debouncedDraft);
  }, [debouncedDraft, setDraftQuery]);

  useEffect(() => {
    if (debouncedQuery.length > 3) {
      const detected = detectCategories(debouncedQuery);
      setDetectedCategories(detected);
      
      const autoSelected = detected.filter(c => c.score > 60).map(c => c.category);
      setSelectedCategories(autoSelected);

      const categoryForSuggestions = selectedCategories[0] || detected[0]?.category || 'Otro';
      
      const filtered = (SUGGESTIONS_DATA[categoryForSuggestions] || [])
        .filter(s => s.toLowerCase().includes(debouncedQuery.toLowerCase()))
        .slice(0, 6);
      setSuggestions(filtered);
    } else {
      setSuggestions([]);
      setDetectedCategories([]);
      setSelectedCategories([]);
    }
  }, [debouncedQuery]);

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        inputRef.current?.focus();
      }
      if ((e.ctrlKey || e.metaKey) && e.key === 'h') {
        e.preventDefault();
        inputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);


  const addToHistory = (item: Omit<QueryItem, 'id' | 'timestamp'>) => {
    setHistory(prev => {
        const newItem: QueryItem = { ...item, id: crypto.randomUUID(), timestamp: Date.now() };
        const filtered = prev.filter(p => p.query !== newItem.query);
        return [newItem, ...filtered].slice(0, 20);
    });
  }

  const handleSubmit = (e?: React.FormEvent) => {
    e?.preventDefault();
    const finalQuery = activeSuggestionIndex >= 0 ? suggestions[activeSuggestionIndex] : query;
    if (finalQuery.trim().length < 8) {
        alert("Para darte la mejor solución, describe tu problema con al menos 8 caracteres.");
        return;
    }

    // FIX: Explicitly type finalCategories as Category[] to avoid type inference issues where ['Otro'] is inferred as string[].
    const finalCategories: Category[] = selectedCategories.length > 0 ? selectedCategories : ['Otro'];

    const request: SolutionRequest = { query: finalQuery, categories: finalCategories, imageMeta: image || undefined };
    const abortController = new AbortController();
    
    onSolve(request, abortController);
    addToHistory({ query: finalQuery, categories: finalCategories });
    sendEvent('hero_submit', { query: finalQuery, categories: finalCategories, hasImage: !!image });
    
    setQuery('');
    setSuggestions([]);
    setActiveSuggestionIndex(-1);
    inputRef.current?.blur();
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveSuggestionIndex(prev => Math.min(prev + 1, suggestions.length - 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveSuggestionIndex(prev => Math.max(prev - 1, 0));
    } else if (e.key === 'Enter' && !e.shiftKey) {
        if(activeSuggestionIndex > -1) {
             e.preventDefault();
             setQuery(suggestions[activeSuggestionIndex]);
             setSuggestions([]);
        } else {
             e.preventDefault();
             handleSubmit();
        }
    } else if (e.key === 'Escape') {
      setSuggestions([]);
      setActiveSuggestionIndex(-1);
      inputRef.current?.blur();
    }
  };

  const onSuggestionClick = (suggestion: string) => {
    setQuery(suggestion);
    setSuggestions([]);
    sendEvent('suggestion_click', { suggestion });
    inputRef.current?.focus();
  };

  const onPresetClick = (preset: string) => {
    setQuery(preset);
    sendEvent('preset_click', { preset, categories: selectedCategories });
    setTimeout(() => handleSubmit(), 100); // Allow state to update
  }
  
  const handleQuerySelect = (item: QueryItem) => {
    setQuery(item.query);
    setSelectedCategories(item.categories);
    setIsInputFocused(false);
  }

  const handleCategoryToggle = (category: Category) => {
    setSelectedCategories(prev => 
        prev.includes(category) 
            ? prev.filter(c => c !== category)
            : [...prev, category]
    );
  };

  return (
    <section className="w-full max-w-5xl mx-auto px-4 py-16 sm:py-24 text-center">
      <div className="animate-fade-in-up">
        <h1 className="text-4xl sm:text-5xl md:text-6xl font-extrabold text-slate-900 tracking-tight">
          Soluciones Inteligentes para Problemas Cotidianos con IA — <span className="bg-gradient-to-r from-purple-600 to-indigo-600 text-transparent bg-clip-text">Instantáneo y Gratis</span>
        </h1>
        <p className="mt-6 max-w-3xl mx-auto text-lg text-slate-600">
          Descubre guías paso a paso generadas por nuestra IA para tareas del hogar, arreglar gadgets y más. Obtén soluciones rápidas y gratuitas para cualquier problema cotidiano.
        </p>
        
        <div className="mt-10 max-w-3xl mx-auto">
           <div className="relative bg-white rounded-2xl shadow-lg input-glow" onFocus={() => setIsInputFocused(true)} onBlur={() => setTimeout(() => setIsInputFocused(false), 200)}>
                <form onSubmit={handleSubmit} className="p-2">
                    <div className="flex flex-col md:flex-row items-start gap-4 p-4">
                        <div className="w-full relative">
                            <textarea
                                ref={inputRef}
                                value={query}
                                onChange={(e) => setQuery(e.target.value)}
                                onKeyDown={handleKeyDown}
                                className="w-full h-28 p-3 text-lg text-slate-900 bg-slate-50 border-2 border-slate-200 rounded-xl focus:ring-0 focus:border-indigo-400 transition-all duration-300 resize-none"
                                placeholder="Ej: mancha de aceite en camiseta blanca de algodón..."
                                aria-label="Describe tu problema para obtener una solución"
                            />
                             <SuggestionList 
                                suggestions={suggestions}
                                activeIndex={activeSuggestionIndex}
                                onSuggestionClick={onSuggestionClick}
                                isVisible={isInputFocused && suggestions.length > 0}
                             />
                             <HistoryDropdown
                                history={history}
                                favorites={favorites}
                                onSelect={handleQuerySelect}
                                isVisible={isInputFocused && query.length === 0 && history.length > 0}
                             />
                        </div>
                        <ImageUploader image={image} setImage={setImage} />
                    </div>
                    
                    <div className="px-4 pb-4">
                        <CategoryChips
                            detectedCategories={detectedCategories}
                            selectedCategories={selectedCategories}
                            onCategoryToggle={handleCategoryToggle}
                            onPresetClick={onPresetClick}
                        />
                    </div>
                </form>
           </div>
           
           <div className="mt-6 text-center">
                {isLoading ? (
                    <>
                        <button
                            type="button"
                            onClick={cancelRequest}
                            className="px-8 py-3 bg-red-500 text-white font-semibold rounded-full shadow-lg hover:bg-red-600 focus:outline-none focus:ring-4 focus:ring-red-300 transition-all duration-300 transform active:scale-95"
                        >
                            Cancelar
                        </button>
                        <p className="mt-4 text-sm text-slate-600 animate-pulse">
                            Analizando tu problema... La solución está en camino. 🧠
                        </p>
                    </>
                ) : (
                    <button
                        type="button"
                        onClick={() => handleSubmit()}
                        disabled={isLoading || query.trim().length < 8}
                        className="flex items-center justify-center gap-3 px-8 py-3 mx-auto bg-indigo-600 text-white font-semibold rounded-full shadow-lg hover:bg-indigo-700 focus:outline-none focus:ring-4 focus:ring-indigo-300 transition-all duration-300 transform active:scale-95 disabled:bg-indigo-300 disabled:cursor-not-allowed"
                        aria-label="Generar Solución"
                    >
                        <SendIcon className="w-5 h-5" />
                        Resolver mi Problema Ahora
                    </button>
                )}
                <p className="mt-4 text-xs text-slate-500 flex items-center justify-center gap-1.5">
                    <LockClosedIcon className="w-3 h-3 text-slate-400" />
                    Tu privacidad es importante. No almacenamos tus imágenes ni consultas.
                </p>
           </div>
        </div>
      </div>
    </section>
  );
};