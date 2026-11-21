import { NextResponse } from "next/server";

import { prisma } from "@qagela/db";

export const dynamic = "force-dynamic";

const CATEGORIES = ["POLITICS", "ECONOMY", "SPORT", "CULTURE", "WEATHER"] as const;

export async function GET() {
  const markets = await prisma.market
    .findMany({ where: { status: "OPEN" }, orderBy: { closesAt: "asc" } })
    .catch(() => []);

  return NextResponse.json({ markets });
}

// Create a market (admin/ops capability — TODO: add auth gate).
export async function POST(request: Request) {
  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const question = typeof body.question === "string" ? body.question.trim() : "";
  const category = CATEGORIES.includes(body.category as (typeof CATEGORIES)[number])
    ? (body.category as (typeof CATEGORIES)[number])
    : null;
  const closesAt = new Date(typeof body.closesAt === "string" ? body.closesAt : "");
  const yesPriceCents =
    typeof body.yesPriceCents === "number" ? Math.round(body.yesPriceCents) : 50;
  const resolutionSource =
    typeof body.resolutionSource === "string" ? body.resolutionSource : null;

  if (!question) {
    return NextResponse.json({ error: "question is required." }, { status: 400 });
  }
  if (!category) {
    return NextResponse.json(
      { error: `category must be one of: ${CATEGORIES.join(", ")}` },
      { status: 400 }
    );
  }
  if (Number.isNaN(closesAt.getTime())) {
    return NextResponse.json({ error: "closesAt must be a valid date." }, { status: 400 });
  }

  const slug =
    (typeof body.slug === "string" && body.slug.trim()) || slugify(question);
  const yes = Math.min(99, Math.max(1, yesPriceCents));

  const market = await prisma.market.create({
    data: {
      slug,
      question,
      category,
      yesPriceCents: yes,
      noPriceCents: 100 - yes,
      closesAt,
      resolutionSource,
      mechanism: "CLOB",
    },
  });

  return NextResponse.json({ market }, { status: 201 });
}

function slugify(value: string): string {
  const slug = value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "")
    .slice(0, 80);
  return slug || `market-${Date.now()}`;
}