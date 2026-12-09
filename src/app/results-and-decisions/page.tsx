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
  ChartNoAxesCombined,
  CheckCircle2,
  ChevronDown,
  CircleHelp,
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
  Sparkles,
  Target,
  Trash2,
  Users,
  X,
} from "lucide-react";

type DecisionStatus = "Approved" | "In Review" | "Achieved";

type DecisionItem = {
  id: string;
  title: string;
  outcome: string;
  project: string;
  owner: string;
  date: string;
  status: DecisionStatus;
  impactMetric: string;
};

const RD_STORAGE_KEY = "flowboard_results_decisions_v1";

const initialDecisions: DecisionItem[] = [
  {
    id: "rd-1",
    title: "Adopt modular Tailwind + Radix design tokens for v2 UI",
    outcome:
      "Standardized button, card, and modal spacing across all dashboards to cut frontend handoff time.",
    project: "Website redesign",
    owner: "Jordan Davis",
    date: "Dec 5, 2026",
    status: "Achieved",
    impactMetric: "-32% UI review cycles",
  },
  {
    id: "rd-2",
    title: "Enforce two-step verification on high-value checkout flows",
    outcome:
      "Added step-up confirmation before finalizing transfer requests above threshold limits.",
    project: "Mobile banking app",
    owner: "Amina Mansour",
    date: "Dec 4, 2026",
    status: "Approved",
    impactMetric: "100% security sign-off",
  },
  {
    id: "rd-3",
    title: "Cache aggregated project metrics with 5-minute TTL",
    outcome:
      "Reduced p95 analytics query latency on reporting charts by moving heavy rollups off request paths.",
    project: "Analytics platform",
    owner: "Rachel Lin",
    date: "Dec 3, 2026",
    status: "In Review",
    impactMetric: "42ms avg response",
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

export default function ResultsAndDecisionsPage() {
  const router = useRouter();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [items, setItems] = useState<DecisionItem[]>(initialDecisions);
  const [hydrated, setHydrated] = useState(false);

  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"All" | DecisionStatus>(
    "All"
  );

  const [showCreate, setShowCreate] = useState(false);
  const [title, setTitle] = useState("");
  const [outcome, setOutcome] = useState("");
  const [project, setProject] = useState("Website redesign");
  const [owner, setOwner] = useState("Emamur Rashid");
  const [status, setStatus] = useState<DecisionStatus>("Approved");
  const [impactMetric, setImpactMetric] = useState("+15% sprint velocity");
  const [formError, setFormError] = useState("");

  const [notice, setNotice] = useState("");

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(RD_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as DecisionItem[];
        if (Array.isArray(parsed) && parsed.length > 0) {
          setItems(parsed);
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
      window.localStorage.setItem(RD_STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Ignore storage write errors
    }
  }, [items, hydrated]);

  const filteredItems = useMemo(() => {
    return items.filter((item) => {
      const matchesStatus =
        statusFilter === "All" ? true : item.status === statusFilter;
      const matchesQuery =
        `${item.title} ${item.outcome} ${item.project} ${item.owner} ${item.impactMetric}`
          .toLowerCase()
          .includes(query.toLowerCase());
      return matchesStatus && matchesQuery;
    });
  }, [items, statusFilter, query]);

  function showToast(msg: string) {
    setNotice(msg);
    setTimeout(() => setNotice(""), 2600);
  }

  function handleAddDecision(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const cleanTitle = title.trim();
    const cleanOutcome = outcome.trim();

    if (!cleanTitle || !cleanOutcome) {
      setFormError("Please provide both a decision title and expected result.");
      return;
    }

    const created: DecisionItem = {
      id: `rd-${Date.now()}`,
      title: cleanTitle,
      outcome: cleanOutcome,
      project: project.trim() || "Studio workspace",
      owner: owner.trim() || "Emamur Rashid",
      date: "Dec 6, 2026",
      status,
      impactMetric: impactMetric.trim() || "Tracked in sprint",
    };

    setItems((prev) => [created, ...prev]);
    setTitle("");
    setOutcome("");
    setFormError("");
    setShowCreate(false);
    showToast("Saved to Results & Decisions");
  }

  function handleCycleStatus(id: string) {
    const order: DecisionStatus[] = ["In Review", "Approved", "Achieved"];
    setItems((prev) =>
      prev.map((item) => {
        if (item.id !== id) return item;
        const nextIndex = (order.indexOf(item.status) + 1) % order.length;
        return { ...item, status: order[nextIndex] };
      })
    );
  }

  function handleDelete(id: string) {
    setItems((prev) => prev.filter((item) => item.id !== id));
    showToast("Entry removed");
  }

  const achievedCount = items.filter((i) => i.status === "Achieved").length;
  const approvedCount = items.filter((i) => i.status === "Approved").length;
  const reviewCount = items.filter((i) => i.status === "In Review").length;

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
                  const isActive = item.name === "Results & Decisions";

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
                Results & Decisions
              </strong>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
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
          {/* HEADER ROW */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="min-w-0">
              <p className="text-[11px] font-semibold tracking-wider text-[#7c5dfa] uppercase">
                STUDIO WORKSPACE · RESULTS & DECISIONS
              </p>
              <h1 className="mt-1 text-2xl sm:text-[28px] font-bold tracking-tight">
                Results & Decisions
              </h1>
              <p className="mt-0.5 text-sm text-[#68647a]">
                Document key decisions, track measurable results, and keep teams aligned.
              </p>
            </div>

            <button
              type="button"
              onClick={() => {
                setFormError("");
                setShowCreate(true);
              }}
              className="inline-flex items-center justify-center gap-2 bg-[#7c5dfa] hover:bg-[#6b4ce6] text-white text-sm font-medium px-4 py-2.5 rounded-xl transition-colors shrink-0 w-full sm:w-auto"
            >
              <Plus size={17} />
              Log decision
            </button>
          </div>

          {/* SUMMARY CARDS */}
          <div className="grid grid-cols-1 xs:grid-cols-3 gap-3 sm:gap-4 w-full">
            <SummaryMetricCard
              label="Achieved results"
              value={String(achievedCount)}
              sub="Verified outcomes"
              icon={<Target size={18} className="text-emerald-600" />}
            />
            <SummaryMetricCard
              label="Approved decisions"
              value={String(approvedCount)}
              sub="Ready to execute"
              icon={<FileCheck2 size={18} className="text-[#7c5dfa]" />}
            />
            <SummaryMetricCard
              label="In review"
              value={String(reviewCount)}
              sub="Awaiting sign-off"
              icon={<Activity size={18} className="text-amber-600" />}
            />
          </div>

          {/* SEARCH & FILTER BAR */}
          <div className="bg-white rounded-2xl border border-[#ece9f5] p-3.5 sm:p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-1.5">
              {(["All", "Achieved", "Approved", "In Review"] as const).map(
                (st) => {
                  const selected = statusFilter === st;
                  return (
                    <button
                      key={st}
                      type="button"
                      onClick={() => setStatusFilter(st)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-medium transition-colors ${
                        selected
                          ? "bg-[#7c5dfa] text-white"
                          : "bg-[#f8f7fc] text-[#68647a] hover:text-[#181526]"
                      }`}
                    >
                      {st}
                    </button>
                  );
                }
              )}
            </div>

            <label className="flex items-center gap-2 bg-[#f8f7fc] border border-[#ece9f5] focus-within:border-[#7c5dfa] rounded-xl px-3 py-1.5 w-full sm:w-64 transition-colors">
              <Search size={15} className="text-[#9693a3] shrink-0" />
              <input
                placeholder="Search decisions or results..."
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
          </div>

          {/* DECISIONS & RESULTS LIST */}
          {filteredItems.length === 0 ? (
            <div className="bg-white rounded-2xl border border-[#ece9f5] p-10 text-center space-y-3">
              <p className="text-sm font-semibold text-[#181526]">
                No results or decisions match your filter
              </p>
              <button
                type="button"
                onClick={() => {
                  setStatusFilter("All");
                  setQuery("");
                }}
                className="px-4 py-2 rounded-xl border border-[#ece9f5] text-xs font-semibold text-[#68647a] hover:bg-[#f8f7fc]"
              >
                Reset filters
              </button>
            </div>
          ) : (
            <div className="space-y-3.5 w-full">
              {filteredItems.map((item) => (
                <article
                  key={item.id}
                  className="bg-white rounded-2xl border border-[#ece9f5] p-4 sm:p-5 space-y-3"
                >
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2.5">
                    <div className="space-y-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-[11px] font-medium px-2.5 py-0.5 rounded-md bg-[#f8f7fc] border border-[#ece9f5] text-[#68647a]">
                          {item.project}
                        </span>
                        <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-md bg-emerald-50 text-emerald-700">
                          {item.impactMetric}
                        </span>
                      </div>

                      <h2 className="text-base font-bold text-[#181526]">
                        {item.title}
                      </h2>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleCycleStatus(item.id)}
                        title="Click to cycle status"
                        className={`text-xs font-medium px-3 py-1 rounded-full transition-colors ${statusBadgeClass(
                          item.status
                        )}`}
                      >
                        {item.status}
                      </button>

                      <button
                        type="button"
                        onClick={() => handleDelete(item.id)}
                        aria-label={`Delete ${item.title}`}
                        className="p-1.5 rounded-lg text-[#9693a3] hover:text-rose-600 hover:bg-rose-50"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </div>

                  <p className="text-xs sm:text-sm text-[#68647a] leading-relaxed">
                    {item.outcome}
                  </p>

                  <div className="pt-2.5 border-t border-[#f1eff8] flex flex-wrap items-center justify-between gap-2 text-xs text-[#9693a3]">
                    <span>
                      Owner:{" "}
                      <strong className="font-semibold text-[#181526]">
                        {item.owner}
                      </strong>
                    </span>
                    <span>{item.date}</span>
                  </div>
                </article>
              ))}
            </div>
          )}

          <footer className="pt-4 border-t border-[#ece9f5] flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[#9693a3]">
            <span>© 2026 Flowboard. All rights reserved.</span>
            <span>
              Made for teams that get things done{" "}
              <span className="text-rose-500">♥</span>
            </span>
          </footer>
        </div>
      </section>

      {/* LOG DECISION MODAL */}
      {showCreate && (
        <div
          onClick={() => setShowCreate(false)}
          className="fixed inset-0 z-50 bg-[#141023]/45 flex items-center justify-center p-4"
        >
          <form
            onSubmit={handleAddDecision}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md bg-white rounded-2xl border border-[#ece9f5] p-6 shadow-xl space-y-4"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold">Log decision & result</h2>
                <p className="text-xs text-[#9693a3]">
                  Record what was decided and the measurable result.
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

            {formError && (
              <div className="px-3.5 py-2.5 rounded-xl bg-rose-50 border border-rose-200 text-xs font-medium text-rose-600">
                {formError}
              </div>
            )}

            <div className="space-y-3">
              <label className="block space-y-1 text-xs font-medium">
                <span>Decision title *</span>
                <input
                  type="text"
                  autoFocus
                  required
                  value={title}
                  onChange={(e) => {
                    setTitle(e.target.value);
                    if (formError) setFormError("");
                  }}
                  placeholder="e.g. Ship onboarding checklist in sprint 4"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#e3dff0] text-sm focus:outline-none focus:border-[#7c5dfa]"
                />
              </label>

              <label className="block space-y-1 text-xs font-medium">
                <span>Result / Outcome summary *</span>
                <textarea
                  rows={3}
                  required
                  value={outcome}
                  onChange={(e) => {
                    setOutcome(e.target.value);
                    if (formError) setFormError("");
                  }}
                  placeholder="Describe the outcome or reasoning..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#e3dff0] text-sm focus:outline-none focus:border-[#7c5dfa] resize-none"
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
                  <span>Status</span>
                  <select
                    value={status}
                    onChange={(e) =>
                      setStatus(e.target.value as DecisionStatus)
                    }
                    className="w-full px-3 py-2.5 rounded-xl border border-[#e3dff0] text-sm bg-white focus:outline-none focus:border-[#7c5dfa]"
                  >
                    <option value="Approved">Approved</option>
                    <option value="Achieved">Achieved</option>
                    <option value="In Review">In Review</option>
                  </select>
                </label>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <label className="block space-y-1 text-xs font-medium">
                  <span>Owner</span>
                  <input
                    type="text"
                    value={owner}
                    onChange={(e) => setOwner(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#e3dff0] text-sm focus:outline-none focus:border-[#7c5dfa]"
                  />
                </label>

                <label className="block space-y-1 text-xs font-medium">
                  <span>Result metric</span>
                  <input
                    type="text"
                    value={impactMetric}
                    onChange={(e) => setImpactMetric(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#e3dff0] text-sm focus:outline-none focus:border-[#7c5dfa]"
                  />
                </label>
              </div>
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
                Save entry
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

function statusBadgeClass(status: DecisionStatus): string {
  if (status === "Achieved") return "bg-emerald-50 text-emerald-700";
  if (status === "In Review") return "bg-amber-50 text-amber-700";
  return "bg-[#f3effe] text-[#7c5dfa]";
}

function SummaryMetricCard({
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
    <div className="bg-white rounded-2xl border border-[#ece9f5] p-4 min-w-0">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-medium text-[#68647a]">{label}</span>
        <div className="w-9 h-9 rounded-xl bg-[#f8f7fc] flex items-center justify-center shrink-0">
          {icon}
        </div>
      </div>
      <p className="mt-2.5 text-2xl font-bold tracking-tight text-[#181526]">
        {value}
      </p>
      <p className="mt-0.5 text-xs text-[#9693a3] truncate">{sub}</p>
    </div>
  );
}