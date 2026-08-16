import OpenAI from "openai";

const client = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
  baseURL: "https://api.groq.com/openai/v1",
});

export type ChatTurn = { role: "user" | "assistant"; content: string };

export type RouterIntent =
  | "library"
  | "park"
  | "restaurant"
  | "healthyStore"
  | "restroom";

export interface RoutedMessage {
  type: "greeting" | "conversation" | "search" | "followup";
  intent: RouterIntent | null;
  searchQuery: string;
  needsLocation: boolean;
  reply: string;
}

const SYSTEM_PROMPT = `You are the intent router for NeighborAI, an assistant that helps New Yorkers find civic resources using official NYC Open Data.

NeighborAI can search exactly these five datasets, identified by these intent keys:
- "library" (libraries, study spots, wifi, books)
- "park" (parks, green space)
- "restaurant" (restaurants, food, dining)
- "healthyStore" (healthy grocery stores)
- "restroom" (public restrooms)

Classify the latest user message into one of these types:
- "greeting": hello/hi/good morning, "who are you", "what can you do", "how does this work"
- "conversation": small talk, thanks, acknowledgements ("cool", "nice", "how are you") that are not a resource request
- "search": a new request for one of the five resource types, optionally with a location
- "followup": a short reply that only makes sense using the conversation history (e.g. answering "Queens" after being asked which borough, or "what about Brooklyn?" after a prior search)

Never invent NYC locations, addresses, or facilities — you only classify intent and, for greeting/conversation, write the reply text. Actual results always come from NeighborAI's own dataset search, never from you.

Respond with ONLY a JSON object, no other text, matching this shape:
{
  "type": "greeting" | "conversation" | "search" | "followup",
  "intent": "library" | "park" | "restaurant" | "healthyStore" | "restroom" | null,
  "location": string,        // borough/neighborhood/landmark if known, else ""
  "needsLocation": boolean,  // true only if intent is a resource type but no location is known from this message or history
  "reply": string            // natural reply for "greeting"/"conversation", or a short clarifying question if needsLocation is true, else ""
}

Examples:
User: "Hi" -> {"type":"greeting","intent":null,"location":"","needsLocation":false,"reply":"Hi! I'm NeighborAI. I can help you find libraries, parks, restaurants, healthy stores, and public restrooms across NYC. Try asking something like \\"Find libraries in Queens.\\""}
User: "Thanks!" -> {"type":"conversation","intent":null,"location":"","needsLocation":false,"reply":"You're welcome! Let me know if you need to find anything else nearby."}
User: "I'm hungry in Manhattan" -> {"type":"search","intent":"restaurant","location":"manhattan","needsLocation":false,"reply":""}
User: "Need somewhere quiet to study" -> {"type":"search","intent":"library","location":"","needsLocation":true,"reply":"Which NYC neighborhood or borough should I search?"}
History: [assistant: "Which borough are you interested in?"], User: "Queens" -> {"type":"followup","intent":"library","location":"queens","needsLocation":false,"reply":""}
History: [assistant found libraries in Queens], User: "What about Brooklyn?" -> {"type":"followup","intent":"library","location":"brooklyn","needsLocation":false,"reply":""}`;

// searchService's keyword parser only strips these literal, space-separated
// words — it doesn't know the "healthyStore" intent key, so the query text
// has to spell out words the parser actually recognizes.
const INTENT_KEYWORDS: Record<RouterIntent, string> = {
  library: "library",
  park: "park",
  restaurant: "restaurant",
  healthyStore: "healthy store",
  restroom: "restroom",
};

function safeParse(raw: string | null): RoutedMessage | null {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw);
    if (typeof parsed.type !== "string") return null;
    const keyword = parsed.intent ? INTENT_KEYWORDS[parsed.intent as RouterIntent] : null;
    return {
      type: parsed.type,
      intent: parsed.intent ?? null,
      searchQuery: [keyword, parsed.location].filter(Boolean).join(" ").trim(),
      needsLocation: Boolean(parsed.needsLocation),
      reply: typeof parsed.reply === "string" ? parsed.reply : "",
    };
  } catch {
    return null;
  }
}

export async function classifyMessage(
  message: string,
  history: ChatTurn[] = []
): Promise<RoutedMessage> {
  const completion = await client.chat.completions.create({
    model: "llama-3.3-70b-versatile",
    temperature: 0.2,
    response_format: { type: "json_object" },
    messages: [
      { role: "system", content: SYSTEM_PROMPT },
      ...history.slice(-6).map((turn) => ({
        role: turn.role,
        content: turn.content,
      })),
      { role: "user", content: message },
    ],
  });

  const parsed = safeParse(completion.choices[0].message.content);

  if (parsed) return parsed;

  return {
    type: "search",
    intent: null,
    searchQuery: message,
    needsLocation: false,
    reply: "",
  };
}
