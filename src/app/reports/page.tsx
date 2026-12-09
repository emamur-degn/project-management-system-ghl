"use client";

import { useMemo, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import {
  Activity,
  ArrowDownRight,
  ArrowLeft,
  ArrowUpRight,
  Bell,
  ChartNoAxesCombined,
  CheckCircle2,
  ChevronDown,
  CircleHelp,
  Clock3,
  Command,
  Download,
  FileCheck2,
  FolderKanban,
  LayoutDashboard,
  ListTodo,
  Menu,
  MessageSquare,
  MoreHorizontal,
  Search,
  Settings,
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

type TimeRange = "Last 30 days" | "Last 6 months";

const monthlyReportData: Record<
  TimeRange,
  {
    completedLabel: string;
    createdLabel: string;
    points: { period: string; completed: number; created: number }[];
  }
> = {
  "Last 6 months": {
    completedLabel: "Completed tasks",
    createdLabel: "New tasks",
    points: [
      { period: "Jun", completed: 18, created: 12 },
      { period: "Jul", completed: 24, created: 18 },
      { period: "Aug", completed: 21, created: 16 },
      { period: "Sep", completed: 32, created: 23 },
      { period: "Oct", completed: 28, created: 20 },
      { period: "Nov", completed: 39, created: 27 },
    ],
  },
  "Last 30 days": {
    completedLabel: "Completed tasks",
    createdLabel: "New tasks",
    points: [
      { period: "Wk 1", completed: 14, created: 10 },
      { period: "Wk 2", completed: 19, created: 15 },
      { period: "Wk 3", completed: 22, created: 14 },
      { period: "Wk 4", completed: 27, created: 18 },
    ],
  },
};

const projectBreakdown = [
  {
    name: "Website redesign",
    client: "Acme Corporation",
    initials: "WR",
    badgeClass: "bg-purple-100 text-purple-700",
    completionRate: 78,
    tasksDone: 28,
    tasksTotal: 36,
    hoursLogged: 412,
    health: "On track",
  },
  {
    name: "Mobile banking app",
    client: "Finova",
    initials: "MB",
    badgeClass: "bg-blue-100 text-blue-700",
    completionRate: 46,
    tasksDone: 18,
    tasksTotal: 39,
    hoursLogged: 356,
    health: "On track",
  },
  {
    name: "Brand identity",
    client: "Northstar Studio",
    initials: "BI",
    badgeClass: "bg-orange-100 text-orange-700",
    completionRate: 100,
    tasksDone: 24,
    tasksTotal: 24,
    hoursLogged: 210,
    health: "Completed",
  },
  {
    name: "Analytics platform",
    client: "Vertex Labs",
    initials: "AP",
    badgeClass: "bg-emerald-100 text-emerald-700",
    completionRate: 31,
    tasksDone: 14,
    tasksTotal: 45,
    hoursLogged: 270,
    health: "At risk",
  },
];

const teamOutputData = [
  { member: "Jordan", tasks: 34 },
  { member: "Amina", tasks: 29 },
  { member: "Sami", tasks: 25 },
  { member: "Rachel", tasks: 31 },
  { member: "Emamur", tasks: 38 },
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

export default function ReportsPage() {
  const router = useRouter();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [range, setRange] = useState<TimeRange>("Last 6 months");
  const [query, setQuery] = useState("");
  const [notice, setNotice] = useState("");

  const filteredProjects = useMemo(
    () =>
      projectBreakdown.filter((item) =>
        `${item.name} ${item.client} ${item.health}`
          .toLowerCase()
          .includes(query.toLowerCase())
      ),
    [query]
  );

  function showToast(msg: string) {
    setNotice(msg);
    setTimeout(() => setNotice(""), 2600);
  }

  function handleExportCsv() {
    const headers = [
      "Project",
      "Client",
      "Completion (%)",
      "Tasks Done",
      "Tasks Total",
      "Hours Logged",
      "Status",
    ];
    const rows = filteredProjects.map((p) => [
      `"${p.name}"`,
      `"${p.client}"`,
      p.completionRate,
      p.tasksDone,
      p.tasksTotal,
      p.hoursLogged,
      `"${p.health}"`,
    ]);
    const csv = [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "flowboard-reports.csv";
    link.click();
    URL.revokeObjectURL(url);
    showToast("Exported reports CSV");
  }

  const activeSeries = monthlyReportData[range];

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
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                router.push("/");
              }}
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
                  const isActive = item.name === "Reports";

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

      {/* MAIN CONTENT */}
      <section className="flex-1 min-w-0 w-full flex flex-col">
        <header className="sticky top-0 z-30 h-16 w-full bg-white border-b border-[#ece9f5] px-4 sm:px-6 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open menu"
              className="lg:hidden p-2 rounded-xl border border-[#ece9f5] text-[#68647a] hover:bg-[#f8f7fc] shrink-0"
            >
              <Menu size={18} />
            </button>

            <button
              type="button"
              onClick={() => router.push("/")}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#68647a] hover:text-[#181526] bg-[#f8f7fc] border border-[#ece9f5] px-2.5 py-1.5 rounded-lg shrink-0"
            >
              <ArrowLeft size={14} />
              <span className="hidden sm:inline">Overview</span>
            </button>

            <div className="flex items-center gap-2 text-xs sm:text-sm truncate">
              <span className="text-[#9693a3] hidden sm:inline">Workspace</span>
              <span className="text-[#c5c2d1] hidden sm:inline">/</span>
              <strong className="font-semibold text-[#181526] truncate">
                Reports
              </strong>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <label className="hidden sm:flex items-center gap-2 bg-[#f8f7fc] border border-[#ece9f5] focus-within:border-[#7c5dfa] rounded-xl px-3 py-1.5 w-52 md:w-64 transition-colors">
              <Search size={15} className="text-[#9693a3] shrink-0" />
              <input
                placeholder="Search report metrics..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="bg-transparent text-xs text-[#181526] placeholder:text-[#9693a3] focus:outline-none w-full"
              />
            </label>

            <button
              type="button"
              aria-label="Messages"
              onClick={() => router.push("/messages")}
              className="relative w-9 h-9 rounded-xl bg-[#f8f7fc] border border-[#ece9f5] flex items-center justify-center text-[#68647a] hover:text-[#7c5dfa]"
            >
              <MessageSquare size={17} />
              <span className="w-2 h-2 rounded-full bg-[#7c5dfa] absolute top-2 right-2" />
            </button>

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

        <div className="w-full max-w-full flex-1 px-4 sm:px-6 py-5 space-y-5">
          {/* PAGE HEADER */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="min-w-0">
              <p className="text-[11px] font-semibold tracking-wider text-[#7c5dfa] uppercase">
                INSIGHTS · REPORTS
              </p>
              <h1 className="mt-1 text-2xl sm:text-[28px] font-bold tracking-tight">
                Reports
              </h1>
              <p className="mt-0.5 text-sm text-[#68647a]">
                Review completion velocity, tracked hours, and project delivery health.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              <button
                type="button"
                onClick={() =>
                  setRange((prev) =>
                    prev === "Last 6 months" ? "Last 30 days" : "Last 6 months"
                  )
                }
                className="inline-flex items-center gap-1.5 bg-white hover:bg-[#f8f7fc] text-[#68647a] border border-[#ece9f5] text-xs sm:text-sm font-medium px-3.5 py-2.5 rounded-xl transition-colors"
              >
                {range}
                <ChevronDown size={15} />
              </button>

              <button
                type="button"
                onClick={handleExportCsv}
                className="inline-flex items-center justify-center gap-2 bg-[#7c5dfa] hover:bg-[#6b4ce6] text-white text-sm font-medium px-4 py-2.5 rounded-xl transition-colors"
              >
                <Download size={16} />
                Export CSV
              </button>
            </div>
          </div>

          {/* KPI CARDS */}
          <div className="grid grid-cols-1 xs:grid-cols-2 xl:grid-cols-4 gap-3 sm:gap-4 w-full">
            <ReportKpiCard
              title="Completion rate"
              value="84.2%"
              change="+6.4%"
              positive
              note="vs. prior period"
              icon={<CheckCircle2 size={18} className="text-emerald-600" />}
            />
            <ReportKpiCard
              title="Tasks delivered"
              value="284"
              change="+8.2%"
              positive
              note="across 12 projects"
              icon={<ListTodo size={18} className="text-[#7c5dfa]" />}
            />
            <ReportKpiCard
              title="Hours logged"
              value="1,248"
              change="-3.1%"
              positive={false}
              note="team billable & internal"
              icon={<Clock3 size={18} className="text-amber-600" />}
            />
            <ReportKpiCard
              title="On-time milestones"
              value="92%"
              change="+4.0%"
              positive
              note="last 6 months"
              icon={
                <ChartNoAxesCombined size={18} className="text-sky-600" />
              }
            />
          </div>

          {/* CHARTS ROW */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 w-full">
            <section className="lg:col-span-7 bg-white rounded-2xl border border-[#ece9f5] p-4 sm:p-5 min-w-0">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 className="text-base font-semibold">
                    Task completion velocity
                  </h2>
                  <p className="text-xs text-[#9693a3]">
                    Completed vs. newly created tasks ({range})
                  </p>
                </div>
              </div>

              <div className="mt-3 flex flex-wrap items-center gap-4 text-xs text-[#68647a]">
                <span className="inline-flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#7c5dfa]" />
                  {activeSeries.completedLabel}
                </span>
                <span className="inline-flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#c4bce8]" />
                  {activeSeries.createdLabel}
                </span>
              </div>

              <div className="mt-3 h-[220px] w-full min-w-0">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart
                    data={activeSeries.points}
                    margin={{ top: 8, right: 8, left: -22, bottom: 0 }}
                  >
                    <defs>
                      <linearGradient
                        id="reportFill"
                        x1="0"
                        y1="0"
                        x2="0"
                        y2="1"
                      >
                        <stop
                          offset="0%"
                          stopColor="#7c5dfa"
                          stopOpacity={0.22}
                        />
                        <stop
                          offset="100%"
                          stopColor="#7c5dfa"
                          stopOpacity={0}
                        />
                      </linearGradient>
                    </defs>

                    <CartesianGrid stroke="#f0eff5" vertical={false} />
                    <XAxis
                      dataKey="period"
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
                      stroke="#7c5dfa"
                      strokeWidth={2.5}
                      fill="url(#reportFill)"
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
              <div>
                <h2 className="text-base font-semibold">
                  Tasks closed by member
                </h2>
                <p className="text-xs text-[#9693a3]">
                  Individual output across active sprints
                </p>
              </div>

              <div className="mt-4 h-[210px] w-full min-w-0">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={teamOutputData}
                    margin={{ top: 8, right: 8, left: -24, bottom: 0 }}
                  >
                    <CartesianGrid stroke="#f0eff5" vertical={false} />
                    <XAxis
                      dataKey="member"
                      axisLine={false}
                      tickLine={false}
                      tick={{ fill: "#9693a3", fontSize: 11 }}
                    />
                    <YAxis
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
                      dataKey="tasks"
                      fill="#7c5dfa"
                      radius={[6, 6, 0, 0]}
                      barSize={24}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>

              <div className="pt-3 border-t border-[#f1eff8] flex items-center justify-between text-xs">
                <span className="text-[#9693a3]">Top contributor</span>
                <strong className="font-semibold text-[#7c5dfa]">
                  Emamur Rashid · 38 tasks
                </strong>
              </div>
            </section>
          </div>

          {/* PROJECT PERFORMANCE TABLE */}
          <section className="bg-white rounded-2xl border border-[#ece9f5] p-4 sm:p-5 w-full min-w-0">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h2 className="text-base font-semibold">
                  Project performance summary
                </h2>
                <p className="text-xs text-[#9693a3]">
                  Completion progress, task counts, and logged hours per project
                </p>
              </div>

              <button
                type="button"
                onClick={() => router.push("/projects")}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#7c5dfa] hover:underline self-start sm:self-auto"
              >
                Manage projects
                <ArrowUpRight size={15} />
              </button>
            </div>

            <div className="mt-4 w-full overflow-x-auto">
              <table className="w-full min-w-[660px] text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#f1eff8] text-[11px] font-semibold uppercase tracking-wider text-[#9693a3]">
                    <th className="py-3 pr-4">PROJECT</th>
                    <th className="py-3 px-4">COMPLETION</th>
                    <th className="py-3 px-4">TASKS</th>
                    <th className="py-3 px-4">HOURS</th>
                    <th className="py-3 pl-4">STATUS</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-[#f6f4fc] text-sm">
                  {filteredProjects.map((item) => (
                    <tr key={item.name} className="hover:bg-[#faf9fe]">
                      <td className="py-3.5 pr-4">
                        <div className="flex items-center gap-3">
                          <div
                            className={`w-9 h-9 rounded-xl font-semibold text-xs flex items-center justify-center shrink-0 ${item.badgeClass}`}
                          >
                            {item.initials}
                          </div>
                          <div>
                            <strong className="block font-semibold text-[#181526]">
                              {item.name}
                            </strong>
                            <small className="block text-xs text-[#9693a3]">
                              {item.client}
                            </small>
                          </div>
                        </div>
                      </td>

                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-2.5">
                          <div className="w-28 h-2 rounded-full bg-[#f1eff8] overflow-hidden">
                            <div
                              className="h-full rounded-full bg-[#7c5dfa]"
                              style={{ width: `${item.completionRate}%` }}
                            />
                          </div>
                          <span className="text-xs font-medium text-[#68647a]">
                            {item.completionRate}%
                          </span>
                        </div>
                      </td>

                      <td className="py-3.5 px-4 text-xs font-medium text-[#181526]">
                        {item.tasksDone} / {item.tasksTotal}
                      </td>

                      <td className="py-3.5 px-4 text-xs text-[#68647a]">
                        {item.hoursLogged} hrs
                      </td>

                      <td className="py-3.5 pl-4">
                        <span
                          className={`inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded-full ${
                            item.health === "Completed"
                              ? "bg-emerald-50 text-emerald-700"
                              : item.health === "At risk"
                              ? "bg-amber-50 text-amber-700"
                              : "bg-[#f3effe] text-[#7c5dfa]"
                          }`}
                        >
                          <span className="w-1.5 h-1.5 rounded-full bg-current" />
                          {item.health}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {filteredProjects.length === 0 && (
                <div className="py-8 text-center text-sm text-[#9693a3]">
                  No project reports match your search.
                </div>
              )}
            </div>
          </section>

          <footer className="pt-4 border-t border-[#ece9f5] flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[#9693a3]">
            <span>© 2026 Flowboard. All rights reserved.</span>
            <span>
              Made for teams that get things done{" "}
              <span className="text-rose-500">♥</span>
            </span>
          </footer>
        </div>
      </section>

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

function ReportKpiCard({
  title,
  value,
  change,
  positive,
  note,
  icon,
}: {
  title: string;
  value: string;
  change: string;
  positive: boolean;
  note: string;
  icon: ReactNode;
}) {
  return (
    <section className="bg-white rounded-2xl border border-[#ece9f5] p-4 sm:p-5 min-w-0">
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