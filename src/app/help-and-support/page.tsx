"use client";

import { useMemo, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import {
  Activity,
  ArrowLeft,
  ArrowUpRight,
  Bell,
  BookOpen,
  ChartNoAxesCombined,
  CheckCircle2,
  ChevronDown,
  CircleHelp,
  Command,
  FileCheck2,
  FolderKanban,
  LayoutDashboard,
  LifeBuoy,
  ListTodo,
  Mail,
  Menu,
  MessageSquare,
  MoreHorizontal,
  Search,
  Send,
  Settings,
  Sparkles,
  Users,
  X,
} from "lucide-react";

type FaqItem = {
  id: string;
  category: "Workspace" | "Projects & Tasks" | "Reports & Billing";
  question: string;
  answer: string;
};

type SupportTicket = {
  id: string;
  subject: string;
  category: string;
  priority: "Normal" | "High";
  status: "Open" | "Resolved";
  updatedAt: string;
};

const faqItems: FaqItem[] = [
  {
    id: "faq-1",
    category: "Projects & Tasks",
    question: "How do I create a new project and track progress?",
    answer:
      "Click '+ New project' on the Overview page or open the Projects page to add projects, adjust completion percentages, and filter by status.",
  },
  {
    id: "faq-2",
    category: "Workspace",
    question: "How do team messages and direct threads work?",
    answer:
      "Open Messages from the sidebar or top header to filter direct chats and channels, search conversations, or compose a new message thread.",
  },
  {
    id: "faq-3",
    category: "Reports & Billing",
    question: "How can I export project performance reports to CSV?",
    answer:
      "Go to Reports under Insights, choose your time range (Last 6 months or Last 30 days), and click 'Export CSV' to download a spreadsheet of project metrics.",
  },
  {
    id: "faq-4",
    category: "Workspace",
    question: "Where can I update workspace name, timezone, or security settings?",
    answer:
      "Click 'Settings' near the bottom of the sidebar to switch between Workspace, My Profile, Notifications, and Security tabs and save your preferences.",
  },
];

const initialTickets: SupportTicket[] = [
  {
    id: "SUP-104",
    subject: "Custom domain setup for Studio workspace",
    category: "Workspace",
    priority: "Normal",
    status: "Open",
    updatedAt: "Today",
  },
  {
    id: "SUP-098",
    subject: "CSV column formatting for milestone exports",
    category: "Reports & Billing",
    priority: "Normal",
    status: "Resolved",
    updatedAt: "Dec 5, 2026",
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

export default function HelpAndSupportPage() {
  const router = useRouter();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchFaq, setSearchFaq] = useState("");
  const [openFaqId, setOpenFaqId] = useState<string>("faq-1");
  const [tickets, setTickets] = useState<SupportTicket[]>(initialTickets);

  const [subject, setSubject] = useState("");
  const [category, setCategory] = useState("Projects & Tasks");
  const [priority, setPriority] = useState<"Normal" | "High">("Normal");
  const [description, setDescription] = useState("");
  const [notice, setNotice] = useState("");

  const filteredFaqs = useMemo(
    () =>
      faqItems.filter((item) =>
        `${item.question} ${item.answer} ${item.category}`
          .toLowerCase()
          .includes(searchFaq.toLowerCase())
      ),
    [searchFaq]
  );

  function showToast(msg: string) {
    setNotice(msg);
    setTimeout(() => setNotice(""), 2600);
  }

  function handleSubmitTicket(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!subject.trim() || !description.trim()) return;

    const newTicket: SupportTicket = {
      id: `SUP-${Math.floor(105 + Math.random() * 890)}`,
      subject: subject.trim(),
      category,
      priority,
      status: "Open",
      updatedAt: "Just now",
    };

    setTickets((prev) => [newTicket, ...prev]);
    setSubject("");
    setDescription("");
    setPriority("Normal");
    showToast(`Support ticket ${newTicket.id} submitted`);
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
            className="w-full flex items-center gap-2.5 px-2.5 py-1.5 rounded-xl text-xs font-medium text-[#68647a] hover:bg-[#f8f7fc] hover:text-[#181526]"
          >
            <Settings size={16} />
            <span>Settings</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setMobileOpen(false);
              router.push("/help-and-support");
            }}
            className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-xl text-xs font-semibold bg-[#f3effe] text-[#7c5dfa]"
          >
            <CircleHelp size={16} className="text-[#7c5dfa]" />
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
                Help & support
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
                STUDIO WORKSPACE · HELP & SUPPORT
              </p>
              <h1 className="mt-1 text-2xl sm:text-[28px] font-bold tracking-tight">
                Help & support
              </h1>
              <p className="mt-0.5 text-sm text-[#68647a]">
                Search documentation, browse answers, or send a request to support.
              </p>
            </div>

            <a
              href="mailto:support@flowboard.app"
              className="inline-flex items-center justify-center gap-2 bg-white hover:bg-[#f8f7fc] text-[#7c5dfa] border border-[#e3dff0] text-xs sm:text-sm font-medium px-4 py-2.5 rounded-xl transition-colors self-start sm:self-auto"
            >
              <Mail size={16} />
              support@flowboard.app
            </a>
          </div>

          {/* QUICK RESOURCE CARDS */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-white rounded-2xl border border-[#ece9f5] p-4 sm:p-5 space-y-2">
              <div className="w-9 h-9 rounded-xl bg-[#f3effe] text-[#7c5dfa] flex items-center justify-center">
                <BookOpen size={18} />
              </div>
              <h2 className="text-sm font-semibold">Getting Started Guide</h2>
              <p className="text-xs text-[#68647a] leading-relaxed">
                Set up projects, assign tasks, and organize sprints across your team.
              </p>
              <button
                type="button"
                onClick={() => router.push("/projects")}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#7c5dfa] hover:underline pt-1"
              >
                Open projects
                <ArrowUpRight size={14} />
              </button>
            </div>

            <div className="bg-white rounded-2xl border border-[#ece9f5] p-4 sm:p-5 space-y-2">
              <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                <LifeBuoy size={18} />
              </div>
              <h2 className="text-sm font-semibold">Workspace & Reports</h2>
              <p className="text-xs text-[#68647a] leading-relaxed">
                Track completion trends, export CSV data, and review team output.
              </p>
              <button
                type="button"
                onClick={() => router.push("/reports")}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#7c5dfa] hover:underline pt-1"
              >
                View reports
                <ArrowUpRight size={14} />
              </button>
            </div>

            <div className="bg-white rounded-2xl border border-[#ece9f5] p-4 sm:p-5 space-y-2">
              <div className="w-9 h-9 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center">
                <Settings size={18} />
              </div>
              <h2 className="text-sm font-semibold">Account & Security</h2>
              <p className="text-xs text-[#68647a] leading-relaxed">
                Update workspace details, notification alerts, and authentication rules.
              </p>
              <button
                type="button"
                onClick={() => router.push("/settings")}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#7c5dfa] hover:underline pt-1"
              >
                Go to settings
                <ArrowUpRight size={14} />
              </button>
            </div>
          </div>

          {/* FAQ + TICKET FORM GRID */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
            {/* FAQ SECTION */}
            <section className="lg:col-span-7 bg-white rounded-2xl border border-[#ece9f5] p-4 sm:p-5 space-y-4">
              <div>
                <h2 className="text-base font-semibold">
                  Frequently asked questions
                </h2>
                <p className="text-xs text-[#9693a3]">
                  Quick answers to common questions about Flowboard
                </p>
              </div>

              <label className="flex items-center gap-2 bg-[#f8f7fc] border border-[#ece9f5] focus-within:border-[#7c5dfa] rounded-xl px-3 py-2 transition-colors">
                <Search size={15} className="text-[#9693a3] shrink-0" />
                <input
                  value={searchFaq}
                  onChange={(e) => setSearchFaq(e.target.value)}
                  placeholder="Search help articles..."
                  className="bg-transparent text-xs text-[#181526] placeholder:text-[#9693a3] focus:outline-none w-full"
                />
              </label>

              <div className="divide-y divide-[#f1eff8]">
                {filteredFaqs.map((item) => {
                  const isOpen = openFaqId === item.id;
                  return (
                    <div key={item.id} className="py-3">
                      <button
                        type="button"
                        onClick={() =>
                          setOpenFaqId((prev) => (prev === item.id ? "" : item.id))
                        }
                        className="w-full flex items-center justify-between gap-3 text-left"
                      >
                        <div className="space-y-1">
                          <span className="inline-block text-[10px] font-semibold px-2 py-0.5 rounded-md bg-[#f3effe] text-[#7c5dfa]">
                            {item.category}
                          </span>
                          <strong className="block text-sm font-semibold text-[#181526]">
                            {item.question}
                          </strong>
                        </div>
                        <ChevronDown
                          size={16}
                          className={`text-[#68647a] shrink-0 transition-transform ${
                            isOpen ? "rotate-180" : ""
                          }`}
                        />
                      </button>

                      {isOpen && (
                        <p className="mt-2 text-xs text-[#68647a] leading-relaxed pr-6">
                          {item.answer}
                        </p>
                      )}
                    </div>
                  );
                })}

                {filteredFaqs.length === 0 && (
                  <div className="py-8 text-center text-xs text-[#9693a3]">
                    No help topics match your search.
                  </div>
                )}
              </div>
            </section>

            {/* CONTACT SUPPORT FORM + RECENT TICKETS */}
            <div className="lg:col-span-5 space-y-4">
              <form
                onSubmit={handleSubmitTicket}
                className="bg-white rounded-2xl border border-[#ece9f5] p-4 sm:p-5 space-y-3.5"
              >
                <div>
                  <h2 className="text-base font-semibold">Contact support</h2>
                  <p className="text-xs text-[#9693a3]">
                    Send a ticket and we'll get back to your workspace.
                  </p>
                </div>

                <label className="block space-y-1 text-xs font-medium">
                  <span>Subject *</span>
                  <input
                    type="text"
                    required
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    placeholder="e.g. Need help with task permissions"
                    className="w-full px-3 py-2 rounded-xl border border-[#e3dff0] text-xs sm:text-sm focus:outline-none focus:border-[#7c5dfa]"
                  />
                </label>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <label className="block space-y-1 text-xs font-medium">
                    <span>Category</span>
                    <select
                      value={category}
                      onChange={(e) => setCategory(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-[#e3dff0] text-xs sm:text-sm bg-white focus:outline-none focus:border-[#7c5dfa]"
                    >
                      <option value="Projects & Tasks">Projects & Tasks</option>
                      <option value="Workspace">Workspace</option>
                      <option value="Reports & Billing">
                        Reports & Billing
                      </option>
                    </select>
                  </label>

                  <label className="block space-y-1 text-xs font-medium">
                    <span>Priority</span>
                    <select
                      value={priority}
                      onChange={(e) =>
                        setPriority(e.target.value as "Normal" | "High")
                      }
                      className="w-full px-3 py-2 rounded-xl border border-[#e3dff0] text-xs sm:text-sm bg-white focus:outline-none focus:border-[#7c5dfa]"
                    >
                      <option value="Normal">Normal</option>
                      <option value="High">High</option>
                    </select>
                  </label>
                </div>

                <label className="block space-y-1 text-xs font-medium">
                  <span>How can we help? *</span>
                  <textarea
                    rows={4}
                    required
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Describe the issue or question..."
                    className="w-full px-3 py-2 rounded-xl border border-[#e3dff0] text-xs sm:text-sm focus:outline-none focus:border-[#7c5dfa] resize-none"
                  />
                </label>

                <button
                  type="submit"
                  className="w-full inline-flex items-center justify-center gap-1.5 bg-[#7c5dfa] hover:bg-[#6b4ce6] text-white text-xs sm:text-sm font-medium px-4 py-2.5 rounded-xl transition-colors"
                >
                  <Send size={15} />
                  Submit support request
                </button>
              </form>

              <section className="bg-white rounded-2xl border border-[#ece9f5] p-4 sm:p-5 space-y-3">
                <h3 className="text-sm font-semibold">Recent support tickets</h3>
                <div className="divide-y divide-[#f1eff8]">
                  {tickets.map((ticket) => (
                    <div
                      key={ticket.id}
                      className="py-2.5 flex items-center justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <strong className="block text-xs font-semibold text-[#181526] truncate">
                          {ticket.id} · {ticket.subject}
                        </strong>
                        <span className="text-[11px] text-[#9693a3]">
                          {ticket.category} · {ticket.updatedAt}
                        </span>
                      </div>

                      <span
                        className={`text-[11px] font-medium px-2 py-0.5 rounded-full shrink-0 ${
                          ticket.status === "Resolved"
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-[#f3effe] text-[#7c5dfa]"
                        }`}
                      >
                        {ticket.status}
                      </span>
                    </div>
                  ))}
                </div>
              </section>
            </div>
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