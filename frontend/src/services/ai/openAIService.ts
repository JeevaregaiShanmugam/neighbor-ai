import OpenAI from "openai";

const client = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
  dangerouslyAllowBrowser: true,
});

export async function generateSummary(
  query: string,
  results: any[]
) {
  if (results.length === 0) {
    return "I couldn't find any matching NYC resources.";
  }

  const prompt = `
The user asked:

"${query}"

These are the search results:

${JSON.stringify(results.slice(0,5),null,2)}

Write a friendly response in under 80 words.
`;

  const completion = await client.chat.completions.create({
    model: "gpt-4.1-mini",
    messages: [
      {
        role: "user",
        content: prompt,
      },
    ],
  });

  return completion.choices[0].message.content;
}