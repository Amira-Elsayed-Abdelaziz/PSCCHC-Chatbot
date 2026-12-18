import { GoogleGenAI } from '@google/genai';
import { createClient } from '@supabase/supabase-js'


/** Ensure the OpenAI API key is available and correctly configured */
if (!import.meta.env.VITE_GEMINI_API_KEY) {
    throw new Error("GEMINI API key is missing or invalid.");
}

export const ai =new GoogleGenAI({ apiKey: import.meta.env.VITE_GEMINI_API_KEY });

/** Supabase config */
const supabasePrivateKey = import.meta.env.VITE_SUPABASE_KEY;
if (!supabasePrivateKey) throw new Error(`SUPABASE_SERVICE_ROLE_KEY is missing or invalid`);
const url = import.meta.env.VITE_SUPABASE_URL;
if (!url) throw new Error(`SUPABASE_URL is missing or invalid`);
export const supabase = createClient(url, supabasePrivateKey );