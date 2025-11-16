
import React, { useState } from 'react';
import { Solution, Step } from '../types';
import { AlertTriangleIcon, BookmarkIcon, CheckCircleIcon, ClockIcon, SendIcon, ShareIcon, WrenchScrewdriverIcon } from './icons';

interface SolutionCardProps {
  solution: Solution | null;
  onSendByEmail: () => void;
  onSave: () => void;
}

const StepItem: React.FC<{ step: Step; index: number }> = ({ step, index }) => {
    const [isOpen, setIsOpen] = useState(index === 0);
  
    return (
      <div className="border-b border-slate-200 last:border-b-0">
        <button
          className="w-full flex justify-between items-center text-left p-4 hover:bg-slate-50 transition"
          onClick={() => setIsOpen(!isOpen)}
          aria-expanded={isOpen}
        >
          <div className="flex items-center">
            <div className="flex-shrink-0 w-8 h-8 mr-4 bg-indigo-100 text-indigo-700 rounded-full flex items-center justify-center font-bold">
              {index + 1}
            </div>
            <h4 className="font-semibold text-slate-800">{step.title}</h4>
          </div>
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className={`h-5 w-5 text-slate-500 transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`}
            viewBox="0 0 20 20"
            fill="currentColor"
          >
            <path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" />
          </svg>
        </button>
        <div className={`overflow-hidden transition-all duration-500 ease-in-out ${isOpen ? 'max-h-96' : 'max-h-0'}`}>
          <div className="px-6 pb-4 ml-12 text-slate-600 prose prose-sm max-w-none">
            <p>{step.description}</p>
          </div>
        </div>
      </div>
    );
  };
  
  export const SolutionCard: React.FC<SolutionCardProps> = ({ solution, onSendByEmail, onSave }) => {
    if (!solution) return null;

    const shareText = `Mira esta solución para "${solution.title}" de SolucionaTodo AI.`;
    const shareUrl = window.location.href;
  
    const shareOptions = [
      { name: 'WhatsApp', url: `https://api.whatsapp.com/send?text=${encodeURIComponent(shareText + ' ' + shareUrl)}`},
      { name: 'Twitter', url: `https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}&url=${encodeURIComponent(shareUrl)}` },
    ];

    const copyLink = () => {
        navigator.clipboard.writeText(shareUrl).then(() => {
            alert('¡Enlace copiado al portapapeles!');
        }).catch(err => {
            console.error('Failed to copy: ', err);
        });
    }
  
    return (
      <div className="w-full max-w-4xl mx-auto px-4 py-12 solution-card-enter solution-card-enter-active">
        <div className="bg-white rounded-2xl shadow-xl overflow-hidden border border-slate-200/50">
          <div className="p-6 sm:p-8">
            <h2 className="text-3xl font-bold text-slate-900">{solution.title}</h2>
            <div className="mt-3 flex items-center gap-4 text-slate-500">
              <div className="flex items-center gap-1.5">
                <ClockIcon className="w-5 h-5" />
                <span className="text-sm font-medium">{solution.estimatedTime}</span>
              </div>
            </div>
          </div>
  
          <div className="bg-slate-50/70 p-6 sm:p-8 grid md:grid-cols-2 gap-8">
            <div>
              <h3 className="flex items-center gap-2 font-semibold text-slate-800 mb-4">
                <WrenchScrewdriverIcon className="w-5 h-5 text-indigo-600" />
                Materiales necesarios
              </h3>
              <ul className="space-y-2">
                {solution.materials.map((item, i) => (
                  <li key={i} className="flex items-start gap-3">
                    <CheckCircleIcon className="w-5 h-5 text-green-500 mt-0.5 flex-shrink-0" />
                    <span className="text-slate-700">{item}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h3 className="flex items-center gap-2 font-semibold text-slate-800 mb-4">
                <AlertTriangleIcon className="w-5 h-5 text-amber-500" />
                Advertencias
              </h3>
              <ul className="space-y-2">
                {solution.warnings.map((item, i) => (
                  <li key={i} className="flex items-start gap-3">
                    <AlertTriangleIcon className="w-5 h-5 text-amber-500 mt-0.5 flex-shrink-0" />
                    <span className="text-slate-700">{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
  
          <div className="p-6 sm:p-8">
            <h3 className="text-xl font-bold text-slate-800 mb-4">Pasos a seguir</h3>
            <div className="border border-slate-200 rounded-lg overflow-hidden">
              {solution.steps.map((step, i) => (
                <StepItem key={i} step={step} index={i} />
              ))}
            </div>
          </div>
          
          {solution.recommendedProducts.length > 0 && (
          <div className="p-6 sm:p-8 border-t border-slate-200">
            <h3 className="text-xl font-bold text-slate-800 mb-4">Productos recomendados</h3>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {solution.recommendedProducts.map((product, i) => (
                <a 
                  key={i} 
                  href={product.link} 
                  target="_blank" 
                  rel="noopener noreferrer sponsored" 
                  className="block p-4 border border-slate-200 rounded-lg hover:shadow-md hover:border-indigo-400 transition-all duration-200 bg-white"
                >
                  <p className="font-semibold text-indigo-700">{product.name}</p>
                  <p className="text-xs text-slate-500 mt-1">Ver en tienda &rarr;</p>
                </a>
              ))}
            </div>
            <p className="text-xs text-slate-400 mt-4 text-center">Como afiliado, podríamos ganar comisiones por compras que califiquen.</p>
          </div>
        )}

        {/* AdSense Placeholder */}
        <div className="p-4 text-center border-t border-slate-200">
            <div className="w-full h-24 bg-slate-100 rounded-lg flex items-center justify-center">
                <p className="text-sm text-slate-400">Espacio para anuncio (AdSense)</p>
                {/* TODO: Insertar código de AdSense aquí */}
            </div>
        </div>
  
          <div className="p-6 bg-slate-50/70 border-t border-slate-200 flex flex-wrap items-center justify-center gap-3">
            <button onClick={onSave} className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-300 rounded-full text-sm font-semibold text-slate-700 hover:bg-slate-100 transition-colors active:scale-95">
              <BookmarkIcon className="w-5 h-5" />
              Guardar en Favoritos
            </button>
            <button onClick={onSendByEmail} className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-300 rounded-full text-sm font-semibold text-slate-700 hover:bg-slate-100 transition-colors active:scale-95">
              <SendIcon className="w-5 h-5" />
              Enviar por email
            </button>
            <div className="relative group">
                <button className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-300 rounded-full text-sm font-semibold text-slate-700 hover:bg-slate-100 transition-colors active:scale-95">
                    <ShareIcon className="w-5 h-5" />
                    <span>Compartir</span>
                </button>
                <div className="absolute bottom-full mb-2 w-48 bg-white rounded-lg shadow-xl border border-slate-200 p-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none group-hover:pointer-events-auto -translate-x-1/4">
                    {shareOptions.map(opt => (
                        <a href={opt.url} target="_blank" rel="noopener noreferrer" key={opt.name} className="block w-full text-left px-3 py-2 text-sm text-slate-700 hover:bg-slate-100 rounded-md">{opt.name}</a>
                    ))}
                    <button onClick={copyLink} className="block w-full text-left px-3 py-2 text-sm text-slate-700 hover:bg-slate-100 rounded-md">Copiar enlace</button>
                </div>
            </div>
          </div>
        </div>
      </div>
    );
  };