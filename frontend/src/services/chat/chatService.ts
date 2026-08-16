export interface ChatResponse {
  text: string;
  dataset: string;
  results: any[];
}

export interface RoutedMessage {
  type: "greeting" | "conversation" | "search" | "followup";
  intent: string | null;
  searchQuery: string;
  needsLocation: boolean;
  reply: string;
}

export type ChatTurn = { role: "user" | "assistant"; content: string };

export async function classifyIntent(
  message: string,
  history: ChatTurn[]
): Promise<RoutedMessage> {
  try {
    const response = await fetch("/api/intent", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ message, history }),
    });

    if (!response.ok) throw new Error("Failed to classify intent");

    return response.json();
  } catch {
    return {
      type: "search",
      intent: null,
      searchQuery: message,
      needsLocation: false,
      reply: "",
    };
  }
}

export async function sendMessage(
  message: string
): Promise<ChatResponse> {
  const response = await fetch("/api/chat", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      message,
    }),
  });

  if (!response.ok) {
    throw new Error("Failed to get AI response");
  }

  return response.json();
}