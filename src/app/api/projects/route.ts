import { NextRequest, NextResponse } from "next/server";
import { initialProjects, type Project } from "@/data/projectsData";

// Replace with Prisma / PostgreSQL queries in production
const projectsStore: Project[] = [...initialProjects];

export async function GET(request: NextRequest) {
  const q = request.nextUrl.searchParams.get("q")?.trim().toLowerCase() ?? "";

  const data = q
    ? projectsStore.filter((p) =>
        `${p.name} ${p.client}`.toLowerCase().includes(q)
      )
    : projectsStore;

  return NextResponse.json({ projects: data, total: data.length });
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as { name?: string; client?: string };
    const name = body.name?.trim();

    if (!name) {
      return NextResponse.json(
        { error: "Project name is required" },
        { status: 400 }
      );
    }

    const created: Project = {
      id: `${name.toLowerCase().replace(/\s+/g, "-")}-${Date.now()}`,
      name,
      client: body.client?.trim() || "New client",
      description: `Project workspace for ${name}.`,
      progress: 0,
      status: "In progress",
      due: "Not set",
      badgeClass: "bg-blue-100 text-blue-700",
      initials: name
        .split(" ")
        .slice(0, 2)
        .map((w) => w[0]?.toUpperCase() ?? "")
        .join("") || "NP",
      teamCount: 3,
      tasksDone: 0,
      tasksTotal: 8,
    };

    projectsStore.unshift(created);
    return NextResponse.json({ project: created }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }
}