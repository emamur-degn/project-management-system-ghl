import { NextRequest, NextResponse } from "next/server";

let currentSettings = {
  workspaceName: "Studio workspace",
  workspaceSlug: "studio-workspace",
  timezone: "Asia/Dhaka (GMT+6)",
  defaultProjectView: "Table" as "Table" | "Board",
  fullName: "Emamur Rashid",
  email: "emamur@flowboard.app",
  roleTitle: "Workspace admin",
};

export async function GET() {
  return NextResponse.json({ settings: currentSettings });
}

export async function PUT(request: NextRequest) {
  const body = (await request.json()) as Partial<typeof currentSettings>;
  currentSettings = { ...currentSettings, ...body };
  return NextResponse.json({ settings: currentSettings });
}