import React, { useState, useEffect, useCallback } from 'react';
import { TESTIMONIALS } from '../constants';

export const Testimonials: React.FC = () => {
  const [currentIndex, setCurrentIndex] = useState(0);

  const nextTestimonial = useCallback(() => {
    setCurrentIndex((prevIndex) => (prevIndex + 1) % TESTIMONIALS.length);
  }, []);

  useEffect(() => {
    const interval = setInterval(nextTestimonial, 5000);
    return () => clearInterval(interval);
  }, [nextTestimonial]);

  return (
    <section className="bg-white py-16 sm:py-24">
      <div className="max-w-5xl mx-auto px-4 text-center">
        <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">Lo que dicen nuestros usuarios</h2>
        <p className="mt-4 max-w-2xl mx-auto text-lg text-slate-600">
          Nos encanta ayudar, y a nuestros usuarios les encanta el resultado.
        </p>
        <div className="mt-12 relative h-64 overflow-hidden">
          {TESTIMONIALS.map((testimonial, index) => (
            <div
              key={index}
              className={`absolute top-0 left-0 w-full h-full transition-opacity duration-1000 ease-in-out flex flex-col items-center justify-center p-4 ${
                index === currentIndex ? 'opacity-100' : 'opacity-0'
              }`}
            >
              <img
                src={testimonial.avatarUrl}
                alt={testimonial.name}
                className="w-20 h-20 rounded-full object-cover shadow-lg mb-4"
                loading="lazy"
              />
              <blockquote className="max-w-2xl mx-auto">
                <p className="text-xl font-medium text-slate-800">"{testimonial.text}"</p>
                <footer className="mt-4">
                  <p className="font-bold text-slate-900">{testimonial.name}</p>
                  <p className="text-slate-500">{testimonial.role}</p>
                </footer>
              </blockquote>
            </div>
          ))}
        </div>
        <div className="flex justify-center space-x-2 mt-4">
          {TESTIMONIALS.map((_, index) => (
            <button
              key={index}
              onClick={() => setCurrentIndex(index)}
              className={`w-2.5 h-2.5 rounded-full transition-colors duration-300 ${
                index === currentIndex ? 'bg-indigo-600' : 'bg-slate-300 hover:bg-slate-400'
              }`}
              aria-label={`Ver testimonio ${index + 1}`}
            />
          ))}
        </div>
      </div>
    </section>
  );
};