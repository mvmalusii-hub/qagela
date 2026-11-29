// Server-side AI explainer backed by the Neon AI Gateway.
//
// The gateway is OpenAI-compatible: POST {NEON_AI_GATEWAY_BASE_URL}/v1/chat/completions
// with `Authorization: Bearer NEON_AI_GATEWAY_TOKEN` and a catalog model id.
// Both vars come from the monorepo root .env (loaded by next.config.ts).
//
// SERVER ONLY: this module reads NEON_AI_GATEWAY_TOKEN, which must never be
// exposed to the client. Only import it from route handlers / server components.

export const AI_MODEL = process.env.AI_MODEL ?? "claude-haiku-4-5";

export type AiUsage = {
  promptTokens: number | null;
  completionTokens: number | null;
  totalTokens: number | null;
};

export type AiExplainResult = {
  /** 2-3 sentence, simulation-only explanation. Not financial advice. */
  summary: string;
  model: string;
  usage: AiUsage;
};

export class AiGatewayError extends Error {
  readonly status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = "AiGatewayError";
    this.status = status;
  }
}

type ChatCompletionResponse = {
  model?: string;
  choices?: Array<{ message?: { content?: string | null } }>;
  usage?: {
    prompt_tokens?: number;
    completion_tokens?: number;
    total_tokens?: number;
  };
  error?: { message?: string };
};

const SYSTEM_PROMPT = [
  "You explain prediction-market questions for Qagela, a simulation-only demo.",
  "Write exactly 2-3 sentences summarizing what the question is asking and what a",
  "price near the given level would imply in plain language.",
  "Be honest: this is a simulation only, prices are hypothetical, and nothing here",
  "is financial advice or a recommendation to buy or sell anything.",
  "Do not predict outcomes with certainty; note uncertainty where relevant.",
].join(" ");

/**
 * Explain a market question (optionally with a current price) via the
 * Neon AI Gateway. Returns structured text plus the model's usage counts.
 */
export async function explainMarket(input: {
  question: string;
  price?: number;
}): Promise<AiExplainResult> {
  const baseUrl = process.env.NEON_AI_GATEWAY_BASE_URL;
  const token = process.env.NEON_AI_GATEWAY_TOKEN;

  if (!baseUrl || !token) {
    throw new AiGatewayError(
      "AI gateway is not configured (NEON_AI_GATEWAY_BASE_URL / NEON_AI_GATEWAY_TOKEN missing).",
      503,
    );
  }

  const priceLine =
    typeof input.price === "number" && Number.isFinite(input.price)
      ? `\nCurrent price: ${input.price}%`
      : "\nCurrent price: not provided";

  const response = await fetch(`${baseUrl.replace(/\/$/, "")}/v1/chat/completions`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: AI_MODEL,
      messages: [
        { role: "system", content: SYSTEM_PROMPT },
        {
          role: "user",
          content: `Market question: ${input.question}${priceLine}\n\nGive your 2-3 sentence summary.`,
        },
      ],
      temperature: 0.3,
      max_tokens: 300,
    }),
  });

  const data = (await response.json().catch(() => null)) as
    | ChatCompletionResponse
    | null;

  if (!response.ok) {
    throw new AiGatewayError(
      data?.error?.message ??
        `AI gateway request failed (${response.status}).`,
      response.status >= 400 && response.status < 500 ? 502 : 502,
    );
  }

  const summary = data?.choices?.[0]?.message?.content?.trim();
  if (!summary) {
    throw new AiGatewayError("AI gateway returned an empty response.", 502);
  }

  return {
    summary,
    model: data?.model ?? AI_MODEL,
    usage: {
      promptTokens: data?.usage?.prompt_tokens ?? null,
      completionTokens: data?.usage?.completion_tokens ?? null,
      totalTokens: data?.usage?.total_tokens ?? null,
    },
  };
}
