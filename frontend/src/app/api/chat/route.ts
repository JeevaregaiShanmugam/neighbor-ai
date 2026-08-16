import { NextRequest, NextResponse } from "next/server";
import OpenAI from "openai";

import { searchService } from "@/services/searchService";

const client = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
  baseURL: "https://api.groq.com/openai/v1",
});

export async function POST(req: NextRequest) {
  try {
    const { message } = await req.json();

    // Search local NYC datasets
    const search = await searchService(message);

    console.log("Search Results:", search);

    // No results found
    if (search.results.length === 0) {
      return NextResponse.json({
        text: search.message,
        dataset: search.dataset,
        results: [],
      });
    }

    // Send only first 5 records to the AI
    const topResults = search.results.slice(0, 5);

    const prompt = `
You are NeighborAI, an AI assistant that helps New Yorkers discover civic resources.

The user asked:

"${message}"

The search engine already found these NYC Open Data results:

${JSON.stringify(topResults, null, 2)}

Instructions:

- Respond naturally.
- Maximum 80 words.
- Recommend the best option first.
- Mention there are additional options if applicable.
- Only use the information provided.
- Do not invent addresses, hours or facilities.
`;

    const completion = await client.chat.completions.create({
      model: "llama-3.3-70b-versatile",
      temperature: 0.4,
      messages: [
        {
          role: "system",
          content:
            "You are NeighborAI, a helpful assistant that recommends NYC civic resources using only the supplied search results.",
        },
        {
          role: "user",
          content: prompt,
        },
      ],
    });

    return NextResponse.json({
      text:
        completion.choices[0].message.content ??
        search.message,
      dataset: search.dataset,
      results: search.results,
    });
  } catch (error) {
    console.error("API ERROR:", error);

    return NextResponse.json(
      {
        text: "Something went wrong while generating the AI response.",
        error:
          error instanceof Error
            ? error.message
            : String(error),
        dataset: "unknown",
        results: [],
      },
      {
        status: 500,
      }
    );
  }
}