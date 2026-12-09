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
  FolderKanban,
  LayoutDashboard,
  ListTodo,
  Mail,
  Menu,
  MessageSquare,
  MoreHorizontal,
  Plus,
  Search,
  Settings,
  ShieldCheck,
  Sparkles,
  Trash2,
  UserPlus,
  Users,
  X,
} from "lucide-react";

type MemberRole =
  | "Workspace Admin"
  | "Product Designer"
  | "Frontend Engineer"
  | "Backend Engineer"
  | "Project Manager";

type MemberStatus = "Active" | "In a meeting" | "Away";

export type TeamMember = {
  id: string;
  name: string;
  email: string;
  role: MemberRole;
  department: string;
  status: MemberStatus;
  initials: string;
  avatarClass: string;
  activeTasks: number;
  workload: number;
  projects: string[];
};

const TEAM_STORAGE_KEY = "flowboard_team_members_v1";

const initialMembers: TeamMember[] = [
  {
    id: "member-em",
    name: "Emamur Rashid",
    email: "emamur@flowboard.studio",
    role: "Workspace Admin",
    department: "Engineering & Product",
    status: "Active",
    initials: "EM",
    avatarClass: "bg-[#7c5dfa] text-white",
    activeTasks: 6,
    workload: 78,
    projects: ["Website redesign", "Analytics platform"],
  },
  {
    id: "member-jd",
    name: "Jordan Davis",
    email: "jordan.d@flowboard.studio",
    role: "Product Designer",
    department: "Design Systems",
    status: "Active",
    initials: "JD",
    avatarClass: "bg-purple-100 text-purple-700",
    activeTasks: 5,
    workload: 85,
    projects: ["Website redesign", "Brand identity"],
  },
  {
    id: "member-am",
    name: "Amina Mansour",
    email: "amina.m@flowboard.studio",
    role: "Frontend Engineer",
    department: "Mobile & Web",
    status: "In a meeting",
    initials: "AM",
    avatarClass: "bg-blue-100 text-blue-700",
    activeTasks: 4,
    workload: 65,
    projects: ["Mobile banking app"],
  },
  {
    id: "member-sk",
    name: "Sami Khan",
    email: "sami.k@flowboard.studio",
    role: "Project Manager",
    department: "Operations",
    status: "Active",
    initials: "SK",
    avatarClass: "bg-orange-100 text-orange-700",
    activeTasks: 3,
    workload: 55,
    projects: ["Brand identity", "Website redesign"],
  },
  {
    id: "member-rl",
    name: "Rachel Lin",
    email: "rachel.l@flowboard.studio",
    role: "Backend Engineer",
    department: "Platform & APIs",
    status: "Away",
    initials: "RL",
    avatarClass: "bg-emerald-100 text-emerald-700",
    activeTasks: 7,
    workload: 90,
    projects: ["Analytics platform", "Mobile banking app"],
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

const statusFilters: ("All" | MemberStatus)[] = [
  "All",
  "Active",
  "In a meeting",
  "Away",
];

const avatarStyles = [
  "bg-violet-100 text-violet-700",
  "bg-sky-100 text-sky-700",
  "bg-amber-100 text-amber-700",
  "bg-emerald-100 text-emerald-700",
  "bg-rose-100 text-rose-700",
];

export default function TeamPage() {
  const router = useRouter();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"All" | MemberStatus>("All");
  const [members, setMembers] = useState<TeamMember[]>(initialMembers);
  const [hydrated, setHydrated] = useState(false);

  const [selectedMember, setSelectedMember] = useState<TeamMember | null>(null);
  const [showInviteModal, setShowInviteModal] = useState(false);
  const [notice, setNotice] = useState("");

  // Invite form state
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<MemberRole>("Frontend Engineer");
  const [department, setDepartment] = useState("Engineering & Product");
  const [projectInput, setProjectInput] = useState("Website redesign");
  const [formError, setFormError] = useState("");

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(TEAM_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as TeamMember[];
        if (Array.isArray(parsed) && parsed.length > 0) {
          setMembers(parsed);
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
      window.localStorage.setItem(TEAM_STORAGE_KEY, JSON.stringify(members));
    } catch {
      // Ignore storage write errors
    }
  }, [members, hydrated]);

  const filteredMembers = useMemo(() => {
    return members.filter((m) => {
      const matchesStatus =
        statusFilter === "All" ? true : m.status === statusFilter;
      const matchesQuery = `${m.name} ${m.email} ${m.role} ${m.department} ${m.projects.join(" ")}`
        .toLowerCase()
        .includes(query.toLowerCase());
      return matchesStatus && matchesQuery;
    });
  }, [members, query, statusFilter]);

  function showToast(msg: string) {
    setNotice(msg);
    setTimeout(() => setNotice(""), 2600);
  }

  function handleInviteMember(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const cleanName = name.trim();
    const cleanEmail = email.trim();

    if (!cleanName || !cleanEmail) {
      setFormError("Please enter both a full name and work email.");
      return;
    }

    const initials =
      cleanName
        .split(/\s+/)
        .slice(0, 2)
        .map((part) => part[0]?.toUpperCase() ?? "")
        .join("") || "TM";

    const newMember: TeamMember = {
      id: `member-${Date.now()}`,
      name: cleanName,
      email: cleanEmail,
      role,
      department: department.trim() || "General",
      status: "Active",
      initials,
      avatarClass: avatarStyles[members.length % avatarStyles.length],
      activeTasks: 2,
      workload: 40,
      projects: projectInput
        .split(",")
        .map((p) => p.trim())
        .filter(Boolean),
    };

    setMembers((prev) => [newMember, ...prev]);
    setName("");
    setEmail("");
    setFormError("");
    setShowInviteModal(false);
    setStatusFilter("All");
    showToast(`Invited ${cleanName} to Studio workspace`);
  }

  function handleRemoveMember(id: string, memberName: string) {
    setMembers((prev) => prev.filter((m) => m.id !== id));
    if (selectedMember?.id === id) {
      setSelectedMember(null);
    }
    showToast(`Removed ${memberName}`);
  }

  const activeCount = members.filter((m) => m.status === "Active").length;
  const avgWorkload =
    members.length > 0
      ? Math.round(
          members.reduce((acc, m) => acc + m.workload, 0) / members.length
        )
      : 0;
  const totalOpenTasks = members.reduce((acc, m) => acc + m.activeTasks, 0);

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
                  const isActive = item.name === "Team";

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

      {/* MAIN RESPONSIVE CONTAINER */}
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
              <span className="text-[#9693a3] hidden xs:inline">Workspace</span>
              <span className="text-[#c5c2d1] hidden xs:inline">/</span>
              <strong className="font-semibold text-[#181526] truncate">
                Team
              </strong>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <label className="hidden md:flex items-center gap-2 bg-[#f8f7fc] border border-[#ece9f5] focus-within:border-[#7c5dfa] rounded-xl px-3 py-1.5 w-60 lg:w-72 transition-colors">
              <Search size={15} className="text-[#9693a3] shrink-0" />
              <input
                placeholder="Search members, roles, projects..."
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

        <div className="w-full max-w-full flex-1 px-4 sm:px-6 py-5 space-y-5">
          {/* HEADER ROW */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="min-w-0">
              <p className="text-[11px] font-semibold tracking-wider text-[#7c5dfa] uppercase">
                STUDIO WORKSPACE · TEAM
              </p>
              <h1 className="mt-1 text-2xl sm:text-[28px] font-bold tracking-tight">
                Team
              </h1>
              <p className="mt-0.5 text-sm text-[#68647a]">
                Manage workspace members, roles, active projects, and weekly workload.
              </p>
            </div>

            <button
              type="button"
              onClick={() => {
                setFormError("");
                setShowInviteModal(true);
              }}
              className="inline-flex items-center justify-center gap-2 bg-[#7c5dfa] hover:bg-[#6b4ce6] text-white text-sm font-medium px-4 py-2.5 rounded-xl transition-colors shrink-0 w-full sm:w-auto"
            >
              <UserPlus size={17} />
              Invite member
            </button>
          </div>

          {/* MOBILE SEARCH INPUT */}
          <label className="flex md:hidden items-center gap-2 bg-white border border-[#ece9f5] focus-within:border-[#7c5dfa] rounded-xl px-3.5 py-2.5 w-full transition-colors">
            <Search size={15} className="text-[#9693a3] shrink-0" />
            <input
              placeholder="Search members, roles, or projects..."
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
                <X size={14} />
              </button>
            )}
          </label>

          {/* SUMMARY CARDS */}
          <div className="grid grid-cols-1 xs:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 w-full">
            <TeamSummaryCard
              label="Total members"
              value={String(members.length)}
              sub="Studio workspace"
              icon={<Users size={18} className="text-[#7c5dfa]" />}
            />
            <TeamSummaryCard
              label="Active now"
              value={String(activeCount)}
              sub="Available for handoffs"
              icon={<ShieldCheck size={18} className="text-emerald-600" />}
            />
            <TeamSummaryCard
              label="Open tasks"
              value={String(totalOpenTasks)}
              sub="Across active sprints"
              icon={<ListTodo size={18} className="text-sky-600" />}
            />
            <TeamSummaryCard
              label="Avg workload"
              value={`${avgWorkload}%`}
              sub="Weekly capacity"
              icon={<Activity size={18} className="text-amber-600" />}
            />
          </div>

          {/* FILTER PILLS */}
          <div className="bg-white rounded-2xl border border-[#ece9f5] p-3.5 sm:p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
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

            <span className="text-xs text-[#9693a3]">
              Showing {filteredMembers.length} of {members.length} members
            </span>
          </div>

          {/* TEAM MEMBER CARDS */}
          {filteredMembers.length === 0 ? (
            <div className="bg-white rounded-2xl border border-[#ece9f5] p-10 text-center space-y-3">
              <p className="text-sm font-semibold text-[#181526]">
                No team members match your filter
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
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 w-full">
              {filteredMembers.map((member) => (
                <article
                  key={member.id}
                  onClick={() => setSelectedMember(member)}
                  className="bg-white rounded-2xl border border-[#ece9f5] p-4 sm:p-5 flex flex-col justify-between gap-4 hover:border-[#7c5dfa]/50 cursor-pointer transition-colors min-w-0"
                >
                  <div className="space-y-3">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <div
                          className={`w-11 h-11 rounded-full font-semibold text-xs flex items-center justify-center shrink-0 ${member.avatarClass}`}
                        >
                          {member.initials}
                        </div>
                        <div className="min-w-0">
                          <h2 className="text-sm sm:text-base font-semibold text-[#181526] truncate">
                            {member.name}
                          </h2>
                          <p className="text-xs text-[#68647a] truncate">
                            {member.role}
                          </p>
                        </div>
                      </div>

                      <MemberStatusPill status={member.status} />
                    </div>

                    <p className="text-xs text-[#9693a3] truncate">
                      {member.email} · {member.department}
                    </p>

                    <div className="flex flex-wrap gap-1.5">
                      {member.projects.map((proj) => (
                        <span
                          key={proj}
                          className="text-[11px] font-medium px-2.5 py-0.5 rounded-md bg-[#f8f7fc] border border-[#ece9f5] text-[#68647a]"
                        >
                          {proj}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-2 pt-2 border-t border-[#f1eff8]">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-[#68647a]">
                        Workload ({member.activeTasks} tasks)
                      </span>
                      <strong className="font-semibold text-[#181526]">
                        {member.workload}%
                      </strong>
                    </div>
                    <div className="w-full h-2 rounded-full bg-[#f1eff8] overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-300 ${
                          member.workload >= 85
                            ? "bg-amber-500"
                            : "bg-[#7c5dfa]"
                        }`}
                        style={{ width: `${member.workload}%` }}
                      />
                    </div>
                  </div>
                </article>
              ))}
            </div>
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

      {/* MEMBER DETAILS MODAL */}
      {selectedMember && (
        <div
          onClick={() => setSelectedMember(null)}
          className="fixed inset-0 z-50 bg-[#141023]/45 flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md bg-white rounded-2xl border border-[#ece9f5] p-6 shadow-xl space-y-5"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <div
                  className={`w-12 h-12 rounded-full font-bold text-xs flex items-center justify-center shrink-0 ${selectedMember.avatarClass}`}
                >
                  {selectedMember.initials}
                </div>
                <div className="min-w-0">
                  <h2 className="text-lg font-bold text-[#181526] truncate">
                    {selectedMember.name}
                  </h2>
                  <p className="text-xs text-[#68647a] truncate">
                    {selectedMember.role}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setSelectedMember(null)}
                aria-label="Close member details"
                className="p-1.5 rounded-lg text-[#9693a3] hover:bg-[#f8f7fc]"
              >
                <X size={18} />
              </button>
            </div>

            <div className="space-y-2 text-xs bg-[#f8f7fc] rounded-xl p-3.5 border border-[#ece9f5]">
              <div className="flex items-center gap-2 text-[#68647a]">
                <Mail size={14} className="text-[#9693a3] shrink-0" />
                <span className="truncate">{selectedMember.email}</span>
              </div>
              <div className="flex items-center justify-between pt-1">
                <span className="text-[#9693a3]">Department</span>
                <strong className="text-[#181526]">
                  {selectedMember.department}
                </strong>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#9693a3]">Active tasks</span>
                <strong className="text-[#181526]">
                  {selectedMember.activeTasks}
                </strong>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#9693a3]">Weekly workload</span>
                <strong className="text-[#181526]">
                  {selectedMember.workload}%
                </strong>
              </div>
            </div>

            <div className="flex items-center justify-between gap-3 pt-1">
              {selectedMember.id !== "member-em" ? (
                <button
                  type="button"
                  onClick={() =>
                    handleRemoveMember(selectedMember.id, selectedMember.name)
                  }
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold text-rose-600 bg-rose-50 hover:bg-rose-100"
                >
                  <Trash2 size={14} />
                  Remove
                </button>
              ) : (
                <span className="text-xs text-[#9693a3]">Workspace owner</span>
              )}

              <button
                type="button"
                onClick={() => setSelectedMember(null)}
                className="px-4 py-2 rounded-xl bg-[#7c5dfa] hover:bg-[#6b4ce6] text-white text-xs font-semibold"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}

      {/* INVITE MEMBER MODAL */}
      {showInviteModal && (
        <div
          onClick={() => setShowInviteModal(false)}
          className="fixed inset-0 z-50 bg-[#141023]/45 flex items-center justify-center p-4"
        >
          <form
            onSubmit={handleInviteMember}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md bg-white rounded-2xl border border-[#ece9f5] p-6 shadow-xl space-y-4"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold">Invite team member</h2>
                <p className="text-xs text-[#9693a3]">
                  Add a collaborator to Studio workspace.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowInviteModal(false)}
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
                <span>Full name *</span>
                <input
                  type="text"
                  autoFocus
                  required
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    if (formError) setFormError("");
                  }}
                  placeholder="e.g. Tariq Hasan"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#e3dff0] text-sm focus:outline-none focus:border-[#7c5dfa]"
                />
              </label>

              <label className="block space-y-1 text-xs font-medium">
                <span>Work email *</span>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (formError) setFormError("");
                  }}
                  placeholder="e.g. tariq@flowboard.studio"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#e3dff0] text-sm focus:outline-none focus:border-[#7c5dfa]"
                />
              </label>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <label className="block space-y-1 text-xs font-medium">
                  <span>Role</span>
                  <select
                    value={role}
                    onChange={(e) => setRole(e.target.value as MemberRole)}
                    className="w-full px-3 py-2.5 rounded-xl border border-[#e3dff0] text-sm bg-white focus:outline-none focus:border-[#7c5dfa]"
                  >
                    <option value="Frontend Engineer">Frontend Engineer</option>
                    <option value="Backend Engineer">Backend Engineer</option>
                    <option value="Product Designer">Product Designer</option>
                    <option value="Project Manager">Project Manager</option>
                    <option value="Workspace Admin">Workspace Admin</option>
                  </select>
                </label>

                <label className="block space-y-1 text-xs font-medium">
                  <span>Department</span>
                  <input
                    type="text"
                    value={department}
                    onChange={(e) => setDepartment(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#e3dff0] text-sm focus:outline-none focus:border-[#7c5dfa]"
                  />
                </label>
              </div>

              <label className="block space-y-1 text-xs font-medium">
                <span>Assigned projects (comma-separated)</span>
                <input
                  type="text"
                  value={projectInput}
                  onChange={(e) => setProjectInput(e.target.value)}
                  placeholder="Website redesign, Mobile banking app"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#e3dff0] text-sm focus:outline-none focus:border-[#7c5dfa]"
                />
              </label>
            </div>

            <div className="pt-2 flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setShowInviteModal(false)}
                className="px-4 py-2 rounded-xl border border-[#ece9f5] text-xs font-semibold text-[#68647a] hover:bg-[#f8f7fc]"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#7c5dfa] hover:bg-[#6b4ce6] text-white text-xs font-semibold"
              >
                <Plus size={16} />
                Send invite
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

function MemberStatusPill({ status }: { status: MemberStatus }) {
  const styles: Record<MemberStatus, string> = {
    Active: "bg-emerald-50 text-emerald-700",
    "In a meeting": "bg-[#f3effe] text-[#7c5dfa]",
    Away: "bg-amber-50 text-amber-700",
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 text-[11px] font-medium px-2.5 py-1 rounded-full shrink-0 ${styles[status]}`}
    >
      <span className="w-1.5 h-1.5 rounded-full bg-current" />
      {status}
    </span>
  );
}

function TeamSummaryCard({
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
      <p className="mt-1 text-xs text-[#9693a3] truncate">{sub}</p>
    </div>
  );
}