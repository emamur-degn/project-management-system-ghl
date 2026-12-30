import { NextRequest, NextResponse } from "next/server";
import type { MessageThread } from "../route";

// Share a DB/Prisma query here instead of separate in-memory arrays in production
const fallbackThreads: MessageThread[] = [];

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const thread = fallbackThreads.find((t) => t.id === id);

  if (!thread) {
    return NextResponse.json({ error: "Thread not found" }, { status: 404 });
  }

  return NextResponse.json({ thread });
}

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const thread = fallbackThreads.find((t) => t.id === id);

  if (!thread) {
    return NextResponse.json({ error: "Thread not found" }, { status: 404 });
  }

  try {
    const body = (await request.json()) as {
      body?: string;
      senderName?: string;
    };
    const text = body.body?.trim();

    if (!text) {
      return NextResponse.json(
        { error: "Message body is required" },
        { status: 400 }
      );
    }

    const senderName = body.senderName?.trim() || "Emamur Rashid";
    const message = {
      id: `msg-${Date.now()}`,
      senderName,
      senderInitials: senderName
        .split(" ")
        .slice(0, 2)
        .map((p) => p[0]?.toUpperCase() ?? "")
        .join("") || "EM",
      body: text,
      createdAt: "Just now",
    };

    thread.messages.push(message);
    thread.updatedAt = "Just now";

    return NextResponse.json({ message, thread }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }
}