"use client";

import { useMemo, useState, type FormEvent, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import {
  Activity,
  ArrowDownRight,
  ArrowUpRight,
  Bell,
  ChartNoAxesCombined,
  Check,
  CheckCircle2,
  ChevronDown,
  CircleHelp,
  Clock3,
  Command,
  FileCheck2,
  FolderKanban,
  LayoutDashboard,
  ListTodo,
  Menu,
  MessageSquare,
  MoreHorizontal,
  Plus,
  Search,
  Settings,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Users,
  X,
} from "lucide-react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { initialProjects, type Project } from "@/data/projectsData";

const trend = [
  { month: "Jun", completed: 18, created: 12 },
  { month: "Jul", completed: 24, created: 18 },
  { month: "Aug", completed: 21, created: 16 },
  { month: "Sep", completed: 32, created: 23 },
  { month: "Oct", completed: 28, created: 20 },
  { month: "Nov", completed: 39, created: 27 },
];

const workloadData = [
  { name: "Mon", value: 7 },
  { name: "Tue", value: 10 },
  { name: "Wed", value: 6 },
  { name: "Thu", value: 9 },
  { name: "Fri", value: 5 },
  { name: "Sat", value: 3 },
  { name: "Sun", value: 2 },
];

const tasks = [
  {
    title: "Review homepage wireframes",
    project: "Website redesign",
    date: "Today",
    priority: "High",
    person: "JD",
    avatarClass: "bg-purple-100 text-purple-700",
  },
  {
    title: "Update payment flow",
    project: "Mobile banking app",
    date: "Today",
    priority: "Medium",
    person: "AM",
    avatarClass: "bg-blue-100 text-blue-700",
  },
  {
    title: "Prepare brand guidelines",
    project: "Brand identity",
    date: "Tomorrow",
    priority: "Low",
    person: "SK",
    avatarClass: "bg-orange-100 text-orange-700",
  },
  {
    title: "API integration testing",
    project: "Analytics platform",
    date: "Nov 30",
    priority: "High",
    person: "RL",
    avatarClass: "bg-emerald-100 text-emerald-700",
  },
];

const navGroups = [
  {
    label: "WORKSPACE",
    items: [
      { name: "Overview", icon: LayoutDashboard, href: "/" },
      { name: "Projects", icon: FolderKanban, count: "12", href: "/projects" },
      { name: "My tasks", icon: ListTodo, count: "8", href: "/my-tasks" },
      { name: "Team", icon: Users, href: "/team" },
      { name: "Messages", icon: MessageSquare, count: "3", href: "/messages" },
      {
        name: "Results & Decisions",
        icon: FileCheck2,
        href: "/results-and-decisions",
      },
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

export default function DashboardPage() {
  const router = useRouter();

  const [active, setActive] = useState("Overview");
  const [mobileOpen, setMobileOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [projectList, setProjectList] = useState<Project[]>(initialProjects);
  const [showCreate, setShowCreate] = useState(false);
  const [newName, setNewName] = useState("");
  const [checked, setChecked] = useState<string[]>(["Prepare brand guidelines"]);
  const [notice, setNotice] = useState("");

  const filtered = useMemo(
    () =>
      projectList.filter((p) =>
        `${p.name} ${p.client}`.toLowerCase().includes(query.toLowerCase())
      ),
    [projectList, query]
  );

  function handleNavigation(name: string, href: string) {
    setActive(name);
    setMobileOpen(false);
    router.push(href);
  }

  function addProject(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!newName.trim()) return;

    const cleanName = newName.trim();
    setProjectList([
      {
        id: `${cleanName.toLowerCase().replace(/\s+/g, "-")}-${Date.now()}`,
        name: cleanName,
        client: "New client",
        description: `Project workspace for ${cleanName}.`,
        progress: 0,
        status: "In progress",
        due: "Not set",
        badgeClass: "bg-blue-100 text-blue-700",
        initials: "NP",
        teamCount: 3,
        tasksDone: 0,
        tasksTotal: 8,
      },
      ...projectList,
    ]);

    setNewName("");
    setShowCreate(false);
    setNotice("Project created successfully");
    setTimeout(() => setNotice(""), 2600);
  }

  return (
    <main className="flex w-full min-h-screen bg-[#f8f7fc] text-[#181526] overflow-x-clip">
      {/* RESPONSIVE SIDEBAR */}
      <aside
        className={`fixed lg:sticky top-0 left-0 z-50 h-dvh lg:h-screen w-[236px] max-w-[82vw] shrink-0 bg-white border-r border-[#ece9f5] flex flex-col justify-between transition-transform duration-200 ${
          mobileOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        }`}
      >
        <div className="p-4 overflow-y-auto space-y-5">
          <div className="flex items-center justify-between px-1">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-[#7c5dfa] text-white flex items-center justify-center">
                <Command size={18} />
              </div>
              <span className="text-[17px] font-bold tracking-tight">
                flowboard
              </span>
            </div>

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
                  const isActive = active === item.name;

                  return (
                    <button
                      key={item.name}
                      type="button"
                      onClick={() => handleNavigation(item.name, item.href)}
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
                          {item.count}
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
              onClick={() => setNotice("Upgrade options are coming soon.")}
              className="mt-1 inline-flex items-center gap-1 text-xs font-semibold text-[#7c5dfa] hover:underline"
            >
              Explore plans
              <ArrowUpRight size={14} />
            </button>
          </div>

          <button
            type="button"
            onClick={() => handleNavigation("Settings", "/settings")}
            className="w-full flex items-center gap-2.5 px-2.5 py-1.5 rounded-xl text-xs font-medium text-[#68647a] hover:bg-[#f8f7fc] hover:text-[#181526]"
          >
            <Settings size={16} />
            <span>Settings</span>
          </button>

          <button
            type="button"
            onClick={() =>
              handleNavigation("Help & support", "/help-and-support")
            }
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

      {/* MAIN RESPONSIVE CONTAINER */}
      <section className="flex-1 min-w-0 w-full flex flex-col">
        <header className="sticky top-0 z-30 h-16 w-full bg-white border-b border-[#ece9f5] px-4 sm:px-6 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open menu"
              className="lg:hidden p-2 rounded-xl border border-[#ece9f5] text-[#68647a] hover:bg-[#f8f7fc] shrink-0"
            >
              <Menu size={18} />
            </button>

            <div className="flex items-center gap-2 text-xs sm:text-sm truncate">
              <span className="text-[#9693a3]">Workspace</span>
              <span className="text-[#c5c2d1]">/</span>
              <strong className="font-semibold text-[#181526] truncate">
                {active}
              </strong>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <label className="hidden sm:flex items-center gap-2 bg-[#f8f7fc] border border-[#ece9f5] focus-within:border-[#7c5dfa] rounded-xl px-3 py-1.5 w-56 md:w-72 transition-colors">
              <Search size={15} className="text-[#9693a3] shrink-0" />
              <input
                placeholder="Search anything..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="bg-transparent text-xs text-[#181526] placeholder:text-[#9693a3] focus:outline-none w-full"
              />
              <kbd className="text-[10px] text-[#9693a3] bg-white border border-[#e6e3f0] px-1.5 py-0.5 rounded">
                ⌘ K
              </kbd>
            </label>

            <button
              type="button"
              aria-label="Messages"
              onClick={() => handleNavigation("Messages", "/messages")}
              className="relative w-9 h-9 rounded-xl bg-[#f8f7fc] border border-[#ece9f5] flex items-center justify-center text-[#68647a] hover:text-[#7c5dfa] hover:border-[#7c5dfa]/40"
            >
              <MessageSquare size={17} />
              <span className="w-2 h-2 rounded-full bg-[#7c5dfa] absolute top-2 right-2" />
            </button>

            <button
              type="button"
              aria-label="Notifications"
              onClick={() => setNotice("You're all caught up!")}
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

        <div className="w-full max-w-full flex-1 px-4 sm:px-6 py-5 space-y-4">
          {/* WELCOME ROW */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="min-w-0">
              <div className="inline-flex items-center gap-2 text-[11px] font-semibold tracking-wider text-[#7c5dfa] uppercase">
                <span className="w-2 h-2 rounded-full bg-[#7c5dfa]" />
                SUNDAY, DECEMBER 6, 2026
              </div>
              <h1 className="mt-1 text-2xl sm:text-[28px] font-bold tracking-tight">
                Good morning, Emamur <span className="text-[#f59e0b]">✦</span>
              </h1>
              <p className="mt-0.5 text-sm text-[#68647a]">
                Here's what's happening with your projects today.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              <button
                type="button"
                onClick={() => handleNavigation("Reports", "/reports")}
                className="inline-flex items-center justify-center gap-2 bg-white hover:bg-[#f3effe] text-[#7c5dfa] border border-[#e3dff0] text-sm font-medium px-4 py-2.5 rounded-xl transition-colors"
              >
                <ChartNoAxesCombined size={17} />
                Reports
              </button>

              <button
                type="button"
                onClick={() =>
                  handleNavigation(
                    "Results & Decisions",
                    "/results-and-decisions"
                  )
                }
                className="inline-flex items-center justify-center gap-2 bg-white hover:bg-[#f3effe] text-[#7c5dfa] border border-[#e3dff0] text-sm font-medium px-4 py-2.5 rounded-xl transition-colors"
              >
                <FileCheck2 size={17} />
                Results & Decisions
              </button>

              <button
                type="button"
                onClick={() => handleNavigation("Messages", "/messages")}
                className="inline-flex items-center justify-center gap-2 bg-white hover:bg-[#f3effe] text-[#7c5dfa] border border-[#e3dff0] text-sm font-medium px-4 py-2.5 rounded-xl transition-colors"
              >
                <MessageSquare size={17} />
                Messages
              </button>

              <button
                type="button"
                onClick={() => setShowCreate(true)}
                className="inline-flex items-center justify-center gap-2 bg-[#7c5dfa] hover:bg-[#6b4ce6] text-white text-sm font-medium px-4 py-2.5 rounded-xl transition-colors"
              >
                <Plus size={17} />
                New project
              </button>
            </div>
          </div>

          {/* STATISTICS */}
          <div className="grid grid-cols-1 xs:grid-cols-2 xl:grid-cols-4 gap-3 sm:gap-4 w-full">
            <StatCard
              title="Total projects"
              value={String(projectList.length + 44)}
              change="+12.8%"
              positive
              icon={<FolderKanban size={18} className="text-[#7c5dfa]" />}
              note="vs. last month"
              onClick={() => handleNavigation("Projects", "/projects")}
            />
            <StatCard
              title="Tasks completed"
              value="284"
              change="+8.2%"
              positive
              icon={<CheckCircle2 size={18} className="text-emerald-600" />}
              note="vs. last month"
              onClick={() => handleNavigation("My tasks", "/my-tasks")}
            />
            <StatCard
              title="Team members"
              value="24"
              change="+2 new"
              positive
              icon={<Users size={18} className="text-sky-600" />}
              note="this month"
              onClick={() => handleNavigation("Team", "/team")}
            />
            <StatCard
              title="Hours tracked"
              value="1,248"
              change="-3.1%"
              positive={false}
              icon={<Clock3 size={18} className="text-amber-600" />}
              note="vs. last month"
            />
          </div>

          {/* CHARTS GRID */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 w-full">
            <section className="lg:col-span-7 bg-white rounded-2xl border border-[#ece9f5] p-4 sm:p-5 min-w-0">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 className="text-base font-semibold">Project activity</h2>
                  <p className="text-xs text-[#9693a3]">
                    Track your team's progress over time
                  </p>
                </div>

                <button
                  type="button"
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-[#68647a] bg-[#f8f7fc] border border-[#ece9f5] px-3 py-1.5 rounded-lg shrink-0"
                >
                  Last 6 months
                  <ChevronDown size={14} />
                </button>
              </div>

              <div className="mt-3 flex flex-wrap items-center gap-4 sm:gap-5 text-xs text-[#68647a]">
                <span className="inline-flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#7c5dfa]" />
                  Completed tasks
                </span>
                <span className="inline-flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#c4bce8]" />
                  New tasks
                </span>
              </div>

              <div className="mt-3 h-[220px] w-full min-w-0">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart
                    data={trend}
                    margin={{ top: 8, right: 8, left: -22, bottom: 0 }}
                  >
                    <defs>
                      <linearGradient
                        id="purpleFill"
                        x1="0"
                        y1="0"
                        x2="0"
                        y2="1"
                      >
                        <stop
                          offset="0%"
                          stopColor="#8065e8"
                          stopOpacity={0.2}
                        />
                        <stop
                          offset="100%"
                          stopColor="#8065e8"
                          stopOpacity={0}
                        />
                      </linearGradient>
                    </defs>

                    <CartesianGrid stroke="#f0eff5" vertical={false} />
                    <XAxis
                      dataKey="month"
                      axisLine={false}
                      tickLine={false}
                      tick={{ fill: "#9693a3", fontSize: 12 }}
                      dy={10}
                    />
                    <YAxis
                      axisLine={false}
                      tickLine={false}
                      tick={{ fill: "#9693a3", fontSize: 12 }}
                    />
                    <Tooltip
                      contentStyle={{
                        border: "1px solid #eeeaf5",
                        borderRadius: 12,
                        fontSize: 12,
                      }}
                    />
                    <Area
                      type="monotone"
                      dataKey="completed"
                      stroke="#8065e8"
                      strokeWidth={2.5}
                      fill="url(#purpleFill)"
                    />
                    <Area
                      type="monotone"
                      dataKey="created"
                      stroke="#b8b0d8"
                      strokeWidth={2}
                      strokeDasharray="5 5"
                      fill="transparent"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </section>

            <section className="lg:col-span-5 bg-white rounded-2xl border border-[#ece9f5] p-4 sm:p-5 flex flex-col justify-between min-w-0">
              <div className="flex items-start justify-between">
                <div>
                  <h2 className="text-base font-semibold">Project progress</h2>
                  <p className="text-xs text-[#9693a3]">Overall project status</p>
                </div>

                <button
                  type="button"
                  aria-label="Progress options"
                  className="p-1.5 rounded-lg text-[#9693a3] hover:bg-[#f8f7fc]"
                >
                  <MoreHorizontal size={18} />
                </button>
              </div>

              <div className="my-5 flex flex-col sm:flex-row items-center justify-around gap-4">
                <div
                  className="w-28 h-28 rounded-full grid place-items-center relative shrink-0"
                  style={{
                    background:
                      "conic-gradient(#7c5dfa 0% 68%, #f59e0b 68% 85%, #e5e7eb 85% 100%)",
                  }}
                >
                  <div className="w-20 h-20 rounded-full bg-white flex flex-col items-center justify-center">
                    <strong className="text-xl font-bold leading-none">
                      68%
                    </strong>
                    <small className="text-[11px] text-[#9693a3] mt-0.5">
                      Average
                    </small>
                  </div>
                </div>

                <div className="space-y-2.5 text-xs flex-1 w-full max-w-[180px]">
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-2 text-[#68647a]">
                      <span className="w-2.5 h-2.5 rounded-full bg-[#7c5dfa]" />
                      On track
                    </span>
                    <b className="font-semibold text-[#181526]">12</b>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-2 text-[#68647a]">
                      <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
                      At risk
                    </span>
                    <b className="font-semibold text-[#181526]">3</b>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-2 text-[#68647a]">
                      <span className="w-2.5 h-2.5 rounded-full bg-gray-300" />
                      On hold
                    </span>
                    <b className="font-semibold text-[#181526]">2</b>
                  </div>
                </div>
              </div>

              <div className="pt-3.5 border-t border-[#f1eff8] flex items-center justify-between text-xs">
                <span className="text-[#9693a3]">Project health</span>
                <strong className="inline-flex items-center gap-1 font-semibold text-emerald-600">
                  <ShieldCheck size={15} />
                  Good
                </strong>
              </div>
            </section>
          </div>

          {/* RECENT PROJECTS */}
          <section className="bg-white rounded-2xl border border-[#ece9f5] p-4 sm:p-5 w-full min-w-0">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h2 className="text-base font-semibold">Recent projects</h2>
                <p className="text-xs text-[#9693a3]">
                  Keep track of your team's active work
                </p>
              </div>

              <button
                type="button"
                onClick={() => handleNavigation("Projects", "/projects")}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#7c5dfa] hover:underline self-start sm:self-auto"
              >
                View all projects
                <ArrowUpRight size={15} />
              </button>
            </div>

            <div className="mt-4 flex items-center justify-between text-xs text-[#9693a3]">
              <span>{filtered.length} projects</span>

              <button
                type="button"
                onClick={() => handleNavigation("Projects", "/projects")}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#ece9f5] text-[#68647a] hover:bg-[#f8f7fc]"
              >
                <SlidersHorizontal size={14} />
                Filter
              </button>
            </div>

            <div className="mt-3 w-full overflow-x-auto">
              <table className="w-full min-w-[640px] text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#f1eff8] text-[11px] font-semibold uppercase tracking-wider text-[#9693a3]">
                    <th className="py-3 pr-4">PROJECT NAME</th>
                    <th className="py-3 px-4">PROGRESS</th>
                    <th className="py-3 px-4">STATUS</th>
                    <th className="py-3 px-4">DUE DATE</th>
                    <th className="py-3 pl-2 w-10" />
                  </tr>
                </thead>

                <tbody className="divide-y divide-[#f6f4fc] text-sm">
                  {filtered.map((p) => (
                    <tr
                      key={p.id}
                      onClick={() => handleNavigation("Projects", "/projects")}
                      className="hover:bg-[#faf9fe] cursor-pointer"
                    >
                      <td className="py-3.5 pr-4">
                        <div className="flex items-center gap-3">
                          <div
                            className={`w-9 h-9 rounded-xl font-semibold text-xs flex items-center justify-center shrink-0 ${p.badgeClass}`}
                          >
                            {p.initials}
                          </div>

                          <div>
                            <strong className="block font-semibold text-[#181526]">
                              {p.name}
                            </strong>
                            <small className="block text-xs text-[#9693a3]">
                              {p.client}
                            </small>
                          </div>
                        </div>
                      </td>

                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-2.5">
                          <div className="w-28 h-2 rounded-full bg-[#f1eff8] overflow-hidden">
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
                        <span
                          className={`inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded-full ${
                            p.status === "Completed"
                              ? "bg-emerald-50 text-emerald-700"
                              : p.status === "At risk"
                              ? "bg-amber-50 text-amber-700"
                              : "bg-[#f3effe] text-[#7c5dfa]"
                          }`}
                        >
                          <span className="w-1.5 h-1.5 rounded-full bg-current" />
                          {p.status}
                        </span>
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
                          onClick={() =>
                            handleNavigation("Projects", "/projects")
                          }
                          aria-label="Open project in Projects page"
                          className="p-1.5 rounded-lg text-[#9693a3] hover:bg-[#f4f2fa]"
                        >
                          <MoreHorizontal size={18} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {filtered.length === 0 && (
                <div className="py-8 text-center text-sm text-[#9693a3]">
                  No projects match your search.
                </div>
              )}
            </div>
          </section>

          {/* BOTTOM GRID */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 w-full">
            <section className="lg:col-span-7 bg-white rounded-2xl border border-[#ece9f5] p-4 sm:p-5 flex flex-col justify-between min-w-0">
              <div>
                <div className="flex items-start justify-between">
                  <div>
                    <h2 className="text-base font-semibold">My tasks</h2>
                    <p className="text-xs text-[#9693a3]">
                      Your priorities for today
                    </p>
                  </div>

                  <button
                    type="button"
                    aria-label="Open My tasks page"
                    onClick={() => handleNavigation("My tasks", "/my-tasks")}
                    className="p-1.5 rounded-lg text-[#9693a3] hover:bg-[#f8f7fc] hover:text-[#181526]"
                  >
                    <MoreHorizontal size={18} />
                  </button>
                </div>

                <div className="mt-4 divide-y divide-[#f6f4fc]">
                  {tasks.map((t) => {
                    const isDone = checked.includes(t.title);
                    return (
                      <div
                        key={t.title}
                        onClick={() => handleNavigation("My tasks", "/my-tasks")}
                        className="py-3 flex items-center justify-between gap-3 hover:bg-[#faf9fe] rounded-lg px-1 cursor-pointer transition-colors"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <button
                            type="button"
                            aria-label={`Mark ${t.title} as complete`}
                            onClick={(e) => {
                              e.stopPropagation();
                              setChecked((old) =>
                                old.includes(t.title)
                                  ? old.filter((x) => x !== t.title)
                                  : [...old, t.title]
                              );
                            }}
                            className={`w-5 h-5 rounded-md border flex items-center justify-center shrink-0 transition-colors ${
                              isDone
                                ? "bg-[#7c5dfa] border-[#7c5dfa] text-white"
                                : "border-[#d4d0e3] hover:border-[#7c5dfa]"
                            }`}
                          >
                            {isDone && <Check size={13} />}
                          </button>

                          <div className="min-w-0">
                            <strong
                              className={`block text-sm font-medium truncate ${
                                isDone
                                  ? "line-through text-[#9693a3]"
                                  : "text-[#181526]"
                              }`}
                            >
                              {t.title}
                            </strong>
                            <small className="block text-xs text-[#9693a3] truncate">
                              {t.project}
                            </small>
                          </div>
                        </div>

                        <div className="flex items-center gap-2.5 shrink-0">
                          <span
                            className={`hidden sm:inline-block text-[11px] font-medium px-2 py-0.5 rounded-md ${
                              t.priority === "High"
                                ? "bg-rose-50 text-rose-600"
                                : t.priority === "Medium"
                                ? "bg-amber-50 text-amber-600"
                                : "bg-slate-100 text-slate-600"
                            }`}
                          >
                            {t.priority}
                          </span>

                          <span className="hidden md:inline text-xs text-[#9693a3]">
                            {t.date}
                          </span>

                          <div
                            className={`w-7 h-7 rounded-full text-[11px] font-semibold flex items-center justify-center ${t.avatarClass}`}
                          >
                            {t.person}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <button
                type="button"
                onClick={() => handleNavigation("My tasks", "/my-tasks")}
                className="mt-4 pt-3 border-t border-[#f1eff8] inline-flex items-center gap-1 text-xs font-semibold text-[#7c5dfa] hover:underline self-start"
              >
                View all tasks
                <ArrowUpRight size={14} />
              </button>
            </section>

            <section className="lg:col-span-5 bg-white rounded-2xl border border-[#ece9f5] p-4 sm:p-5 flex flex-col justify-between min-w-0">
              <div className="flex items-start justify-between">
                <div>
                  <h2 className="text-base font-semibold">Team workload</h2>
                  <p className="text-xs text-[#9693a3]">
                    Task distribution this week
                  </p>
                </div>

                <button
                  type="button"
                  aria-label="Open Team page"
                  onClick={() => handleNavigation("Team", "/team")}
                  className="p-1.5 rounded-lg text-[#9693a3] hover:bg-[#f8f7fc] hover:text-[#181526]"
                >
                  <MoreHorizontal size={18} />
                </button>
              </div>

              <div className="mt-4 h-[190px] w-full min-w-0">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={workloadData}>
                    <XAxis
                      dataKey="name"
                      axisLine={false}
                      tickLine={false}
                      tick={{ fill: "#9693a3", fontSize: 11 }}
                    />
                    <Tooltip
                      cursor={{ fill: "#f7f5fc" }}
                      contentStyle={{
                        borderRadius: 10,
                        border: "1px solid #eee",
                        fontSize: 12,
                      }}
                    />
                    <Bar
                      dataKey="value"
                      fill="#9279e9"
                      radius={[5, 5, 0, 0]}
                      barSize={22}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>

              <div className="mt-3 pt-3 border-t border-[#f1eff8] flex items-center justify-between text-xs">
                <span className="inline-flex items-center gap-2 text-[#68647a]">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#7c5dfa]" />
                  Tasks assigned
                </span>

                <button
                  type="button"
                  onClick={() => handleNavigation("Team", "/team")}
                  className="font-semibold text-[#7c5dfa] hover:underline"
                >
                  42 tasks · View team
                </button>
              </div>
            </section>
          </div>

          <footer className="pt-4 border-t border-[#ece9f5] flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[#9693a3]">
            <span>© 2026 Flowboard. All rights reserved.</span>
            <span>
              Made for teams that get things done{" "}
              <span className="text-rose-500">♥</span>
            </span>
          </footer>
        </div>
      </section>

      {/* CREATE PROJECT MODAL */}
      {showCreate && (
        <div
          onClick={() => setShowCreate(false)}
          className="fixed inset-0 z-50 bg-[#141023]/40 flex items-center justify-center p-4"
        >
          <form
            onSubmit={addProject}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md bg-white rounded-2xl border border-[#ece9f5] p-6 shadow-xl space-y-4"
          >
            <div className="flex items-start justify-between">
              <div>
                <h2 className="text-lg font-bold">Create a project</h2>
                <p className="text-xs text-[#9693a3]">
                  Start a new project for your workspace.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setShowCreate(false)}
                className="p-1.5 rounded-lg text-[#9693a3] hover:bg-[#f8f7fc]"
              >
                <X size={18} />
              </button>
            </div>

            <label className="block space-y-1 text-xs font-medium">
              <span>Project name</span>
              <input
                autoFocus
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="e.g. Website redesign"
                required
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#e3dff0] text-sm focus:outline-none focus:border-[#7c5dfa]"
              />
            </label>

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
                Create project
              </button>
            </div>
          </form>
        </div>
      )}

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

function StatCard({
  title,
  value,
  change,
  positive,
  icon,
  note,
  onClick,
}: {
  title: string;
  value: string;
  change: string;
  positive: boolean;
  icon: ReactNode;
  note: string;
  onClick?: () => void;
}) {
  return (
    <section
      onClick={onClick}
      className={`bg-white rounded-2xl border border-[#ece9f5] p-4 sm:p-5 min-w-0 transition-colors ${
        onClick ? "cursor-pointer hover:border-[#7c5dfa]/50" : ""
      }`}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-medium text-[#68647a]">{title}</span>
        <div className="w-9 h-9 rounded-xl bg-[#f8f7fc] flex items-center justify-center shrink-0">
          {icon}
        </div>
      </div>

      <div className="mt-3 text-2xl sm:text-[26px] font-bold tracking-tight">
        {value}
      </div>

      <div className="mt-2 flex items-center gap-1.5 text-xs">
        <span
          className={`inline-flex items-center gap-0.5 font-semibold ${
            positive ? "text-emerald-600" : "text-rose-500"
          }`}
        >
          {positive ? (
            <ArrowUpRight size={14} />
          ) : (
            <ArrowDownRight size={14} />
          )}
          {change}
        </span>

        <span className="text-[#9693a3]">{note}</span>
      </div>
    </section>
  );
}