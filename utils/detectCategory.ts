
import { Category, CategoryConfidence } from "../types";
import { CATEGORIES } from '../constants';

const KEYWORD_MAP: Record<Category, string[]> = {
    Manchas: ["mancha", "aceite", "vino", "sangre", "tinta", "limpiar", "quitar", "grasa", "sudar", "oxido", "chicle"],
    Cocina: ["receta", "ingrediente", "horno", "sarten", "cocinar", "comida", "postre", "pizza", "lentejas", "aguacate"],
    Mascotas: ["perro", "gato", "jaula", "ladrido", "pulga", "mascota", "cachorro", "animal", "maulla", "garrapata", "entrenar"],
    Plantas: ["hojas", "regar", "suculenta", "plaga", "amarill", "planta", "jardin", "maceta", "cochinilla", "pulgon", "orquidea", "florece"],
    Tecnología: ["carga", "pantalla", "wifi", "lag", "actualiz", "internet", "ordenador", "movil", "enciende", "lento", "bateria", "impresora"],
    Salud: ["dolor", "fiebre", "consulta", "medic", "analgesico", "tos", "remedio", "ansiedad", "dormir", "estres", "dieta", "ejercicio"],
    Reparaciones: ["fuga", "tuberia", "atorado", "soldar", "rayon", "arreglar", "roto", "funciona", "gotea", "reparar", "cisterna", "enchufe"],
    Otro: [],
};

// simple normalizer
function normalize(s: string): string {
  return s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
}

export const detectCategories = (query: string): CategoryConfidence[] => {
  if (!query.trim()) return [];

  const q = normalize(query);
  const tokens = q.split(/\W+/).filter(Boolean);
  const scores: Partial<Record<Category, number>> = {};
  const reasons: Partial<Record<Category, Set<string>>> = {};

  // rule-based scoring
  for (const token of tokens) {
    for (const cat of CATEGORIES) {
        if (cat === 'Otro') continue;

        for (const kw of KEYWORD_MAP[cat]) {
            if (token.includes(kw)) {
                scores[cat] = (scores[cat] || 0) + (kw.length / 5); // weight by length
                if (!reasons[cat]) reasons[cat] = new Set();
                reasons[cat]?.add(kw);
            }
        }
    }
  }
  
  // normalize to percentage-ish
  const entries = Object.entries(scores).map(([category, s]) => ({ category: category as Category, score: s as number }));
  if (entries.length === 0) return [];
  
  const maxScore = Math.max(...entries.map(e => e.score));

  const results = entries
    .map(e => ({
      ...e,
      score: Math.min(100, Math.round((e.score / maxScore) * 100)),
      reason: Array.from(reasons[e.category] || []).slice(0, 3).join(", ")
    }))
    .sort((a, b) => b.score - a.score)
    .filter(c => c.score > 20); // Threshold to reduce noise

  return results;
};