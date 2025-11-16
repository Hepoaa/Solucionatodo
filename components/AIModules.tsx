import React, { useState, useMemo } from 'react';
import { Solution, ImageMeta, AIModule, ModuleCategory } from '../types';
import { diagnoseImage, generateSolution } from '../services/geminiService';
import { SolutionCard } from './SolutionCard';
import { ImageUploader } from './ImageUploader';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { AI_MODULES, MODULE_CATEGORIES, CATEGORY_DESCRIPTIONS } from '../constants';

const ModuleCard: React.FC<{ module: AIModule, onSelect: () => void, index: number }> = ({ module, onSelect, index }) => {
    const Icon = module.icon;
    return (
        <div 
            className="bg-white rounded-2xl border border-slate-200/50 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 flex flex-col overflow-hidden animate-card-fade-in"
            style={{ animationDelay: `${index * 50}ms`, opacity: 0 }}
        >
            <div className="p-6 flex-grow flex flex-col">
                <div className="bg-indigo-100 text-indigo-600 rounded-lg w-12 h-12 flex items-center justify-center">
                    <Icon className="w-7 h-7" />
                </div>
                <h3 className="mt-4 text-xl font-bold text-slate-800">{module.name}</h3>
                <p className="mt-2 text-slate-500 text-sm flex-grow">{module.description}</p>
                <button 
                    onClick={onSelect}
                    className={`mt-6 w-full px-4 py-2 font-semibold rounded-lg transition-colors ${
                        module.isImplemented
                            ? 'bg-indigo-50 text-indigo-700 hover:bg-indigo-100'
                            : 'bg-slate-100 text-slate-500 cursor-not-allowed'
                    }`}
                    disabled={!module.isImplemented}
                >
                    {module.isImplemented ? 'Probar ahora' : 'Próximamente'}
                </button>
            </div>
        </div>
    );
};

const ModuleRunner: React.FC<{
    module: AIModule;
    onDiagnose: (query: string, file: File, abortController: AbortController) => void;
    onGenerate: (query: string, abortController: AbortController) => void;
    isLoading: boolean;
    cancelRequest: () => void;
}> = ({ module, onDiagnose, onGenerate, isLoading, cancelRequest }) => {
    const [image, setImage] = useState<ImageMeta | null>(null);
    const [file, setFile] = useState<File | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [query, setQuery] = useState('');
  
    const handleImageUpload = (img: ImageMeta | null, f: File | null) => {
        setImage(img);
        setFile(f);
    };
  
    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        const finalQuery = query.trim() || (module.acceptsImage ? `Analizar la imagen para ${module.name}` : '');

        if (module.acceptsImage && !file) {
            setError("Por favor, sube una imagen.");
            return;
        }

        if (!module.acceptsImage && !finalQuery) {
            setError("Por favor, describe tu solicitud.");
            return;
        }

        setError(null);
        const abortController = new AbortController();
        if(module.acceptsImage && file) {
            onDiagnose(finalQuery, file, abortController);
        } else if (!module.acceptsImage){
            onGenerate(finalQuery, abortController);
        }
    };
  
    return (
      <div className="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200/80 shadow-sm animate-fade-in">
        <div className="flex items-center gap-4">
            <div className="bg-indigo-100 text-indigo-600 rounded-lg w-12 h-12 flex items-center justify-center flex-shrink-0">
                <module.icon className="w-7 h-7" />
            </div>
            <div>
                <h3 className="text-2xl font-bold text-slate-800">{module.title}</h3>
                <p className="text-slate-500 mt-1">{module.description}</p>
            </div>
        </div>
        <form onSubmit={handleSubmit} className="mt-6">
            <div className={`grid ${module.acceptsImage ? 'md:grid-cols-2' : 'grid-cols-1'} gap-6 items-start`}>
                {module.acceptsImage && <ImageUploader image={image} setImage={handleImageUpload} isCompact />}
                <div className="flex flex-col h-full">
                    <textarea 
                        value={query}
                        onChange={e => setQuery(e.target.value)}
                        placeholder={module.placeholder || 'Describe tu problema o lo que quieres analizar...'}
                        className="w-full flex-grow p-3 text-base text-slate-900 bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all duration-300 resize-none h-32 md:h-full"
                    />
                </div>
            </div>
             {error && <p className="text-sm text-red-600 mt-4 text-center">{error}</p>}
            <div className="mt-4 flex justify-center">
                {isLoading ? (
                     <button type="button" onClick={cancelRequest} className="w-full md:w-auto flex items-center justify-center gap-2 px-5 py-3 bg-red-500 text-white rounded-lg font-semibold shadow-md hover:bg-red-600 focus:outline-none focus:ring-4 focus:ring-red-300 transition-all duration-300 transform active:scale-95">
                        Cancelar
                    </button>
                ) : (
                    <button type="submit" disabled={isLoading} className="w-full md:w-auto flex items-center justify-center gap-2 px-5 py-3 bg-indigo-600 text-white rounded-lg font-semibold shadow-md hover:bg-indigo-700 focus:outline-none focus:ring-4 focus:ring-indigo-300 transition-all duration-300 transform active:scale-95 disabled:bg-indigo-300">
                        {isLoading ? 'Analizando...' : (module.acceptsImage ? 'Obtener Diagnóstico' : 'Generar Solución')}
                    </button>
                )}
            </div>
        </form>
    </div>
    );
};

