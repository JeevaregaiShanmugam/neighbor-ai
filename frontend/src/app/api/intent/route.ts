import { NextRequest, NextResponse } from "next/server";

import { classifyMessage, type ChatTurn } from "@/services/ai/intentRouter";

export async function POST(req: NextRequest) {
  const { message, history } = await req.json();

  try {
    const routed = await classifyMessage(message, (history ?? []) as ChatTurn[]);
    return NextResponse.json(routed);
  } catch (error) {
    console.error("INTENT ROUTER ERROR:", error);

    // Fail safe: forward the raw message straight to search so the app
    // keeps working even if the LLM router is unavailable.
    return NextResponse.json({
      type: "search",
      intent: null,
      searchQuery: message,
      needsLocation: false,
      reply: "",
    });
  }
}
