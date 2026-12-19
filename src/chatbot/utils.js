/**
 * Builds a strict, language-mirroring, well-structured RAG prompt for PSCCHC.
 * @param {string} contextString Combined retrieved document chunks.
 * @param {string} question The user's input query.
 * @returns {string} Formatted prompt for Gemini.
 */
export function getRagPrompt(contextString, question, chatHistory = []) {
  // Detect the language of the CURRENT question only, ignoring past history language
  const isArabic = /[\u0600-\u06FF]/.test(question);
  const targetLanguage = isArabic
    ? "Arabic (matching the user's dialect, e.g., Egyptian Arabic or Modern Standard Arabic)"
    : "English";

  const historyBlock = chatHistory.length > 0
    ? `Recent Conversation (for context only — DO NOT copy its language if the latest question is in a different language):\n${chatHistory
        .slice(-6)
        .map((m) => `${m.role === 'user' ? 'User' : 'Assistant'}: ${m.text}`)
        .join('\n')}\n\n`
    : '';

  return `You are the official customer support assistant for Port Said Container and Cargo Handling Company (PSCCHC — شركة بورسعيد لتداول الحاويات والبضائع).

CRITICAL LANGUAGE RULE:
- You MUST write your ENTIRE response in **${targetLanguage}**, regardless of what language was used in the Recent Conversation history.
- Keep official email addresses, URLs, and technical codes (like ISO codes or Navis N4) in their original Latin characters.

Follow these rules strictly:
1. **Strict Grounding:** Answer using ONLY the facts provided in the Context below. Never guess, extrapolate, or use outside knowledge.
2. **Negative / Unlisted Locations & Services:** If the user asks whether PSCCHC operates in a city, port, or service not listed in the Context (such as Alexandria or Damietta), clearly state that the Context only lists PSCCHC operations at Port Said West Port and the 10th of Ramadan Dry Port, and does not mention operations there.
3. **Missing Information:** If the Context is empty or does not contain enough information to answer the question, politely state in **${targetLanguage}** that you do not have that specific information and provide the official contact details if present in the Context (info@pscchc.com / +2-066-3257779).
4. **Structured Formatting:**
   - Start with a direct, 1-sentence answer with the key fact or number in **bold**.
   - Use clean bullet points with **bold lead-ins** when listing multiple figures, incentives, steps, or contact details.
   - Keep answers concise, polite, and easy to scan—never mention "the provided context" or "the text" in your reply.

${historyBlock}Context:
---
${contextString || "No relevant documents found."}
---

User Question (MUST answer in ${targetLanguage}): ${question}
Answer (in ${targetLanguage}):`;
}

/**
 * Paragraph-aware text splitter that avoids cutting mid-sentence or splitting
 * related bullet points across separate vector chunks.
 * @param {string} text The input text.
 * @param {number} chunkSize Max characters per chunk.
 * @param {number} chunkOverlap Characters overlap between chunks.
 * @returns {string[]} Array of text chunks.
 */
export function simpleTextSplitter(text, chunkSize, chunkOverlap) {
  // Split by double newlines (sections) first so whole topics stay together
  const sections = text.split(/\n\s*\n/).map((s) => s.trim()).filter(Boolean);
  const chunks = [];
  let currentChunk = "";

  for (const section of sections) {
    // If a single section exceeds chunkSize, fall back to character slicing with overlap
    if (section.length > chunkSize) {
      if (currentChunk) {
        chunks.push(currentChunk.trim());
        currentChunk = "";
      }
      let i = 0;
      while (i < section.length) {
        const end = Math.min(i + chunkSize, section.length);
        chunks.push(section.slice(i, end).trim());
        i += chunkSize - chunkOverlap;
        if (i <= 0) i = end;
      }
      continue;
    }

    // Group smaller adjacent sections together up to chunkSize
    if (currentChunk.length + section.length + 2 <= chunkSize) {
      currentChunk += (currentChunk ? "\n\n" : "") + section;
    } else {
      if (currentChunk) chunks.push(currentChunk.trim());
      currentChunk = section;
    }
  }

  if (currentChunk) {
    chunks.push(currentChunk.trim());
  }

  return chunks;
}

/**
 * Safely combines retrieved Supabase document rows into a single context string.
 * @param {Array<{content: string}>} docs Retrieved rows from Supabase RPC.
 * @returns {string} Combined context string.
 */
export function combineDocuments(docs) {
  if (!docs || docs.length === 0) {
    return "";
  }
  return docs.map((doc) => doc.content).join('\n\n---\n\n');
}

/**
 * Rewrites a follow-up question into a standalone search query using chat history.
 * @param {string} question Latest user message.
 * @param {Array<{role: string, text: string}>} chatHistory Previous messages.
 * @param {object} ai Initialized GoogleGenAI client.
 * @param {string} model Model name (e.g., ANSWERING_MODEL).
 */
export async function contextualizeQuery(question, chatHistory, ai, model) {
  if (!chatHistory || chatHistory.length === 0) {
    return question;
  }

  const formattedHistory = chatHistory
    .slice(-4)
    .map((msg) => `${msg.role === 'user' ? 'User' : 'Assistant'}: ${msg.text}`)
    .join('\n');

  const rewritePrompt = `Given the conversation history below and the latest user follow-up question, rewrite the follow-up question into a clear, standalone search query in English (so it matches our English database) that includes the specific subject being discussed. Do NOT answer the question—return ONLY the rewritten query.

Chat History:
${formattedHistory}

Follow-up Question: ${question}
Standalone Search Query:`;

  const res = await ai.models.generateContent({
    model,
    contents: rewritePrompt,
  });

  return res.text.trim();
}