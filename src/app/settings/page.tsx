"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import {
  Activity,
  ArrowLeft,
  ArrowUpRight,
  Bell,
  Building2,
  ChartNoAxesCombined,
  Check,
  CheckCircle2,
  ChevronDown,
  CircleHelp,
  Command,
  FileCheck2,
  FolderKanban,
  KeyRound,
  LayoutDashboard,
  ListTodo,
  Menu,
  MessageSquare,
  MoreHorizontal,
  Plus,
  Save,
  Settings,
  ShieldCheck,
  Sparkles,
  UserCog,
  Users,
  X,
} from "lucide-react";

type SettingsTab = "general" | "profile" | "notifications" | "security";

type WorkspaceSettings = {
  workspaceName: string;
  workspaceSlug: string;
  timezone: string;
  defaultProjectView: "Table" | "Board";
  fullName: string;
  email: string;
  roleTitle: string;
  emailDigest: boolean;
  taskAssignments: boolean;
  mentionAlerts: boolean;
  weeklySummary: boolean;
  twoFactorEnabled: boolean;
  requireSso: boolean;
};

const SETTINGS_STORAGE_KEY = "flowboard_settings_v1";

const defaultSettings: WorkspaceSettings = {
  workspaceName: "Studio workspace",
  workspaceSlug: "studio-workspace",
  timezone: "Asia/Dhaka (GMT+6)",
  defaultProjectView: "Table",
  fullName: "Emamur Rashid",
  email: "emamur@flowboard.app",
  roleTitle: "Workspace admin",
  emailDigest: true,
  taskAssignments: true,
  mentionAlerts: true,
  weeklySummary: false,
  twoFactorEnabled: true,
  requireSso: false,
};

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

