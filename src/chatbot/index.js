import {retrieveSimilarDocs} from "./retrieveSimilarDocs.js"
import {getRagPrompt, combineDocuments} from "./utils.js"
import {ANSWERING_MODEL} from "./constants.js"
import {ai} from "./config.js"

export async function main(query){

  // split text into chunks, embed and store into vector db
  //  await ingestDocuments()

  // retrieve docs that contain content relevant to the query
  const docs = await retrieveSimilarDocs(query)
  console.log(docs)

  const contextString = combineDocuments(docs);


  //create a prompt including context docs to send to the model
  const prompt = getRagPrompt(contextString, query)

  console.log(`Prompt: ${prompt}`)

  //send prompt to model to generate response
    const response = await ai.models.generateContent({
    model: ANSWERING_MODEL,
    contents: prompt,
  });

  console.log(response.text);
  return response.text

}
