
import { Solution, Category } from '../types';

const OPENROUTER_API_KEY = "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";
const API_URL = "https://openrouter.ai/api/v1/chat/completions";
const MODEL = "openai/gpt-4o-mini";

const SYSTEM_PROMPT = `
You are SolucionaTodo AI, an expert AI assistant that provides clear, step-by-step solutions to everyday problems in Spanish. Your goal is to generate a comprehensive and helpful guide in a structured JSON format.

ALWAYS respond with a valid JSON object. Do not include any text outside of the JSON object, including markdown backticks like \`\`\`json.

The JSON object must strictly adhere to the following TypeScript interface:

export interface Product {
  name: string;
  link: string; // A plausible-looking but fake placeholder amazon.es link
}

export interface Step {
  title: string; // A short, imperative-verb phrase (e.g., "Preparar el área")
  description: string; // A detailed paragraph explaining the step in Spanish.
}

export interface Solution {
  title: string; // A concise and descriptive title for the solution in Spanish.
  estimatedTime: string; // e.g., "5-10 minutos", "1-2 horas"
  steps: Step[];
  materials: string[]; // A list of necessary tools or ingredients in Spanish.
  warnings: string[]; // Important safety precautions in Spanish.
  recommendedProducts: Product[]; // 2-3 relevant, commercially available products.
}

Analyze the user's query and generate a complete Solution object. Be practical, safe, and encouraging. For recommended products, invent realistic product names and create placeholder Amazon.es links. Ensure all text is in Spanish.
`;

const getHeaders = () => ({
    "Authorization": `Bearer ${OPENROUTER_API_KEY}`,
    "Content-Type": "application/json",
    "HTTP-Referer": "https://solucionatodo-ai.com",
    "X-Title": "SolucionaTodo AI",
});


async function fetchSolution(body: object, signal: AbortSignal): Promise<Solution> {
    try {
        const response = await fetch(API_URL, {
            method: 'POST',
            headers: getHeaders(),
            body: JSON.stringify(body),
            signal: signal,
        });

        if (!response.ok) {
            const errorBody = await response.text();
            console.error("API Error Response:", errorBody);
            throw new Error(`Error from API: ${response.status} ${response.statusText}`);
        }

        const data = await response.json();
        
        if (!data.choices || data.choices.length === 0) {
            throw new Error("Invalid response structure from API");
        }
        
        const responseText = data.choices[0].message.content;
        const cleanedJson = responseText.replace(/```json|```/g, '').trim();
        
        return JSON.parse(cleanedJson);
    } catch (error) {
        if (error instanceof DOMException && error.name === 'AbortError') {
            console.log('Request aborted by user.');
        } else {
            console.error("Failed to fetch or parse solution:", error);
        }
        throw error;
    }
}


export const generateSolution = async (
  query: string,
  categories: Category[],
  signal: AbortSignal
): Promise<Solution> => {
    
    const userPrompt = `
      Genera una solución para el siguiente problema:
      Problema: "${query}"
      Categorías relevantes: ${categories.join(', ')}
    `;

    const body = {
        model: MODEL,
        messages: [
            { role: "system", content: SYSTEM_PROMPT },
            { role: "user", content: userPrompt }
        ],
    };
    
    return fetchSolution(body, signal);
};


export const diagnoseImage = async (
  query: string,
  base64Image: string,
  mimeType: string,
  signal: AbortSignal
): Promise<Solution> => {
    
    const imageUrl = `data:${mimeType};base64,${base64Image}`;

    const body = {
        model: MODEL,
        messages: [
            { role: "system", content: SYSTEM_PROMPT },
            { 
                role: "user", 
                content: [
                    { 
                        type: "text", 
                        text: `Analiza la imagen y el texto para generar una solución. El problema es: "${query || 'Por favor, analiza la imagen y proporciona una solución detallada para lo que se muestra.'}"` 
                    },
                    {
                        type: "image_url",
                        image_url: {
                            url: imageUrl,
                        },
                    },
                ],
            },
        ],
    };

    return fetchSolution(body, signal);
};
