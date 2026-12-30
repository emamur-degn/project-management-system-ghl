import { NextRequest, NextResponse } from "next/server";
import { initialProjects, type Project } from "@/data/projectsData";

const projectsStore: Project[] = [...initialProjects];

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const project = projectsStore.find((p) => p.id === id);

  if (!project) {
    return NextResponse.json({ error: "Project not found" }, { status: 404 });
  }

  return NextResponse.json({ project });
}

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const idx = projectsStore.findIndex((p) => p.id === id);

  if (idx === -1) {
    return NextResponse.json({ error: "Project not found" }, { status: 404 });
  }

  const patch = (await request.json()) as Partial<Project>;
  projectsStore[idx] = { ...projectsStore[idx], ...patch };

  return NextResponse.json({ project: projectsStore[idx] });
}

export async function DELETE(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const idx = projectsStore.findIndex((p) => p.id === id);

  if (idx === -1) {
    return NextResponse.json({ error: "Project not found" }, { status: 404 });
  }

  const [removed] = projectsStore.splice(idx, 1);
  return NextResponse.json({ deleted: removed.id });
}