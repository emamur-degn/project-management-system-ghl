export type ProjectStatus = "In progress" | "Completed" | "At risk" | "On hold";

export type Project = {
  id: string;
  name: string;
  client: string;
  description: string;
  progress: number;
  status: ProjectStatus;
  due: string;
  badgeClass: string;
  initials: string;
  teamCount: number;
  tasksDone: number;
  tasksTotal: number;
};

export const initialProjects: Project[] = [
  {
    id: "website-redesign",
    name: "Website redesign",
    client: "Acme Corporation",
    description:
      "Complete overhaul of the marketing site, landing pages, and design system with responsive Tailwind components.",
    progress: 78,
    status: "In progress",
    due: "Dec 12, 2026",
    badgeClass: "bg-violet-100 text-violet-700",
    initials: "AC",
    teamCount: 6,
    tasksDone: 14,
    tasksTotal: 18,
  },
  {
    id: "mobile-banking-app",
    name: "Mobile banking app",
    client: "Finova",
    description:
      "Instant transfers, biometric login flow, and real-time spending notifications for iOS and Android users.",
    progress: 46,
    status: "In progress",
    due: "Dec 18, 2026",
    badgeClass: "bg-sky-100 text-sky-700",
    initials: "FN",
    teamCount: 8,
    tasksDone: 11,
    tasksTotal: 24,
  },
  {
    id: "brand-identity",
    name: "Brand identity",
    client: "Northstar Studio",
    description:
      "Logo suite, typography scale, color tokens, and brand guidelines manual delivered for studio-wide adoption.",
    progress: 100,
    status: "Completed",
    due: "Nov 24, 2026",
    badgeClass: "bg-amber-100 text-amber-700",
    initials: "NS",
    teamCount: 4,
    tasksDone: 12,
    tasksTotal: 12,
  },
  {
    id: "analytics-platform",
    name: "Analytics platform",
    client: "Vertex Labs",
    description:
      "Real-time event ingestion pipeline, custom funnel charts, and workspace reporting dashboards.",
    progress: 31,
    status: "At risk",
    due: "Dec 22, 2026",
    badgeClass: "bg-emerald-100 text-emerald-700",
    initials: "VL",
    teamCount: 5,
    tasksDone: 7,
    tasksTotal: 22,
  },
];