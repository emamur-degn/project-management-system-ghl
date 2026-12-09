"use client";

import {
  useEffect,
  useMemo,
  useState,
  type FormEvent,
  type ReactNode,
} from "react";
import { useRouter } from "next/navigation";
import {
  Activity,
  ArrowLeft,
  ArrowUpRight,
  Bell,
  CalendarDays,
  ChartNoAxesCombined,
  CheckCircle2,
  ChevronDown,
  CircleHelp,
  Command,
  Eye,
  FolderKanban,
  LayoutDashboard,
  ListTodo,
  Menu,
  MessageSquare,
  MoreHorizontal,
  Plus,
  Search,
  Settings,
  Sparkles,
  Users,
  X,
} from "lucide-react";
import {
  initialProjects,
  type Project,
  type ProjectStatus,
} from "@/data/projectsData";

const STORAGE_KEY = "flowboard_projects_v1";

const navGroups = [
  {
    label: "WORKSPACE",
    items: [
      { name: "Overview", icon: LayoutDashboard, href: "/" },
      { name: "Projects", icon: FolderKanban, count: "12", href: "/projects" },
      { name: "My tasks", icon: ListTodo, count: "8", href: "/my-tasks" },
      { name: "Team", icon: Users, href: "/team" },
      { name: "Calendar", icon: CalendarDays, href: "/calendar" },
      { name: "Messages", icon: MessageSquare, count: "3", href: "/messages" },
    ],
  },
  {
    label: "INSIGHTS",
    items: [
      { name: "Reports", icon: ChartNoAxesCombined, href: "/reports" },
      { name: "Activity", icon: Activity, href: "/activity" },
    ],
  },
];

const statusFilters: ("All" | ProjectStatus)[] = [
  "All",
  "In progress",
  "Completed",
  "At risk",
  "On hold",
];

const badgePalette = [
  "bg-violet-100 text-violet-700",
  "bg-sky-100 text-sky-700",
  "bg-amber-100 text-amber-700",
  "bg-emerald-100 text-emerald-700",
  "bg-rose-100 text-rose-700",
];

