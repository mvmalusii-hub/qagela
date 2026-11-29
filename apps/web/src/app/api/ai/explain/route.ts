import { NextResponse } from "next/server";

import { AiGatewayError, explainMarket } from "@/lib/ai";

export const dynamic = "force-dynamic";

// POST /api/ai/explain — server-side AI explainer for a market question.
//
// Body: { question: string, price?: number }
// Returns: { summary, model, disclaimer, usage }
// The summary is an honest, simulation-only explanation (2-3 sentences) and
// is not financial advice.
export async function POST(request: Request) {
  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const question = typeof body.question === "string" ? body.question.trim() : "";
  if (!question) {
    return NextResponse.json({ error: "question is required." }, { status: 400 });
  }
  if (question.length > 500) {
    return NextResponse.json(
      { error: "question must be at most 500 characters." },
      { status: 400 },
    );
  }

  const price =
    typeof body.price === "number" && Number.isFinite(body.price)
      ? body.price
      : undefined;
  if (price !== undefined && (price < 0 || price > 100)) {
    return NextResponse.json(
      { error: "price must be between 0 and 100." },
      { status: 400 },
    );
  }

  try {
    const result = await explainMarket({ question, price });

    return NextResponse.json({
      summary: result.summary,
      model: result.model,
      disclaimer:
        "Simulation only — this AI summary is illustrative, not financial advice.",
      usage: result.usage,
    });
  } catch (error) {
    if (error instanceof AiGatewayError) {
      return NextResponse.json(
        { error: error.message },
        { status: error.status },
      );
    }
    return NextResponse.json(
      { error: "Unexpected error while generating explanation." },
      { status: 500 },
    );
  }
}