export default function SettingsPage() {
  const router = useRouter();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<SettingsTab>("general");
  const [form, setForm] = useState<WorkspaceSettings>(defaultSettings);
  const [notice, setNotice] = useState("");
  const [hydrated, setHydrated] = useState(false);

  // Quick-create project via /api/projects
  const [projectName, setProjectName] = useState("");
  const [creatingProject, setCreatingProject] = useState(false);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(SETTINGS_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as Partial<WorkspaceSettings>;
        setForm((prev) => ({ ...prev, ...parsed }));
      }
    } catch {
      // Ignore storage read errors
    } finally {
      setHydrated(true);
    }
  }, []);

  function showToast(msg: string) {
    setNotice(msg);
    setTimeout(() => setNotice(""), 2600);
  }

  function handleSave(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!hydrated) return;
    try {
      window.localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(form));
    } catch {
      // Ignore storage write errors
    }
    showToast("Settings saved successfully");
  }

  function handleReset() {
    setForm(defaultSettings);
    try {
      window.localStorage.removeItem(SETTINGS_STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
    showToast("Settings restored to defaults");
  }

  async function handleCreateProject(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const cleanName = projectName.trim();
    if (!cleanName) return;

    setCreatingProject(true);
    try {
      const res = await fetch("/api/projects", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: cleanName }),
      });
      const data = await res.json();

      if (!res.ok) {
        showToast(data.error ?? "Failed to create project");
        return;
      }

      setProjectName("");
      showToast(`Project "${data.project?.name ?? cleanName}" created`);
    } catch {
      showToast("Network error while creating project");
    } finally {
      setCreatingProject(false);
    }
  }

  const tabs: { id: SettingsTab; label: string; icon: typeof Building2 }[] = [
    { id: "general", label: "Workspace", icon: Building2 },
    { id: "profile", label: "My Profile", icon: UserCog },
    { id: "notifications", label: "Notifications", icon: Bell },
    { id: "security", label: "Security", icon: ShieldCheck },
  ];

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
                  {form.workspaceName}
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

                  return (
                    <button
                      key={item.name}
                      type="button"
                      onClick={() => {
                        setMobileOpen(false);
                        router.push(item.href);
                      }}
                      className="w-full flex items-center justify-between px-2.5 py-2 rounded-xl text-[13px] font-medium text-[#68647a] hover:bg-[#f8f7fc] hover:text-[#181526] transition-colors"
                    >
                      <span className="flex items-center gap-2.5 min-w-0">
                        <Icon size={17} className="text-[#8e8a9e]" />
                        <span className="truncate">{item.name}</span>
                      </span>

                      {item.count && (
                        <em className="not-italic text-[11px] px-1.5 py-0.5 rounded-md font-semibold bg-[#f4f2fa] text-[#68647a]">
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
            onClick={() => {
              setMobileOpen(false);
              router.push("/settings");
            }}
            className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-xl text-xs font-semibold bg-[#f3effe] text-[#7c5dfa]"
          >
            <Settings size={16} className="text-[#7c5dfa]" />
            <span>Settings</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setMobileOpen(false);
              router.push("/help-and-support");
            }}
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
                  {form.fullName}
                </strong>
                <small className="block text-[11px] text-[#9693a3] truncate">
                  {form.roleTitle}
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
                Settings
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
          {/* PAGE HEADER */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="min-w-0">
              <p className="text-[11px] font-semibold tracking-wider text-[#7c5dfa] uppercase">
                STUDIO WORKSPACE · SETTINGS
              </p>
              <h1 className="mt-1 text-2xl sm:text-[28px] font-bold tracking-tight">
                Settings
              </h1>
              <p className="mt-0.5 text-sm text-[#68647a]">
                Manage workspace preferences, profile details, notifications, and security.
              </p>
            </div>

            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center justify-center gap-2 bg-white hover:bg-[#f8f7fc] text-[#68647a] border border-[#ece9f5] text-xs sm:text-sm font-medium px-4 py-2.5 rounded-xl transition-colors self-start sm:self-auto"
            >
              Reset defaults
            </button>
          </div>

          {/* TABS */}
          <div className="flex flex-wrap gap-2">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const isSelected = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-medium transition-colors ${
                    isSelected
                      ? "bg-[#7c5dfa] text-white"
                      : "bg-white text-[#68647a] border border-[#ece9f5] hover:text-[#181526]"
                  }`}
                >
                  <Icon size={15} />
                  {tab.label}
                </button>
              );
            })}
          </div>

          {/* SETTINGS FORM CARD */}
          <form
            onSubmit={handleSave}
            className="bg-white rounded-2xl border border-[#ece9f5] p-5 sm:p-6 max-w-3xl space-y-6"
          >
            {activeTab === "general" && (
              <div className="space-y-4">
                <div>
                  <h2 className="text-base font-semibold">
                    Workspace Configuration
                  </h2>
                  <p className="text-xs text-[#9693a3]">
                    Update your workspace identity and default project layout.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <label className="block space-y-1.5 text-xs font-medium">
                    <span>Workspace name</span>
                    <input
                      type="text"
                      value={form.workspaceName}
                      onChange={(e) =>
                        setForm({ ...form, workspaceName: e.target.value })
                      }
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#e3dff0] text-sm focus:outline-none focus:border-[#7c5dfa]"
                    />
                  </label>

                  <label className="block space-y-1.5 text-xs font-medium">
                    <span>Workspace URL slug</span>
                    <input
                      type="text"
                      value={form.workspaceSlug}
                      onChange={(e) =>
                        setForm({ ...form, workspaceSlug: e.target.value })
                      }
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#e3dff0] text-sm focus:outline-none focus:border-[#7c5dfa]"
                    />
                  </label>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <label className="block space-y-1.5 text-xs font-medium">
                    <span>Timezone</span>
                    <select
                      value={form.timezone}
                      onChange={(e) =>
                        setForm({ ...form, timezone: e.target.value })
                      }
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#e3dff0] text-sm bg-white focus:outline-none focus:border-[#7c5dfa]"
                    >
                      <option value="Asia/Dhaka (GMT+6)">
                        Asia/Dhaka (GMT+6)
                      </option>
                      <option value="UTC (GMT+0)">UTC (GMT+0)</option>
                      <option value="America/New_York (EST)">
                        America/New_York (EST)
                      </option>
                      <option value="Europe/London (GMT)">
                        Europe/London (GMT)
                      </option>
                    </select>
                  </label>

                  <label className="block space-y-1.5 text-xs font-medium">
                    <span>Default project view</span>
                    <select
                      value={form.defaultProjectView}
                      onChange={(e) =>
                        setForm({
                          ...form,
                          defaultProjectView: e.target.value as
                            | "Table"
                            | "Board",
                        })
                      }
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#e3dff0] text-sm bg-white focus:outline-none focus:border-[#7c5dfa]"
                    >
                      <option value="Table">Table view</option>
                      <option value="Board">Kanban board</option>
                    </select>
                  </label>
                </div>
              </div>
            )}

            {activeTab === "profile" && (
              <div className="space-y-4">
                <div>
                  <h2 className="text-base font-semibold">Admin Profile</h2>
                  <p className="text-xs text-[#9693a3]">
                    Your personal details displayed across projects, tasks, and messages.
                  </p>
                </div>

                <div className="flex items-center gap-3.5 p-3.5 rounded-xl bg-[#f8f7fc] border border-[#ece9f5]">
                  <div className="w-12 h-12 rounded-full bg-[#7c5dfa] text-white text-sm font-bold flex items-center justify-center shrink-0">
                    EM
                  </div>
                  <div>
                    <strong className="block text-sm font-semibold">
                      {form.fullName}
                    </strong>
                    <span className="text-xs text-[#68647a]">{form.email}</span>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <label className="block space-y-1.5 text-xs font-medium">
                    <span>Full name</span>
                    <input
                      type="text"
                      value={form.fullName}
                      onChange={(e) =>
                        setForm({ ...form, fullName: e.target.value })
                      }
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#e3dff0] text-sm focus:outline-none focus:border-[#7c5dfa]"
                    />
                  </label>

                  <label className="block space-y-1.5 text-xs font-medium">
                    <span>Role title</span>
                    <input
                      type="text"
                      value={form.roleTitle}
                      onChange={(e) =>
                        setForm({ ...form, roleTitle: e.target.value })
                      }
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#e3dff0] text-sm focus:outline-none focus:border-[#7c5dfa]"
                    />
                  </label>
                </div>

                <label className="block space-y-1.5 text-xs font-medium">
                  <span>Email address</span>
                  <input
                    type="email"
                    value={form.email}
                    onChange={(e) =>
                      setForm({ ...form, email: e.target.value })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#e3dff0] text-sm focus:outline-none focus:border-[#7c5dfa]"
                  />
                </label>
              </div>
            )}

            {activeTab === "notifications" && (
              <div className="space-y-4">
                <div>
                  <h2 className="text-base font-semibold">
                    Notification Preferences
                  </h2>
                  <p className="text-xs text-[#9693a3]">
                    Control which updates trigger alerts in Flowboard.
                  </p>
                </div>

                <div className="divide-y divide-[#f1eff8]">
                  <ToggleRow
                    title="Task assignments"
                    description="Notify me when a task is assigned or reassigned to me."
                    checked={form.taskAssignments}
                    onToggle={() =>
                      setForm({
                        ...form,
                        taskAssignments: !form.taskAssignments,
                      })
                    }
                  />
                  <ToggleRow
                    title="Direct messages & mentions"
                    description="Alert me immediately when someone mentions me in a project."
                    checked={form.mentionAlerts}
                    onToggle={() =>
                      setForm({ ...form, mentionAlerts: !form.mentionAlerts })
                    }
                  />
                  <ToggleRow
                    title="Daily activity digest"
                    description="Receive a morning summary of overdue and upcoming tasks."
                    checked={form.emailDigest}
                    onToggle={() =>
                      setForm({ ...form, emailDigest: !form.emailDigest })
                    }
                  />
                  <ToggleRow
                    title="Weekly executive report"
                    description="Send weekly project velocity metrics every Monday."
                    checked={form.weeklySummary}
                    onToggle={() =>
                      setForm({ ...form, weeklySummary: !form.weeklySummary })
                    }
                  />
                </div>
              </div>
            )}

            {activeTab === "security" && (
              <div className="space-y-4">
                <div>
                  <h2 className="text-base font-semibold">
                    Access & Security
                  </h2>
                  <p className="text-xs text-[#9693a3]">
                    Protect workspace data and member authentication.
                  </p>
                </div>

                <div className="divide-y divide-[#f1eff8]">
                  <ToggleRow
                    title="Two-factor authentication (2FA)"
                    description="Require a verification code when signing in from new devices."
                    checked={form.twoFactorEnabled}
                    onToggle={() =>
                      setForm({
                        ...form,
                        twoFactorEnabled: !form.twoFactorEnabled,
                      })
                    }
                  />
                  <ToggleRow
                    title="Enforce workspace SSO"
                    description="Require team members to log in with your organization identity provider."
                    checked={form.requireSso}
                    onToggle={() =>
                      setForm({ ...form, requireSso: !form.requireSso })
                    }
                  />
                </div>

                <div className="p-3.5 rounded-xl bg-[#f8f7fc] border border-[#ece9f5] flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <KeyRound size={17} className="text-[#7c5dfa] shrink-0" />
                    <div>
                      <strong className="block text-xs font-semibold">
                        Workspace API Key
                      </strong>
                      <small className="text-[11px] text-[#9693a3]">
                        fb_live_••••••••••••••••89d4
                      </small>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => showToast("API key copied to clipboard")}
                    className="px-3 py-1.5 rounded-lg bg-white border border-[#ece9f5] text-xs font-semibold text-[#68647a] hover:text-[#181526]"
                  >
                    Copy key
                  </button>
                </div>
              </div>
            )}

            <div className="pt-4 border-t border-[#f1eff8] flex items-center justify-end gap-2.5">
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#7c5dfa] hover:bg-[#6b4ce6] text-white text-xs sm:text-sm font-semibold transition-colors"
              >
                <Save size={15} />
                Save changes
              </button>
            </div>
          </form>

          {/* QUICK CREATE PROJECT VIA /api/projects */}
          <form
            onSubmit={handleCreateProject}
            className="bg-white rounded-2xl border border-[#ece9f5] p-5 sm:p-6 max-w-3xl space-y-4"
          >
            <div>
              <h2 className="text-base font-semibold">Quick Create Project</h2>
              <p className="text-xs text-[#9693a3]">
                Creates a project via <code className="text-[#7c5dfa]">POST /api/projects</code>.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              <input
                type="text"
                required
                value={projectName}
                onChange={(e) => setProjectName(e.target.value)}
                placeholder="e.g. Mobile App V2"
                className="flex-1 px-3.5 py-2.5 rounded-xl border border-[#e3dff0] text-sm focus:outline-none focus:border-[#7c5dfa]"
              />
              <button
                type="submit"
                disabled={creatingProject}
                className="inline-flex items-center justify-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#7c5dfa] hover:bg-[#6b4ce6] disabled:opacity-60 text-white text-xs sm:text-sm font-semibold transition-colors shrink-0"
              >
                <Plus size={16} />
                {creatingProject ? "Creating..." : "Create project"}
              </button>
            </div>
          </form>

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

function ToggleRow({
  title,
  description,
  checked,
  onToggle,
}: {
  title: string;
  description: string;
  checked: boolean;
  onToggle: () => void;
}) {
  return (
    <div className="py-3.5 flex items-center justify-between gap-4">
      <div>
        <strong className="block text-sm font-medium text-[#181526]">
          {title}
        </strong>
        <small className="block text-xs text-[#9693a3] mt-0.5">
          {description}
        </small>
      </div>

      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={onToggle}
        className={`w-11 h-6 rounded-full p-0.5 transition-colors shrink-0 flex items-center ${
          checked
            ? "bg-[#7c5dfa] justify-end"
            : "bg-[#dcd8ea] justify-start"
        }`}
      >
        <span className="w-5 h-5 rounded-full bg-white shadow-xs flex items-center justify-center">
          {checked && <Check size={11} className="text-[#7c5dfa]" />}
        </span>
      </button>
    </div>
  );
}