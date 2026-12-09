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
  Check,
  CheckCircle2,
  ChevronDown,
  CircleHelp,
  Clock3,
  Command,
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
  Trash2,
  Users,
  X,
} from "lucide-react";

type TaskPriority = "High" | "Medium" | "Low";
type TaskFilter = "All" | "Active" | "Completed" | TaskPriority;

export type WorkspaceTask = {
  id: string;
  title: string;
  project: string;
  due: string;
  priority: TaskPriority;
  done: boolean;
  person: string;
  avatarClass: string;
  notes?: string;
};

const TASKS_STORAGE_KEY = "flowboard_my_tasks_v1";

const initialTasks: WorkspaceTask[] = [
  {
    id: "task-1",
    title: "Review homepage wireframes",
    project: "Website redesign",
    due: "Today",
    priority: "High",
    done: false,
    person: "JD",
    avatarClass: "bg-purple-100 text-purple-700",
    notes: "Verify hero spacing, mobile breakpoint alignment, and CTA contrast.",
  },
  {
    id: "task-2",
    title: "Update payment flow",
    project: "Mobile banking app",
    due: "Today",
    priority: "Medium",
    done: false,
    person: "AM",
    avatarClass: "bg-blue-100 text-blue-700",
    notes: "Add loading state and clear validation feedback on transfer confirmation.",
  },
  {
    id: "task-3",
    title: "Prepare brand guidelines",
    project: "Brand identity",
    due: "Tomorrow",
    priority: "Low",
    done: true,
    person: "SK",
    avatarClass: "bg-orange-100 text-orange-700",
    notes: "Finalize color tokens, typography scale, and logo clear-space rules.",
  },
  {
    id: "task-4",
    title: "API integration testing",
    project: "Analytics platform",
    due: "Nov 30",
    priority: "High",
    done: false,
    person: "RL",
    avatarClass: "bg-emerald-100 text-emerald-700",
    notes: "Test webhook retries and dashboard aggregation latency under load.",
  },
  {
    id: "task-5",
    title: "Audit dashboard accessibility",
    project: "Website redesign",
    due: "Dec 04",
    priority: "Medium",
    done: false,
    person: "EM",
    avatarClass: "bg-violet-100 text-violet-700",
    notes: "Check keyboard navigation, aria labels, and focus rings across modals.",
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

const filters: TaskFilter[] = ["All", "Active", "Completed", "High", "Medium", "Low"];

const assigneeOptions = [
  { initials: "EM", avatarClass: "bg-violet-100 text-violet-700" },
  { initials: "JD", avatarClass: "bg-purple-100 text-purple-700" },
  { initials: "AM", avatarClass: "bg-blue-100 text-blue-700" },
  { initials: "SK", avatarClass: "bg-orange-100 text-orange-700" },
  { initials: "RL", avatarClass: "bg-emerald-100 text-emerald-700" },
];

export default function MyTasksPage() {
  const router = useRouter();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<TaskFilter>("All");
  const [tasks, setTasks] = useState<WorkspaceTask[]>(initialTasks);
  const [hydrated, setHydrated] = useState(false);

  // Add task modal state
  const [showAddModal, setShowAddModal] = useState(false);
  const [title, setTitle] = useState("");
  const [project, setProject] = useState("Website redesign");
  const [due, setDue] = useState("Today");
  const [priority, setPriority] = useState<TaskPriority>("High");
  const [person, setPerson] = useState("EM");
  const [notes, setNotes] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(TASKS_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as WorkspaceTask[];
        if (Array.isArray(parsed) && parsed.length > 0) {
          setTasks(parsed);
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
      window.localStorage.setItem(TASKS_STORAGE_KEY, JSON.stringify(tasks));
    } catch {
      // Ignore storage write errors
    }
  }, [tasks, hydrated]);

  const filteredTasks = useMemo(() => {
    return tasks.filter((t) => {
      const matchesQuery = `${t.title} ${t.project} ${t.notes ?? ""}`
        .toLowerCase()
        .includes(query.toLowerCase());

      if (!matchesQuery) return false;
      if (filter === "Active") return !t.done;
      if (filter === "Completed") return t.done;
      if (filter === "High" || filter === "Medium" || filter === "Low") {
        return t.priority === filter;
      }
      return true;
    });
  }, [tasks, query, filter]);

  function showToast(msg: string) {
    setNotice(msg);
    setTimeout(() => setNotice(""), 2600);
  }

  function toggleTask(id: string) {
    setTasks((prev) =>
      prev.map((t) => (t.id === id ? { ...t, done: !t.done } : t))
    );
  }

  function deleteTask(id: string) {
    setTasks((prev) => prev.filter((t) => t.id !== id));
    showToast("Task removed");
  }

  function handleCreateTask(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const cleanTitle = title.trim();
    if (!cleanTitle) return;

    const chosenAssignee =
      assigneeOptions.find((a) => a.initials === person) ?? assigneeOptions[0];

    const newTask: WorkspaceTask = {
      id: `task-${Date.now()}`,
      title: cleanTitle,
      project: project.trim() || "General Workspace",
      due: due.trim() || "Today",
      priority,
      done: false,
      person: chosenAssignee.initials,
      avatarClass: chosenAssignee.avatarClass,
      notes: notes.trim(),
    };

    setTasks((prev) => [newTask, ...prev]);
    setTitle("");
    setNotes("");
    setShowAddModal(false);
    setFilter("All");
    showToast(`Added "${cleanTitle}"`);
  }

  const remainingCount = tasks.filter((t) => !t.done).length;
  const completedCount = tasks.filter((t) => t.done).length;
  const highPriorityCount = tasks.filter(
    (t) => !t.done && t.priority === "High"
  ).length;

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
                  const isActive = item.name === "My tasks";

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
                          {item.name === "My tasks"
                            ? String(remainingCount)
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
                My tasks
              </strong>
            </div>
          </div>

          <div className="flex items-center gap-2.5 sm:gap-3">
            <label className="hidden sm:flex items-center gap-2 bg-[#f8f7fc] border border-[#ece9f5] focus-within:border-[#7c5dfa] rounded-xl px-3 py-1.5 w-56 md:w-72 transition-colors">
              <Search size={15} className="text-[#9693a3] shrink-0" />
              <input
                placeholder="Search tasks or projects..."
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
                STUDIO WORKSPACE · MY TASKS
              </p>
              <h1 className="mt-1 text-2xl sm:text-[28px] font-bold tracking-tight">
                My tasks
              </h1>
              <p className="mt-0.5 text-sm text-[#68647a]">
                Focus on today's priorities, update completion status, and add new action items.
              </p>
            </div>

            <button
              type="button"
              onClick={() => setShowAddModal(true)}
              className="inline-flex items-center justify-center gap-2 bg-[#7c5dfa] hover:bg-[#6b4ce6] text-white text-sm font-medium px-4 py-2.5 rounded-xl transition-colors shrink-0"
            >
              <Plus size={17} />
              New task
            </button>
          </div>

          {/* SUMMARY STATS */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 w-full">
            <TaskStatCard
              label="Total tasks"
              value={String(tasks.length)}
              sub="Assigned to you"
              icon={<ListTodo size={18} className="text-[#7c5dfa]" />}
            />
            <TaskStatCard
              label="Remaining"
              value={String(remainingCount)}
              sub="Needs completion"
              icon={<Clock3 size={18} className="text-sky-600" />}
            />
            <TaskStatCard
              label="Completed"
              value={String(completedCount)}
              sub="Marked done"
              icon={<CheckCircle2 size={18} className="text-emerald-600" />}
            />
            <TaskStatCard
              label="High priority"
              value={String(highPriorityCount)}
              sub="Open urgent items"
              icon={<Activity size={18} className="text-rose-600" />}
            />
          </div>

          {/* FILTER BAR */}
          <div className="bg-white rounded-2xl border border-[#ece9f5] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-1.5">
              {filters.map((item) => {
                const active = filter === item;
                return (
                  <button
                    key={item}
                    type="button"
                    onClick={() => setFilter(item)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-medium transition-colors ${
                      active
                        ? "bg-[#7c5dfa] text-white"
                        : "bg-[#f8f7fc] text-[#68647a] hover:text-[#181526]"
                    }`}
                  >
                    {item}
                  </button>
                );
              })}
            </div>

            <span className="text-xs text-[#9693a3]">
              Showing {filteredTasks.length} of {tasks.length} tasks
            </span>
          </div>

          {/* TASK LIST */}
          <section className="bg-white rounded-2xl border border-[#ece9f5] divide-y divide-[#f6f4fc] w-full">
            {filteredTasks.length === 0 ? (
              <div className="p-10 text-center space-y-3">
                <p className="text-sm font-semibold text-[#181526]">
                  No tasks match this filter
                </p>
                <button
                  type="button"
                  onClick={() => setShowAddModal(true)}
                  className="inline-flex items-center gap-1.5 bg-[#7c5dfa] hover:bg-[#6b4ce6] text-white text-xs font-semibold px-4 py-2 rounded-xl"
                >
                  <Plus size={15} />
                  Create task
                </button>
              </div>
            ) : (
              filteredTasks.map((task) => (
                <div
                  key={task.id}
                  className="p-4 sm:px-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-[#faf9fe] transition-colors"
                >
                  <div className="flex items-start gap-3 min-w-0">
                    <button
                      type="button"
                      onClick={() => toggleTask(task.id)}
                      aria-label={`Mark ${task.title} as ${
                        task.done ? "incomplete" : "complete"
                      }`}
                      className={`mt-0.5 w-5 h-5 rounded-md border flex items-center justify-center shrink-0 transition-colors ${
                        task.done
                          ? "bg-[#7c5dfa] border-[#7c5dfa] text-white"
                          : "border-[#d4d0e3] hover:border-[#7c5dfa]"
                      }`}
                    >
                      {task.done && <Check size={13} />}
                    </button>

                    <div className="min-w-0 space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <strong
                          className={`text-sm font-semibold ${
                            task.done
                              ? "line-through text-[#9693a3]"
                              : "text-[#181526]"
                          }`}
                        >
                          {task.title}
                        </strong>
                        <span className="text-[11px] font-medium px-2 py-0.5 rounded-md bg-[#f4f2fa] text-[#68647a]">
                          {task.project}
                        </span>
                      </div>
                      {task.notes && (
                        <p className="text-xs text-[#68647a]">{task.notes}</p>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center justify-between sm:justify-end gap-3 pl-8 sm:pl-0 shrink-0">
                    <span
                      className={`text-[11px] font-medium px-2.5 py-1 rounded-md ${
                        task.priority === "High"
                          ? "bg-rose-50 text-rose-600"
                          : task.priority === "Medium"
                          ? "bg-amber-50 text-amber-600"
                          : "bg-slate-100 text-slate-600"
                      }`}
                    >
                      {task.priority}
                    </span>

                    <span className="text-xs text-[#9693a3] min-w-[64px] text-right">
                      {task.due}
                    </span>

                    <div
                      className={`w-7 h-7 rounded-full text-[11px] font-semibold flex items-center justify-center ${task.avatarClass}`}
                    >
                      {task.person}
                    </div>

                    <button
                      type="button"
                      onClick={() => deleteTask(task.id)}
                      aria-label={`Delete ${task.title}`}
                      className="p-1.5 rounded-lg text-[#9693a3] hover:text-rose-600 hover:bg-rose-50"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>
              ))
            )}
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

      {/* ADD TASK MODAL */}
      {showAddModal && (
        <div
          onClick={() => setShowAddModal(false)}
          className="fixed inset-0 z-50 bg-[#141023]/45 flex items-center justify-center p-4"
        >
          <form
            onSubmit={handleCreateTask}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md bg-white rounded-2xl border border-[#ece9f5] p-6 shadow-xl space-y-4"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold">New task</h2>
                <p className="text-xs text-[#9693a3]">
                  Create a task for your workspace.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="p-1.5 rounded-lg text-[#9693a3] hover:bg-[#f8f7fc]"
              >
                <X size={18} />
              </button>
            </div>

            <div className="space-y-3">
              <label className="block space-y-1 text-xs font-medium">
                <span>Task title *</span>
                <input
                  type="text"
                  autoFocus
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Finalize checkout API"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#e3dff0] text-sm focus:outline-none focus:border-[#7c5dfa]"
                />
              </label>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <label className="block space-y-1 text-xs font-medium">
                  <span>Project</span>
                  <input
                    type="text"
                    value={project}
                    onChange={(e) => setProject(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#e3dff0] text-sm focus:outline-none focus:border-[#7c5dfa]"
                  />
                </label>

                <label className="block space-y-1 text-xs font-medium">
                  <span>Due date</span>
                  <input
                    type="text"
                    value={due}
                    onChange={(e) => setDue(e.target.value)}
                    placeholder="Today"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#e3dff0] text-sm focus:outline-none focus:border-[#7c5dfa]"
                  />
                </label>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <label className="block space-y-1 text-xs font-medium">
                  <span>Priority</span>
                  <select
                    value={priority}
                    onChange={(e) => setPriority(e.target.value as TaskPriority)}
                    className="w-full px-3 py-2.5 rounded-xl border border-[#e3dff0] text-sm bg-white focus:outline-none focus:border-[#7c5dfa]"
                  >
                    <option value="High">High</option>
                    <option value="Medium">Medium</option>
                    <option value="Low">Low</option>
                  </select>
                </label>

                <label className="block space-y-1 text-xs font-medium">
                  <span>Assignee</span>
                  <select
                    value={person}
                    onChange={(e) => setPerson(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl border border-[#e3dff0] text-sm bg-white focus:outline-none focus:border-[#7c5dfa]"
                  >
                    {assigneeOptions.map((a) => (
                      <option key={a.initials} value={a.initials}>
                        {a.initials}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <label className="block space-y-1 text-xs font-medium">
                <span>Notes (optional)</span>
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Context or acceptance criteria..."
                  className="w-full px-3.5 py-2 rounded-xl border border-[#e3dff0] text-sm focus:outline-none focus:border-[#7c5dfa] resize-none"
                />
              </label>
            </div>

            <div className="pt-2 flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="px-4 py-2 rounded-xl border border-[#ece9f5] text-xs font-semibold text-[#68647a] hover:bg-[#f8f7fc]"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#7c5dfa] hover:bg-[#6b4ce6] text-white text-xs font-semibold"
              >
                <Plus size={16} />
                Add task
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

function TaskStatCard({
  label,
  value,
  sub,
  icon,
}: {
  label: string;
  value: string;
  sub: string;
  icon: ReactNode;
}) {
  return (
    <div className="bg-white rounded-2xl border border-[#ece9f5] p-4 sm:p-5 min-w-0">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-medium text-[#68647a]">{label}</span>
        <div className="w-9 h-9 rounded-xl bg-[#f8f7fc] flex items-center justify-center shrink-0">
          {icon}
        </div>
      </div>
      <p className="mt-3 text-2xl font-bold tracking-tight text-[#181526]">
        {value}
      </p>
      <p className="mt-1 text-xs text-[#9693a3]">{sub}</p>
    </div>
  );
}