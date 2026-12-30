import { NextRequest, NextResponse } from "next/server";
import { tasksStore, type TaskItem, type TaskPriority } from "./store";

export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;
  const q = params.get("q")?.trim().toLowerCase() ?? "";
  const project = params.get("project")?.trim().toLowerCase() ?? "";
  const priority = params.get("priority")?.trim().toLowerCase() ?? "";
  const status = params.get("status")?.trim().toLowerCase() ?? "";

  let data = tasksStore;

  if (project) {
    data = data.filter((t) => t.project.toLowerCase().includes(project));
  }

  if (priority && priority !== "all") {
    data = data.filter((t) => t.priority.toLowerCase() === priority);
  }

  if (status === "completed") {
    data = data.filter((t) => t.completed);
  } else if (status === "pending" || status === "open") {
    data = data.filter((t) => !t.completed);
  }

  if (q) {
    data = data.filter((t) =>
      `${t.title} ${t.project} ${t.person}`.toLowerCase().includes(q)
    );
  }

  return NextResponse.json({ tasks: data, total: data.length });
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as {
      title?: string;
      project?: string;
      date?: string;
      priority?: TaskPriority;
      person?: string;
      avatarClass?: string;
    };

    const title = body.title?.trim();
    if (!title) {
      return NextResponse.json(
        { error: "Task title is required" },
        { status: 400 }
      );
    }

    const allowedPriorities: TaskPriority[] = ["High", "Medium", "Low"];
    const priority: TaskPriority = allowedPriorities.includes(
      body.priority as TaskPriority
    )
      ? (body.priority as TaskPriority)
      : "Medium";

    const person = body.person?.trim().toUpperCase().slice(0, 2) || "EM";

    const created: TaskItem = {
      id: `task-${Date.now()}`,
      title,
      project: body.project?.trim() || "General",
      date: body.date?.trim() || "Today",
      priority,
      person,
      avatarClass:
        body.avatarClass?.trim() || "bg-purple-100 text-purple-700",
      completed: false,
    };

    tasksStore.unshift(created);
    return NextResponse.json({ task: created }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }
}