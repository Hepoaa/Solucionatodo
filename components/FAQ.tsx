
import React from 'react';
import { FAQ_DATA } from '../constants';

export const FAQ: React.FC = () => {
  return (
    <section className="bg-slate-50 py-16 sm:py-24">
      <div className="max-w-3xl mx-auto px-4">
        <div className="text-center mb-12">
            <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">Preguntas Frecuentes</h2>
            <p className="mt-4 max-w-2xl mx-auto text-lg text-slate-600">
                ¿Tienes dudas? Aquí resolvemos las más comunes.
            </p>
        </div>
        <div className="space-y-4">
          {FAQ_DATA.map((item, index) => (
            <details 
                key={index} 
                className="bg-white p-5 rounded-lg shadow-sm group border border-slate-200/50"
                open={index === 0}
            >
              <summary className="flex justify-between items-center font-semibold text-slate-800 cursor-pointer list-none">
                {item.question}
                <span className="transition-transform duration-300 transform group-open:rotate-180">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </svg>
                </span>
              </summary>
              <div className="mt-3 text-slate-600 prose prose-sm max-w-none">
                <p>{item.answer}</p>
              </div>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
};