export const AIModules: React.FC = () => {
    const [activeCategory, setActiveCategory] = useState<ModuleCategory | 'Todos'>('Todos');
    const [selectedModule, setSelectedModule] = useState<AIModule | null>(null);

    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [solution, setSolution] = useState<Solution | null>(null);
    const [abortController, setAbortController] = useState<AbortController | null>(null);
    const [, setFavorites] = useLocalStorage('queryFavorites', []);

    const handleModuleSelect = (module: AIModule) => {
        if (!module.isImplemented) {
            alert("¡Módulo próximamente! Estamos trabajando para traerlo lo antes posible.");
            return;
        }
        setSolution(null);
        setError(null);
        setSelectedModule(module);
    };

    const handleBackToGrid = () => {
        setSelectedModule(null);
        setSolution(null);
        setError(null);
        if(isLoading) {
            cancelRequest();
        }
    };

    const handleDiagnose = async (query: string, file: File, controller: AbortController) => {
        setIsLoading(true);
        setError(null);
        setSolution(null);
        setAbortController(controller);
        try {
            const reader = new FileReader();
            reader.readAsDataURL(file);
            reader.onload = async () => {
                try {
                    const base64String = (reader.result as string).split(',')[1];
                    const generatedSolution = await diagnoseImage(query, base64String, file.type, controller.signal);
                    setSolution(generatedSolution);
                } catch(err: any) {
                     if (err.name !== 'AbortError') {
                        setError(err.message || 'Ocurrió un error.');
                    }
                } finally {
                     setIsLoading(false);
                }
            };
            reader.onerror = () => { throw new Error("No se pudo leer el archivo."); };
        } catch (err: any) {
            if (err.name !== 'AbortError') {
                setError(err.message || 'Ocurrió un error.');
            }
            setIsLoading(false);
        }
    };
    
    const handleGenerate = async (query: string, controller: AbortController) => {
        setIsLoading(true);
        setError(null);
        setSolution(null);
        setAbortController(controller);
        try {
            const generatedSolution = await generateSolution(query, [], controller.signal);
            setSolution(generatedSolution);
        } catch (err: any) {
             if (err.name !== 'AbortError') {
                setError(err.message || 'Ocurrió un error.');
            }
        } finally {
             setIsLoading(false);
        }
    };

    const cancelRequest = () => {
        if (abortController) {
            abortController.abort();
            setIsLoading(false);
            setError("Análisis cancelado por el usuario.");
        }
    };
    
    const saveToFavorites = () => {
        if (!solution) return;
        setFavorites(prev => {
            const newItem = {
                id: crypto.randomUUID(),
                query: solution.title,
                categories: ['Otro'] as const,
                timestamp: Date.now()
            };
            if(prev.find(p => p.query === newItem.query)) return prev;
            return [newItem, ...prev];
        });
        alert('Solución guardada en favoritos!');
    };

    const filteredModules = useMemo(() => {
        if (activeCategory === 'Todos') return AI_MODULES;
        return AI_MODULES.filter(m => m.category === activeCategory);
    }, [activeCategory]);

  return (
    <section className="w-full bg-slate-100 py-16 sm:py-24">
      <div className="max-w-5xl mx-auto px-4">
        {selectedModule ? (
             <div className="animate-fade-in">
                <button onClick={handleBackToGrid} className="mb-6 flex items-center gap-2 text-sm font-semibold text-indigo-600 hover:text-indigo-800 transition-colors">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>
                    Volver a todos los módulos
                </button>
                <ModuleRunner 
                    module={selectedModule} 
                    onDiagnose={handleDiagnose}
                    onGenerate={handleGenerate} 
                    isLoading={isLoading}
                    cancelRequest={cancelRequest} 
                />
            </div>
        ) : (
            <>
                <div className="text-center mb-12">
                    <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">Módulos IA Interactivos para Cada Situación</h2>
                    <p className="mt-4 max-w-2xl mx-auto text-lg text-slate-600">Explora nuestras herramientas IA gratis. Cada módulo ofrece un diagnóstico instantáneo y una guía rápida para resolver problemas específicos.</p>
                </div>
                
                <div className="flex flex-wrap justify-center gap-2 mb-4">
                    <button
                        onClick={() => setActiveCategory('Todos')}
                        className={`px-5 py-2.5 text-sm sm:text-base font-semibold rounded-full transition-all duration-300 ${ activeCategory === 'Todos' ? 'bg-indigo-600 text-white shadow-lg' : 'bg-white text-slate-700 hover:bg-slate-200' }`}
                    >
                        Todos
                    </button>
                    {MODULE_CATEGORIES.map(cat => (
                        <button
                            key={cat}
                            onClick={() => setActiveCategory(cat)}
                            className={`px-5 py-2.5 text-sm sm:text-base font-semibold rounded-full transition-all duration-300 ${ activeCategory === cat ? 'bg-indigo-600 text-white shadow-lg' : 'bg-white text-slate-700 hover:bg-slate-200' }`}
                        >
                            {cat}
                        </button>
                    ))}
                </div>
                
                {activeCategory !== 'Todos' && (
                    <div className="text-center mb-10 text-slate-600 max-w-2xl mx-auto animate-fade-in">
                        <p>{CATEGORY_DESCRIPTIONS[activeCategory]}</p>
                    </div>
                )}


                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {filteredModules.map((mod, index) => (
                        <ModuleCard key={mod.id} module={mod} onSelect={() => handleModuleSelect(mod)} index={index} />
                    ))}
                </div>
            </>
        )}
        
        {error && <p className="text-center text-red-600 mt-6 bg-red-100 p-3 rounded-lg">{error}</p>}
        {isLoading && !solution && (
             <div className="text-center mt-8 text-indigo-600">
                <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-current"></div>
                <p className="mt-2 font-semibold">Analizando, esto puede tardar un momento...</p>
             </div>
        )}
        {solution && <SolutionCard solution={solution} onSendByEmail={() => alert('Función de email no implementada.')} onSave={saveToFavorites} />}
      </div>
    </section>
  );
};