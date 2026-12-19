import { retrieveSimilarDocs } from "./retrieveSimilarDocs.js";
import { getRagPrompt, combineDocuments, contextualizeQuery } from "./utils.js";
import { ANSWERING_MODEL } from "./constants.js";
import { ai } from "./config.js";

// Stores the conversation history across calls to main(query)
const chatHistory = [];

export async function main(query) {
  // 1. Rewrite follow-up questions into standalone search queries using chatHistory
  const standaloneQuery = await contextualizeQuery(
    query,
    chatHistory,
    ai,
    ANSWERING_MODEL
  );

  // 2. Retrieve docs that contain content relevant to the standalone query
  const docs = await retrieveSimilarDocs(standaloneQuery);
  console.log(docs);

  const contextString = combineDocuments(docs);

  // 3. Create a prompt including context docs AND chatHistory
  const prompt = getRagPrompt(contextString, query, chatHistory);

  console.log(`Prompt: ${prompt}`);

  // 4. Send prompt to model to generate response
  const response = await ai.models.generateContent({
    model: ANSWERING_MODEL,
    contents: prompt,
  });

  const answer = response.text;
  console.log(answer);

  // 5. Save the user query and bot response to history for the next turn
  chatHistory.push({ role: "user", text: query });
  chatHistory.push({ role: "assistant", text: answer });

  return answer;
}

// Optional helper to reset memory when starting a new chat session
export function clearChatHistory() {
  chatHistory.length = 0;
}