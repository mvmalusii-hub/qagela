import { NextResponse } from "next/server";

import { prisma, Prisma } from "@qagela/db";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(request: Request) {
  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const { email, name } = (body ?? {}) as {
    email?: unknown;
    name?: unknown;
  };

  const normalizedEmail =
    typeof email === "string" ? email.trim().toLowerCase() : "";
  const normalizedName =
    typeof name === "string" && name.trim() ? name.trim() : null;

  if (!EMAIL_RE.test(normalizedEmail)) {
    return NextResponse.json(
      { error: "A valid email address is required." },
      { status: 400 }
    );
  }

  try {
    const entry = await prisma.waitlistEntry.create({
      data: { email: normalizedEmail, name: normalizedName, source: "web" },
    });

    return NextResponse.json(
      { message: "You're on the list!", id: entry.id },
      { status: 201 }
    );
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      return NextResponse.json(
        { error: "This email is already on the waitlist." },
        { status: 409 }
      );
    }

    console.error("Failed to create waitlist entry", error);
    return NextResponse.json(
      { error: "Failed to join the waitlist. Please try again." },
      { status: 500 }
    );
  }
}