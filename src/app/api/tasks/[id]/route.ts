import { NextRequest, NextResponse } from "next/server";
import { tasksStore, type TaskItem, type TaskPriority } from "../store";


const allowedPriorities: TaskPriority[] = ["High", "Medium", "Low"];

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const task = tasksStore.find((t) => t.id === id);

  if (!task) {
    return NextResponse.json({ error: "Task not found" }, { status: 404 });
  }

  return NextResponse.json({ task });
}

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const idx = tasksStore.findIndex((t) => t.id === id);

  if (idx === -1) {
    return NextResponse.json({ error: "Task not found" }, { status: 404 });
  }

  try {
    const body = (await request.json()) as Partial<
      Pick<TaskItem, "title" | "project" | "date" | "priority" | "person" | "completed">
    >;

    const current = tasksStore[idx];
    const nextPriority =
      body.priority && allowedPriorities.includes(body.priority)
        ? body.priority
        : current.priority;

    const updated: TaskItem = {
      ...current,
      title:
        typeof body.title === "string" && body.title.trim()
          ? body.title.trim()
          : current.title,
      project:
        typeof body.project === "string" && body.project.trim()
          ? body.project.trim()
          : current.project,
      date:
        typeof body.date === "string" && body.date.trim()
          ? body.date.trim()
          : current.date,
      priority: nextPriority,
      person:
        typeof body.person === "string" && body.person.trim()
          ? body.person.trim().toUpperCase().slice(0, 2)
          : current.person,
      completed:
        typeof body.completed === "boolean"
          ? body.completed
          : current.completed,
    };

    tasksStore[idx] = updated;
    return NextResponse.json({ task: updated });
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }
}

export async function DELETE(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const idx = tasksStore.findIndex((t) => t.id === id);

  if (idx === -1) {
    return NextResponse.json({ error: "Task not found" }, { status: 404 });
  }

  const [removed] = tasksStore.splice(idx, 1);
  return NextResponse.json({ deleted: removed.id });
}