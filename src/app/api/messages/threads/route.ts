import { NextRequest, NextResponse } from "next/server";

export type ThreadMessage = {
  id: string;
  senderName: string;
  senderInitials: string;
  body: string;
  createdAt: string;
};

export type MessageThread = {
  id: string;
  title: string;
  type: "direct" | "channel";
  project: string;
  unreadCount: number;
  updatedAt: string;
  participants: string[];
  messages: ThreadMessage[];
};

const threadsStore: MessageThread[] = [
  {
    id: "thread-design-sync",
    title: "Website redesign sync",
    type: "channel",
    project: "Website redesign",
    unreadCount: 2,
    updatedAt: "10m ago",
    participants: ["Emamur Rashid", "Jordan", "Amina"],
    messages: [
      {
        id: "msg-1",
        senderName: "Jordan",
        senderInitials: "JD",
        body: "Uploaded the updated hero wireframes for review.",
        createdAt: "Today, 09:42 AM",
      },
      {
        id: "msg-2",
        senderName: "Amina",
        senderInitials: "AM",
        body: "Mobile spacing looks good—ready for QA sign-off.",
        createdAt: "Today, 10:15 AM",
      },
    ],
  },
  {
    id: "thread-emamur-rachel",
    title: "Rachel Lindqvist",
    type: "direct",
    project: "Analytics platform",
    unreadCount: 1,
    updatedAt: "1h ago",
    participants: ["Emamur Rashid", "Rachel"],
    messages: [
      {
        id: "msg-3",
        senderName: "Rachel",
        senderInitials: "RL",
        body: "API integration tests passed on staging.",
        createdAt: "Today, 09:10 AM",
      },
    ],
  },
  {
    id: "thread-release-notes",
    title: "Release & QA",
    type: "channel",
    project: "Mobile banking app",
    unreadCount: 0,
    updatedAt: "Yesterday",
    participants: ["Emamur Rashid", "Sami"],
    messages: [
      {
        id: "msg-4",
        senderName: "Sami",
        senderInitials: "SK",
        body: "Payment flow checklist is complete.",
        createdAt: "Yesterday, 05:30 PM",
      },
    ],
  },
];

export async function GET(request: NextRequest) {
  const q = request.nextUrl.searchParams.get("q")?.trim().toLowerCase() ?? "";
  const type = request.nextUrl.searchParams.get("type")?.trim().toLowerCase() ?? "";

  let data = threadsStore;

  if (type === "direct" || type === "channel") {
    data = data.filter((t) => t.type === type);
  }

  if (q) {
    data = data.filter((t) => {
      const lastMsg = t.messages[t.messages.length - 1]?.body ?? "";
      return `${t.title} ${t.project} ${lastMsg}`.toLowerCase().includes(q);
    });
  }

  return NextResponse.json({ threads: data, total: data.length });
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as {
      title?: string;
      type?: "direct" | "channel";
      project?: string;
      participants?: string[];
      initialMessage?: string;
      senderName?: string;
    };

    const title = body.title?.trim();
    if (!title) {
      return NextResponse.json(
        { error: "Thread title is required" },
        { status: 400 }
      );
    }

    const threadType: "direct" | "channel" =
      body.type === "direct" ? "direct" : "channel";
    const senderName = body.senderName?.trim() || "Emamur Rashid";
    const initialText = body.initialMessage?.trim();

    const created: MessageThread = {
      id: `thread-${Date.now()}`,
      title,
      type: threadType,
      project: body.project?.trim() || "General",
      unreadCount: 0,
      updatedAt: "Just now",
      participants:
        body.participants && body.participants.length > 0
          ? body.participants
          : [senderName],
      messages: initialText
        ? [
            {
              id: `msg-${Date.now()}`,
              senderName,
              senderInitials: senderName
                .split(" ")
                .slice(0, 2)
                .map((p) => p[0]?.toUpperCase() ?? "")
                .join("") || "EM",
              body: initialText,
              createdAt: "Just now",
            },
          ]
        : [],
    };

    threadsStore.unshift(created);
    return NextResponse.json({ thread: created }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }
}