export default function ProjectsPage() {
  const router = useRouter();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"All" | ProjectStatus>("All");
  const [viewMode, setViewMode] = useState<"grid" | "table">("grid");
  const [projects, setProjects] = useState<Project[]>(initialProjects);
  const [hydrated, setHydrated] = useState(false);

  // Modals: Create, Single Project Details, Total Projects Overview Drawer/Modal
  const [showCreate, setShowCreate] = useState(false);
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [showTotalOverview, setShowTotalOverview] = useState(false);

  // Create project form state
  const [name, setName] = useState("");
  const [client, setClient] = useState("");
  const [description, setDescription] = useState("");
  const [status, setStatus] = useState<ProjectStatus>("In progress");
  const [progress, setProgress] = useState(0);
  const [due, setDue] = useState("Dec 28, 2026");
  const [teamCount, setTeamCount] = useState(4);
  const [tasksTotal, setTasksTotal] = useState(10);
  const [formError, setFormError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as Project[];
        if (Array.isArray(parsed) && parsed.length > 0) {
          setProjects(
            parsed.map((item) => ({
              ...item,
              description:
                item.description ||
                `Project deliverables and milestone tracking for ${item.name}.`,
            }))
          );
        }
      }
    } catch {
      // Ignore storage read errors
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(projects));
    } catch {
      // Ignore storage write errors
    }
  }, [projects, hydrated]);

  const filteredProjects = useMemo(() => {
    return projects.filter((p) => {
      const matchesStatus =
        statusFilter === "All" ? true : p.status === statusFilter;
      const matchesSearch = `${p.name} ${p.client} ${p.description}`
        .toLowerCase()
        .includes(query.toLowerCase());
      return matchesStatus && matchesSearch;
    });
  }, [projects, query, statusFilter]);

  function showToast(msg: string) {
    setNotice(msg);
    setTimeout(() => setNotice(""), 2600);
  }

  function openCreateModal() {
    setFormError("");
    setName("");
    setClient("");
    setDescription("");
    setStatus("In progress");
    setProgress(0);
    setDue("Dec 28, 2026");
    setTeamCount(4);
    setTasksTotal(10);
    setShowCreate(true);
  }

  function handleAddProject(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    const trimmedName = name.trim();
    const trimmedClient = client.trim();
    const trimmedDesc = description.trim();

    if (!trimmedName) {
      setFormError("Please enter a project name.");
      return;
    }

    const clientLabel = trimmedClient || "General Workspace";
    const initials =
      clientLabel
        .split(/\s+/)
        .slice(0, 2)
        .map((part) => part[0]?.toUpperCase() ?? "")
        .join("") || "PR";

    const clampedProgress =
      status === "Completed" ? 100 : Math.min(100, Math.max(0, progress));
    const safeTasksTotal = Math.max(1, tasksTotal);
    const computedTasksDone = Math.round(
      (clampedProgress / 100) * safeTasksTotal
    );

    const newProject: Project = {
      id: `${trimmedName.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-${Date.now()}`,
      name: trimmedName,
      client: clientLabel,
      description:
        trimmedDesc ||
        `Workspace project for ${trimmedName} (${clientLabel}).`,
      progress: clampedProgress,
      status,
      due: due.trim() || "Not set",
      badgeClass: badgePalette[projects.length % badgePalette.length],
      initials,
      teamCount: Math.max(1, teamCount),
      tasksDone: computedTasksDone,
      tasksTotal: safeTasksTotal,
    };

    setProjects((prev) => [newProject, ...prev]);
    setShowCreate(false);
    setStatusFilter("All");
    showToast(`Added "${trimmedName}" to projects`);
  }

  function handleBumpProgress(id: string) {
    setProjects((prev) =>
      prev.map((p) => {
        if (p.id !== id) return p;
        const nextProgress = Math.min(100, p.progress + 10);
        const nextStatus: ProjectStatus =
          nextProgress === 100 ? "Completed" : p.status;
        const nextDone = Math.min(
          p.tasksTotal,
          Math.round((nextProgress / 100) * p.tasksTotal)
        );
        const updated: Project = {
          ...p,
          progress: nextProgress,
          status: nextStatus,
          tasksDone: nextDone,
        };
        if (selectedProject?.id === id) {
          setSelectedProject(updated);
        }
        return updated;
      })
    );
    showToast("Progress updated (+10%)");
  }

  const completedCount = projects.filter((p) => p.status === "Completed").length;
  const activeCount = projects.filter((p) => p.status === "In progress").length;
  const riskCount = projects.filter((p) => p.status === "At risk").length;

  return (
    <main className="flex w-full min-h-screen bg-[#f8f7fc] text-[#181526] overflow-x-clip">
      {/* SIDEBAR */}
      <aside
        className={`fixed lg:sticky top-0 left-0 z-50 h-dvh lg:h-screen w-[236px] shrink-0 bg-white border-r border-[#ece9f5] flex flex-col justify-between transition-transform duration-200 ${
          mobileOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        }`}
      >
        <div className="p-4 overflow-y-auto space-y-5">
          <div className="flex items-center justify-between px-1">
            <button
              type="button"
              onClick={() => router.push("/")}
              className="flex items-center gap-2.5 text-left"
            >
              <div className="w-8 h-8 rounded-lg bg-[#7c5dfa] text-white flex items-center justify-center">
                <Command size={18} />
              </div>
              <span className="text-[17px] font-bold tracking-tight">
                flowboard
              </span>
            </button>

            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              aria-label="Close sidebar"
              className="lg:hidden p-1.5 rounded-lg text-[#68647a] hover:bg-[#f4f2fa]"
            >
              <X size={18} />
            </button>
          </div>

          <div className="flex items-center justify-between gap-2 px-2.5 py-2 rounded-xl bg-[#f8f7fc] border border-[#ece9f5]">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-7 h-7 rounded-lg bg-[#ede9fe] text-[#7c5dfa] font-semibold text-xs flex items-center justify-center shrink-0">
                S
              </div>
              <div className="min-w-0">
                <strong className="block text-xs font-semibold truncate">
                  Studio workspace
                </strong>
                <small className="block text-[11px] text-[#9693a3]">
                  Free plan
                </small>
              </div>
            </div>
            <ChevronDown size={15} className="text-[#9693a3] shrink-0" />
          </div>

          <div className="space-y-5">
            {navGroups.map((group) => (
              <div key={group.label} className="space-y-1">
                <p className="px-2.5 text-[10px] font-semibold tracking-wider text-[#9693a3] uppercase">
                  {group.label}
                </p>

                {group.items.map((item) => {
                  const Icon = item.icon;
                  const isActive = item.name === "Projects";

                  return (
                    <button
                      key={item.name}
                      type="button"
                      onClick={() => {
                        setMobileOpen(false);
                        router.push(item.href);
                      }}
                      className={`w-full flex items-center justify-between px-2.5 py-2 rounded-xl text-[13px] font-medium transition-colors ${
                        isActive
                          ? "bg-[#f3effe] text-[#7c5dfa]"
                          : "text-[#68647a] hover:bg-[#f8f7fc] hover:text-[#181526]"
                      }`}
                    >
                      <span className="flex items-center gap-2.5 min-w-0">
                        <Icon
                          size={17}
                          className={
                            isActive ? "text-[#7c5dfa]" : "text-[#8e8a9e]"
                          }
                        />
                        <span className="truncate">{item.name}</span>
                      </span>

                      {item.count && (
                        <em
                          className={`not-italic text-[11px] px-1.5 py-0.5 rounded-md font-semibold ${
                            isActive
                              ? "bg-[#7c5dfa] text-white"
                              : "bg-[#f4f2fa] text-[#68647a]"
                          }`}
                        >
                          {item.name === "Projects"
                            ? String(projects.length + 8)
                            : item.count}
                        </em>
                      )}
                    </button>
                  );
                })}
              </div>
            ))}
          </div>
        </div>

        <div className="p-3.5 border-t border-[#ece9f5] space-y-2 bg-white">
          <div className="p-3 rounded-xl bg-gradient-to-br from-[#f6f3ff] to-[#faf9fe] border border-[#e9e3fc] space-y-1.5">
            <div className="w-7 h-7 rounded-lg bg-[#7c5dfa]/12 text-[#7c5dfa] flex items-center justify-center">
              <Sparkles size={15} />
            </div>
            <strong className="block text-xs font-semibold">
              Unlock your team's potential
            </strong>
            <p className="text-[11px] leading-relaxed text-[#68647a]">
              Get more projects, storage and advanced reports.
            </p>
            <button
              type="button"
              onClick={() => showToast("Upgrade options are coming soon.")}
              className="mt-1 inline-flex items-center gap-1 text-xs font-semibold text-[#7c5dfa] hover:underline"
            >
              Explore plans
              <ArrowUpRight size={14} />
            </button>
          </div>

          <button
            type="button"
            onClick={() => showToast("Workspace settings opened.")}
            className="w-full flex items-center gap-2.5 px-2.5 py-1.5 rounded-xl text-xs font-medium text-[#68647a] hover:bg-[#f8f7fc] hover:text-[#181526]"
          >
            <Settings size={16} />
            <span>Settings</span>
          </button>

          <button
            type="button"
            onClick={() => showToast("Help center ready.")}
            className="w-full flex items-center gap-2.5 px-2.5 py-1.5 rounded-xl text-xs font-medium text-[#68647a] hover:bg-[#f8f7fc] hover:text-[#181526]"
          >
            <CircleHelp size={16} />
            <span>Help & support</span>
          </button>

          <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#f1eff8]">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-8 h-8 rounded-full bg-[#7c5dfa] text-white text-xs font-semibold flex items-center justify-center shrink-0">
                EM
              </div>
              <div className="min-w-0">
                <strong className="block text-xs font-semibold truncate">
                  Emamur Rashid
                </strong>
                <small className="block text-[11px] text-[#9693a3] truncate">
                  Workspace admin
                </small>
              </div>
            </div>
            <MoreHorizontal size={18} className="text-[#9693a3] shrink-0" />
          </div>
        </div>
      </aside>

      {mobileOpen && (
        <button
          type="button"
          aria-label="Close menu"
          onClick={() => setMobileOpen(false)}
          className="fixed inset-0 z-40 bg-[#141023]/40 lg:hidden"
        />
      )}

      {/* MAIN PANEL */}
      <section className="flex-1 min-w-0 w-full flex flex-col">
        <header className="sticky top-0 z-30 h-16 w-full bg-white border-b border-[#ece9f5] px-4 sm:px-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open menu"
              className="lg:hidden p-2 rounded-xl border border-[#ece9f5] text-[#68647a] hover:bg-[#f8f7fc]"
            >
              <Menu size={18} />
            </button>

            <button
              type="button"
              onClick={() => router.push("/")}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#68647a] hover:text-[#181526] bg-[#f8f7fc] border border-[#ece9f5] px-2.5 py-1.5 rounded-lg"
            >
              <ArrowLeft size={14} />
              <span className="hidden sm:inline">Overview</span>
            </button>

            <div className="flex items-center gap-2 text-xs sm:text-sm truncate">
              <span className="text-[#9693a3]">Workspace</span>
              <span className="text-[#c5c2d1]">/</span>
              <strong className="font-semibold text-[#181526] truncate">
                Projects
              </strong>
            </div>
          </div>

          <div className="flex items-center gap-2.5 sm:gap-3">
            <label className="hidden sm:flex items-center gap-2 bg-[#f8f7fc] border border-[#ece9f5] focus-within:border-[#7c5dfa] rounded-xl px-3 py-1.5 w-56 md:w-72 transition-colors">
              <Search size={15} className="text-[#9693a3] shrink-0" />
              <input
                placeholder="Search projects, clients, descriptions..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="bg-transparent text-xs text-[#181526] placeholder:text-[#9693a3] focus:outline-none w-full"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery("")}
                  aria-label="Clear search"
                  className="text-[#9693a3] hover:text-[#181526]"
                >
                  <X size={13} />
                </button>
              )}
            </label>

            <button
              type="button"
              aria-label="Notifications"
              onClick={() => showToast("You're all caught up!")}
              className="relative w-9 h-9 rounded-xl bg-[#f8f7fc] border border-[#ece9f5] flex items-center justify-center text-[#68647a] hover:text-[#181526]"
            >
              <Bell size={17} />
              <span className="w-2 h-2 rounded-full bg-[#7c5dfa] absolute top-2 right-2.5" />
            </button>

            <div className="w-9 h-9 rounded-full bg-[#7c5dfa] text-white text-xs font-semibold flex items-center justify-center shrink-0">
              EM
            </div>
          </div>
        </header>

        <div className="w-full max-w-none flex-1 px-4 sm:px-6 py-5 space-y-5">
          {/* HEADER ROW */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <p className="text-[11px] font-semibold tracking-wider text-[#7c5dfa] uppercase">
                STUDIO WORKSPACE · PROJECTS
              </p>
              <h1 className="mt-1 text-2xl sm:text-[28px] font-bold tracking-tight">
                Projects
              </h1>
              <p className="mt-0.5 text-sm text-[#68647a]">
                Click Total projects or any project card to inspect titles, descriptions, and progress.
              </p>
            </div>

            <button
              type="button"
              onClick={openCreateModal}
              className="inline-flex items-center justify-center gap-2 bg-[#7c5dfa] hover:bg-[#6b4ce6] text-white text-sm font-medium px-4 py-2.5 rounded-xl transition-colors shrink-0"
            >
              <Plus size={17} />
              New project
            </button>
          </div>

          {/* SUMMARY CARDS — CLICK TOTAL PROJECTS FOR FULL TITLES & DESCRIPTIONS */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 w-full">
            <SummaryBox
              label="Total projects"
              value={String(projects.length)}
              sub="Click to view all titles & descriptions"
              icon={<FolderKanban size={18} className="text-[#7c5dfa]" />}
              onClick={() => setShowTotalOverview(true)}
              highlight
            />
            <SummaryBox
              label="In progress"
              value={String(activeCount)}
              sub="Actively underway"
              icon={<Activity size={18} className="text-sky-600" />}
              onClick={() => setStatusFilter("In progress")}
            />
            <SummaryBox
              label="Completed"
              value={String(completedCount)}
              sub="Finished deliverables"
              icon={<CheckCircle2 size={18} className="text-emerald-600" />}
              onClick={() => setStatusFilter("Completed")}
            />
            <SummaryBox
              label="At risk"
              value={String(riskCount)}
              sub="Needs review"
              icon={<Users size={18} className="text-amber-600" />}
              onClick={() => setStatusFilter("At risk")}
            />
          </div>

          {/* FILTER BAR */}
          <div className="bg-white rounded-2xl border border-[#ece9f5] p-4 flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-1.5">
              {statusFilters.map((st) => {
                const isSelected = statusFilter === st;
                return (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setStatusFilter(st)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-medium transition-colors ${
                      isSelected
                        ? "bg-[#7c5dfa] text-white"
                        : "bg-[#f8f7fc] text-[#68647a] hover:text-[#181526]"
                    }`}
                  >
                    {st}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center justify-between md:justify-end gap-3">
              <span className="text-xs text-[#9693a3]">
                Showing {filteredProjects.length} of {projects.length}
              </span>

              <div className="inline-flex rounded-xl border border-[#ece9f5] bg-[#f8f7fc] p-0.5 text-xs font-medium">
                <button
                  type="button"
                  onClick={() => setViewMode("grid")}
                  className={`px-3 py-1 rounded-lg transition-colors ${
                    viewMode === "grid"
                      ? "bg-white text-[#181526] shadow-2xs"
                      : "text-[#68647a]"
                  }`}
                >
                  Cards
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode("table")}
                  className={`px-3 py-1 rounded-lg transition-colors ${
                    viewMode === "table"
                      ? "bg-white text-[#181526] shadow-2xs"
                      : "text-[#68647a]"
                  }`}
                >
                  Table
                </button>
              </div>
            </div>
          </div>

          {/* PROJECTS LIST */}
          {filteredProjects.length === 0 ? (
            <div className="bg-white rounded-2xl border border-[#ece9f5] p-10 text-center space-y-3">
              <p className="text-sm font-semibold text-[#181526]">
                No projects match your current filter
              </p>
              <div className="flex items-center justify-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setStatusFilter("All");
                    setQuery("");
                  }}
                  className="px-3.5 py-2 rounded-xl border border-[#ece9f5] text-xs font-semibold text-[#68647a] hover:bg-[#f8f7fc]"
                >
                  Reset filters
                </button>
                <button
                  type="button"
                  onClick={openCreateModal}
                  className="inline-flex items-center gap-1.5 bg-[#7c5dfa] hover:bg-[#6b4ce6] text-white text-xs font-semibold px-4 py-2 rounded-xl"
                >
                  <Plus size={15} />
                  Create a new project
                </button>
              </div>
            </div>
          ) : viewMode === "grid" ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 w-full">
              {filteredProjects.map((project) => (
                <article
                  key={project.id}
                  onClick={() => setSelectedProject(project)}
                  className="bg-white rounded-2xl border border-[#ece9f5] p-5 flex flex-col justify-between gap-4 hover:border-[#7c5dfa]/50 cursor-pointer transition-colors"
                >
                  <div className="space-y-2.5">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <div
                          className={`w-10 h-10 rounded-xl font-semibold text-xs flex items-center justify-center shrink-0 ${project.badgeClass}`}
                        >
                          {project.initials}
                        </div>
                        <div className="min-w-0">
                          <h2 className="text-base font-semibold text-[#181526] truncate">
                            {project.name}
                          </h2>
                          <p className="text-xs text-[#9693a3] truncate">
                            {project.client}
                          </p>
                        </div>
                      </div>

                      <StatusBadge status={project.status} />
                    </div>

                    <p className="text-xs leading-relaxed text-[#68647a] line-clamp-2">
                      {project.description}
                    </p>
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-[#68647a]">Completion</span>
                      <strong className="font-semibold text-[#181526]">
                        {project.progress}%
                      </strong>
                    </div>
                    <div className="w-full h-2.5 rounded-full bg-[#f1eff8] overflow-hidden">
                      <div
                        className="h-full rounded-full bg-[#7c5dfa] transition-all duration-300"
                        style={{ width: `${project.progress}%` }}
                      />
                    </div>
                  </div>

                  <div
                    onClick={(e) => e.stopPropagation()}
                    className="pt-3 border-t border-[#f1eff8] flex flex-wrap items-center justify-between gap-2 text-xs text-[#68647a]"
                  >
                    <div className="flex items-center gap-4">
                      <span>
                        Tasks:{" "}
                        <strong className="text-[#181526]">
                          {project.tasksDone}/{project.tasksTotal}
                        </strong>
                      </span>
                      <span>Due {project.due}</span>
                    </div>

                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() => setSelectedProject(project)}
                        className="inline-flex items-center gap-1 font-medium text-[#68647a] hover:text-[#181526]"
                      >
                        <Eye size={13} />
                        Details
                      </button>
                      <button
                        type="button"
                        onClick={() => handleBumpProgress(project.id)}
                        className="font-semibold text-[#7c5dfa] hover:underline"
                      >
                        +10%
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <section className="bg-white rounded-2xl border border-[#ece9f5] p-5 w-full overflow-x-auto">
              <table className="w-full min-w-[740px] text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#f1eff8] text-[11px] font-semibold uppercase tracking-wider text-[#9693a3]">
                    <th className="py-3 pr-4">PROJECT & DESCRIPTION</th>
                    <th className="py-3 px-4">PROGRESS</th>
                    <th className="py-3 px-4">STATUS</th>
                    <th className="py-3 px-4">DUE DATE</th>
                    <th className="py-3 pl-2 text-right">DETAILS</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#f6f4fc] text-sm">
                  {filteredProjects.map((p) => (
                    <tr
                      key={p.id}
                      onClick={() => setSelectedProject(p)}
                      className="hover:bg-[#faf9fe] cursor-pointer"
                    >
                      <td className="py-3.5 pr-4 max-w-md">
                        <div className="flex items-start gap-3">
                          <div
                            className={`w-9 h-9 rounded-xl font-semibold text-xs flex items-center justify-center shrink-0 mt-0.5 ${p.badgeClass}`}
                          >
                            {p.initials}
                          </div>
                          <div className="min-w-0">
                            <strong className="block font-semibold text-[#181526]">
                              {p.name}
                            </strong>
                            <small className="block text-xs text-[#9693a3]">
                              {p.client}
                            </small>
                            <p className="mt-1 text-xs text-[#68647a] line-clamp-1">
                              {p.description}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-2.5">
                          <div className="w-24 h-2 rounded-full bg-[#f1eff8] overflow-hidden">
                            <div
                              className="h-full rounded-full bg-[#7c5dfa]"
                              style={{ width: `${p.progress}%` }}
                            />
                          </div>
                          <span className="text-xs font-medium text-[#68647a]">
                            {p.progress}%
                          </span>
                        </div>
                      </td>
                      <td className="py-3.5 px-4">
                        <StatusBadge status={p.status} />
                      </td>
                      <td className="py-3.5 px-4 text-xs text-[#68647a]">
                        {p.due}
                      </td>
                      <td
                        className="py-3.5 pl-2 text-right"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <button
                          type="button"
                          onClick={() => setSelectedProject(p)}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-[#7c5dfa] hover:underline"
                        >
                          <Eye size={14} />
                          View
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </section>
          )}

          {/* FOOTER */}
          <footer className="pt-4 border-t border-[#ece9f5] flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[#9693a3]">
            <span>© 2026 Flowboard. All rights reserved.</span>
            <span>
              Made for teams that get things done{" "}
              <span className="text-rose-500">♥</span>
            </span>
          </footer>
        </div>
      </section>

      {/* TOTAL PROJECTS OVERVIEW MODAL (TITLES + DESCRIPTIONS) */}
      {showTotalOverview && (
        <div
          onClick={() => setShowTotalOverview(false)}
          className="fixed inset-0 z-50 bg-[#141023]/45 flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-2xl max-h-[85vh] flex flex-col bg-white rounded-2xl border border-[#ece9f5] shadow-xl overflow-hidden"
          >
            <div className="px-6 py-4 border-b border-[#ece9f5] flex items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold text-[#181526]">
                  All Projects ({projects.length})
                </h2>
                <p className="text-xs text-[#9693a3]">
                  Project titles and descriptions across your workspace
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowTotalOverview(false)}
                aria-label="Close overview"
                className="p-1.5 rounded-lg text-[#9693a3] hover:bg-[#f8f7fc]"
              >
                <X size={18} />
              </button>
            </div>

            <div className="p-6 overflow-y-auto divide-y divide-[#f1eff8] space-y-4">
              {projects.map((item, idx) => (
                <div
                  key={item.id}
                  className={idx > 0 ? "pt-4 flex flex-col gap-2" : "flex flex-col gap-2"}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 className="text-sm font-bold text-[#181526]">
                        {idx + 1}. {item.name}
                      </h3>
                      <p className="text-[11px] text-[#9693a3]">
                        {item.client} · Due {item.due} · {item.progress}% complete
                      </p>
                    </div>
                    <StatusBadge status={item.status} />
                  </div>

                  <p className="text-xs leading-relaxed text-[#68647a] bg-[#f8f7fc] rounded-xl p-3 border border-[#ece9f5]">
                    {item.description}
                  </p>

                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={() => {
                        setShowTotalOverview(false);
                        setSelectedProject(item);
                      }}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-[#7c5dfa] hover:underline"
                    >
                      <Eye size={13} />
                      Open project details
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* SINGLE PROJECT DETAILS MODAL */}
      {selectedProject && (
        <div
          onClick={() => setSelectedProject(null)}
          className="fixed inset-0 z-50 bg-[#141023]/45 flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg bg-white rounded-2xl border border-[#ece9f5] p-6 shadow-xl space-y-5"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <div
                  className={`w-11 h-11 rounded-xl font-bold text-xs flex items-center justify-center shrink-0 ${selectedProject.badgeClass}`}
                >
                  {selectedProject.initials}
                </div>
                <div className="min-w-0">
                  <h2 className="text-lg font-bold text-[#181526] truncate">
                    {selectedProject.name}
                  </h2>
                  <p className="text-xs text-[#9693a3] truncate">
                    {selectedProject.client}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setSelectedProject(null)}
                aria-label="Close project details"
                className="p-1.5 rounded-lg text-[#9693a3] hover:bg-[#f8f7fc]"
              >
                <X size={18} />
              </button>
            </div>

            <div className="space-y-1.5">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-[#9693a3]">
                Description
              </span>
              <p className="text-sm leading-relaxed text-[#68647a] bg-[#f8f7fc] p-3.5 rounded-xl border border-[#ece9f5]">
                {selectedProject.description}
              </p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
              <div className="p-3 rounded-xl bg-[#f8f7fc] border border-[#ece9f5]">
                <span className="block text-[#9693a3]">Status</span>
                <strong className="mt-1 block text-[#181526]">
                  {selectedProject.status}
                </strong>
              </div>
              <div className="p-3 rounded-xl bg-[#f8f7fc] border border-[#ece9f5]">
                <span className="block text-[#9693a3]">Tasks</span>
                <strong className="mt-1 block text-[#181526]">
                  {selectedProject.tasksDone}/{selectedProject.tasksTotal}
                </strong>
              </div>
              <div className="p-3 rounded-xl bg-[#f8f7fc] border border-[#ece9f5]">
                <span className="block text-[#9693a3]">Team</span>
                <strong className="mt-1 block text-[#181526]">
                  {selectedProject.teamCount} members
                </strong>
              </div>
              <div className="p-3 rounded-xl bg-[#f8f7fc] border border-[#ece9f5]">
                <span className="block text-[#9693a3]">Due date</span>
                <strong className="mt-1 block text-[#181526]">
                  {selectedProject.due}
                </strong>
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-[#68647a]">
                  Overall progress
                </span>
                <strong className="font-bold text-[#181526]">
                  {selectedProject.progress}%
                </strong>
              </div>
              <div className="w-full h-2.5 rounded-full bg-[#f1eff8] overflow-hidden">
                <div
                  className="h-full rounded-full bg-[#7c5dfa]"
                  style={{ width: `${selectedProject.progress}%` }}
                />
              </div>
            </div>

            <div className="pt-2 flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => handleBumpProgress(selectedProject.id)}
                className="px-3.5 py-2 rounded-xl bg-[#f3effe] text-[#7c5dfa] hover:bg-[#eae3fd] text-xs font-semibold"
              >
                +10% progress
              </button>

              <button
                type="button"
                onClick={() => setSelectedProject(null)}
                className="px-4 py-2 rounded-xl bg-[#7c5dfa] hover:bg-[#6b4ce6] text-white text-xs font-semibold"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}

      {/* NEW PROJECT FORM MODAL */}
      {showCreate && (
        <div
          onClick={() => setShowCreate(false)}
          className="fixed inset-0 z-50 bg-[#141023]/45 flex items-center justify-center p-4"
        >
          <form
            onSubmit={handleAddProject}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg bg-white rounded-2xl border border-[#ece9f5] p-6 shadow-xl space-y-4"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold text-[#181526]">
                  New project
                </h2>
                <p className="text-xs text-[#9693a3]">
                  Fill in the details below to add a project to your list.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowCreate(false)}
                aria-label="Close form"
                className="p-1.5 rounded-lg text-[#9693a3] hover:bg-[#f8f7fc]"
              >
                <X size={18} />
              </button>
            </div>

            {formError && (
              <div className="px-3.5 py-2.5 rounded-xl bg-rose-50 border border-rose-200 text-xs font-medium text-rose-600">
                {formError}
              </div>
            )}

            <div className="space-y-3.5">
              <label className="block space-y-1 text-xs font-medium text-[#181526]">
                <span>Project name *</span>
                <input
                  type="text"
                  autoFocus
                  required
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    if (formError) setFormError("");
                  }}
                  placeholder="e.g. AI Customer Support Portal"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#e3dff0] text-sm focus:outline-none focus:border-[#7c5dfa]"
                />
              </label>

              <label className="block space-y-1 text-xs font-medium text-[#181526]">
                <span>Description</span>
                <textarea
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Describe the scope, goals, and key deliverables..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#e3dff0] text-sm focus:outline-none focus:border-[#7c5dfa] resize-none"
                />
              </label>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <label className="block space-y-1 text-xs font-medium text-[#181526]">
                  <span>Client / Team</span>
                  <input
                    type="text"
                    value={client}
                    onChange={(e) => setClient(e.target.value)}
                    placeholder="e.g. Acme Corporation"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#e3dff0] text-sm focus:outline-none focus:border-[#7c5dfa]"
                  />
                </label>

                <label className="block space-y-1 text-xs font-medium text-[#181526]">
                  <span>Status</span>
                  <select
                    value={status}
                    onChange={(e) => {
                      const nextStatus = e.target.value as ProjectStatus;
                      setStatus(nextStatus);
                      if (nextStatus === "Completed") setProgress(100);
                    }}
                    className="w-full px-3 py-2.5 rounded-xl border border-[#e3dff0] text-sm bg-white focus:outline-none focus:border-[#7c5dfa]"
                  >
                    <option value="In progress">In progress</option>
                    <option value="Completed">Completed</option>
                    <option value="At risk">At risk</option>
                    <option value="On hold">On hold</option>
                  </select>
                </label>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <label className="block space-y-1 text-xs font-medium text-[#181526]">
                  <span>Progress (%)</span>
                  <input
                    type="number"
                    min={0}
                    max={100}
                    value={progress}
                    onChange={(e) => setProgress(Number(e.target.value))}
                    className="w-full px-3 py-2.5 rounded-xl border border-[#e3dff0] text-sm focus:outline-none focus:border-[#7c5dfa]"
                  />
                </label>

                <label className="block space-y-1 text-xs font-medium text-[#181526]">
                  <span>Team size</span>
                  <input
                    type="number"
                    min={1}
                    max={100}
                    value={teamCount}
                    onChange={(e) => setTeamCount(Number(e.target.value))}
                    className="w-full px-3 py-2.5 rounded-xl border border-[#e3dff0] text-sm focus:outline-none focus:border-[#7c5dfa]"
                  />
                </label>

                <label className="block space-y-1 text-xs font-medium text-[#181526]">
                  <span>Total tasks</span>
                  <input
                    type="number"
                    min={1}
                    max={500}
                    value={tasksTotal}
                    onChange={(e) => setTasksTotal(Number(e.target.value))}
                    className="w-full px-3 py-2.5 rounded-xl border border-[#e3dff0] text-sm focus:outline-none focus:border-[#7c5dfa]"
                  />
                </label>
              </div>

              <label className="block space-y-1 text-xs font-medium text-[#181526]">
                <span>Due date</span>
                <input
                  type="text"
                  value={due}
                  onChange={(e) => setDue(e.target.value)}
                  placeholder="e.g. Dec 28, 2026"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#e3dff0] text-sm focus:outline-none focus:border-[#7c5dfa]"
                />
              </label>
            </div>

            <div className="pt-2 flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setShowCreate(false)}
                className="px-4 py-2 rounded-xl border border-[#ece9f5] text-xs font-semibold text-[#68647a] hover:bg-[#f8f7fc]"
              >
                Cancel
              </button>

              <button
                type="submit"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#7c5dfa] hover:bg-[#6b4ce6] text-white text-xs font-semibold"
              >
                <Plus size={16} />
                Add project
              </button>
            </div>
          </form>
        </div>
      )}

      {/* TOAST */}
      {notice && (
        <div className="fixed bottom-5 right-5 z-50 flex items-center gap-2.5 bg-[#181526] text-white text-xs font-medium px-4 py-3 rounded-xl shadow-lg">
          <CheckCircle2 size={17} className="text-emerald-400 shrink-0" />
          <span>{notice}</span>
          <button
            type="button"
            onClick={() => setNotice("")}
            className="text-white/70 hover:text-white ml-1"
          >
            <X size={15} />
          </button>
        </div>
      )}
    </main>
  );
}

function StatusBadge({ status }: { status: ProjectStatus }) {
  const styles: Record<ProjectStatus, string> = {
    Completed: "bg-emerald-50 text-emerald-700",
    "At risk": "bg-amber-50 text-amber-700",
    "On hold": "bg-slate-100 text-slate-600",
    "In progress": "bg-[#f3effe] text-[#7c5dfa]",
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded-full shrink-0 ${styles[status]}`}
    >
      <span className="w-1.5 h-1.5 rounded-full bg-current" />
      {status}
    </span>
  );
}

function SummaryBox({
  label,
  value,
  sub,
  icon,
  onClick,
  highlight = false,
}: {
  label: string;
  value: string;
  sub: string;
  icon: ReactNode;
  onClick?: () => void;
  highlight?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`text-left bg-white rounded-2xl border p-4 sm:p-5 min-w-0 transition-colors hover:border-[#7c5dfa]/60 ${
        highlight ? "border-[#d8cffc]" : "border-[#ece9f5]"
      }`}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-medium text-[#68647a]">{label}</span>
        <div className="w-9 h-9 rounded-xl bg-[#f8f7fc] flex items-center justify-center shrink-0">
          {icon}
        </div>
      </div>
      <p className="mt-3 text-2xl font-bold tracking-tight text-[#181526]">
        {value}
      </p>
      <p className="mt-1 text-xs text-[#9693a3] truncate">{sub}</p>
    </button>
  );
}