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
  Check,
  CheckCheck,
  CheckCircle2,
  ChevronDown,
  CircleHelp,
  Command,
  FileCheck2,
  FolderKanban,
  Hash,
  LayoutDashboard,
  ListTodo,
  Menu,
  MessageSquare,
  MoreHorizontal,
  Paperclip,
  Search,
  Send,
  Settings,
  Sparkles,
  Users,
  X,
} from "lucide-react";

type ChatMessage = {
  id: string;
  sender: "them" | "me";
  senderName: string;
  text: string;
  time: string;
};

type Conversation = {
  id: string;
  name: string;
  roleOrChannel: string;
  initials: string;
  avatarClass: string;
  isChannel?: boolean;
  online?: boolean;
  unreadCount: number;
  projectTag: string;
  messages: ChatMessage[];
};

const MESSAGES_STORAGE_KEY = "flowboard_messages_v1";

const initialConversations: Conversation[] = [
  {
    id: "conv-jd",
    name: "Jordan Davis",
    roleOrChannel: "Product Designer · Design Systems",
    initials: "JD",
    avatarClass: "bg-purple-100 text-purple-700",
    online: true,
    unreadCount: 2,
    projectTag: "Website redesign",
    messages: [
      {
        id: "m-1",
        sender: "them",
        senderName: "Jordan Davis",
        text: "Hey Emamur! I uploaded the updated homepage wireframes with the cleaner hero spacing.",
        time: "06:48 AM",
      },
      {
        id: "m-2",
        sender: "them",
        senderName: "Jordan Davis",
        text: "Let me know if you want any tweaks before we hand off the mobile components.",
        time: "06:50 AM",
      },
    ],
  },
  {
    id: "conv-am",
    name: "Amina Mansour",
    roleOrChannel: "Frontend Engineer · Mobile & Web",
    initials: "AM",
    avatarClass: "bg-blue-100 text-blue-700",
    online: true,
    unreadCount: 1,
    projectTag: "Mobile banking app",
    messages: [
      {
        id: "m-3",
        sender: "them",
        senderName: "Amina Mansour",
        text: "Payment flow validation states are in place—running final checks on the confirmation screen.",
        time: "Yesterday",
      },
    ],
  },
  {
    id: "conv-release",
    name: "product-launch",
    roleOrChannel: "Team Channel · 8 members",
    initials: "PL",
    avatarClass: "bg-[#f3effe] text-[#7c5dfa]",
    isChannel: true,
    unreadCount: 0,
    projectTag: "Analytics platform",
    messages: [
      {
        id: "m-4",
        sender: "them",
        senderName: "Sami Khan",
        text: "Sprint milestone checklist is synced for this week's review.",
        time: "Yesterday",
      },
      {
        id: "m-5",
        sender: "me",
        senderName: "Emamur Rashid",
        text: "Awesome, I'll review the project details and task progress before standup.",
        time: "Yesterday",
      },
    ],
  },
  {
    id: "conv-rl",
    name: "Rachel Lin",
    roleOrChannel: "Backend Engineer · Platform & APIs",
    initials: "RL",
    avatarClass: "bg-emerald-100 text-emerald-700",
    online: false,
    unreadCount: 0,
    projectTag: "Analytics platform",
    messages: [
      {
        id: "m-6",
        sender: "them",
        senderName: "Rachel Lin",
        text: "API integration tests passed on staging; event chart queries are averaging under 45ms.",
        time: "Wed",
      },
    ],
  },
];

const quickPrompts = [
  "Looks great—let's ship it!",
  "Can we review this in today's sync?",
  "I'll update the task status shortly.",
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

export default function MessagesPage() {
  const router = useRouter();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [conversations, setConversations] =
    useState<Conversation[]>(initialConversations);
  const [activeId, setActiveId] = useState<string>(initialConversations[0].id);
  const [mobileShowChat, setMobileShowChat] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [unreadOnly, setUnreadOnly] = useState(false);
  const [draft, setDraft] = useState("");

  // When true, messages view is hidden and the compose form is displayed
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [recipientName, setRecipientName] = useState("");
  const [recipientRole, setRecipientRole] = useState("Team Member");
  const [projectTag, setProjectTag] = useState("Website redesign");
  const [firstMessage, setFirstMessage] = useState("");
  const [formError, setFormError] = useState("");

  const [notice, setNotice] = useState("");
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(MESSAGES_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as Conversation[];
        if (Array.isArray(parsed) && parsed.length > 0) {
          setConversations(parsed);
          setActiveId(parsed[0].id);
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
      window.localStorage.setItem(
        MESSAGES_STORAGE_KEY,
        JSON.stringify(conversations)
      );
    } catch {
      // Ignore storage write errors
    }
  }, [conversations, hydrated]);

  const totalUnread = useMemo(
    () => conversations.reduce((sum, c) => sum + c.unreadCount, 0),
    [conversations]
  );

  const filteredConversations = useMemo(() => {
    return conversations.filter((c) => {
      if (unreadOnly && c.unreadCount === 0) return false;
      const lastMsgText = c.messages[c.messages.length - 1]?.text ?? "";
      return `${c.name} ${c.roleOrChannel} ${c.projectTag} ${lastMsgText}`
        .toLowerCase()
        .includes(searchQuery.toLowerCase());
    });
  }, [conversations, searchQuery, unreadOnly]);

  const activeConversation = useMemo(
    () =>
      conversations.find((c) => c.id === activeId) ?? conversations[0] ?? null,
    [conversations, activeId]
  );

  function showToast(msg: string) {
    setNotice(msg);
    setTimeout(() => setNotice(""), 2600);
  }

  function openMessageForm() {
    setFormError("");
    setIsFormOpen(true);
  }

  function selectConversation(id: string) {
    setIsFormOpen(false);
    setActiveId(id);
    setMobileShowChat(true);
    setConversations((prev) =>
      prev.map((c) => (c.id === id ? { ...c, unreadCount: 0 } : c))
    );
  }

  function handleSendMessage(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const text = draft.trim();
    if (!text || !activeConversation) return;

    const nowLabel = new Date().toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });

    const outgoing: ChatMessage = {
      id: `msg-${Date.now()}`,
      sender: "me",
      senderName: "Emamur Rashid",
      text,
      time: nowLabel,
    };

    setConversations((prev) =>
      prev.map((c) =>
        c.id === activeConversation.id
          ? { ...c, unreadCount: 0, messages: [...c.messages, outgoing] }
          : c
      )
    );
    setDraft("");
  }

  function handleCreateConversation(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const cleanName = recipientName.trim();
    const cleanText = firstMessage.trim();

    if (!cleanName || !cleanText) {
      setFormError("Please fill out recipient name and message.");
      return;
    }

    const initials =
      cleanName
        .split(/\s+/)
        .slice(0, 2)
        .map((part) => part[0]?.toUpperCase() ?? "")
        .join("") || "FM";

    const newConv: Conversation = {
      id: `conv-${Date.now()}`,
      name: cleanName,
      roleOrChannel: recipientRole.trim() || "Workspace Member",
      initials,
      avatarClass: "bg-[#f3effe] text-[#7c5dfa]",
      online: true,
      unreadCount: 0,
      projectTag: projectTag.trim() || "Studio workspace",
      messages: [
        {
          id: `msg-${Date.now()}`,
          sender: "me",
          senderName: "Emamur Rashid",
          text: cleanText,
          time: "Just now",
        },
      ],
    };

    setConversations((prev) => [newConv, ...prev]);
    setActiveId(newConv.id);
    setMobileShowChat(true);
    setRecipientName("");
    setFirstMessage("");
    setFormError("");
    setIsFormOpen(false);
    showToast(`Message sent to ${cleanName}`);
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
                  const isActive = item.name === "Messages";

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
                          {item.name === "Messages"
                            ? String(totalUnread)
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
                {isFormOpen ? "Compose Message" : "Messages"}
              </strong>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <button
              type="button"
              aria-label="Notifications"
              onClick={() =>
                showToast(
                  totalUnread > 0
                    ? `You have ${totalUnread} unread messages.`
                    : "All messages read!"
                )
              }
              className="relative w-9 h-9 rounded-xl bg-[#f8f7fc] border border-[#ece9f5] flex items-center justify-center text-[#68647a] hover:text-[#181526]"
            >
              <Bell size={17} />
              {totalUnread > 0 && (
                <span className="w-2 h-2 rounded-full bg-[#7c5dfa] absolute top-2 right-2.5" />
              )}
            </button>

            <div className="w-9 h-9 rounded-full bg-[#7c5dfa] text-white text-xs font-semibold flex items-center justify-center shrink-0">
              EM
            </div>
          </div>
        </header>

        <div className="w-full max-w-full flex-1 px-4 sm:px-6 py-5 space-y-4">
          {/* TOP TITLE & MESSAGE ACTION BUTTON */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="min-w-0">
              <p className="text-[11px] font-semibold tracking-wider text-[#7c5dfa] uppercase">
                STUDIO WORKSPACE · MESSAGES
              </p>
              <h1 className="mt-1 text-2xl sm:text-[28px] font-bold tracking-tight">
                {isFormOpen ? "Send a message" : "Messages"}
              </h1>
              <p className="mt-0.5 text-sm text-[#68647a]">
                {isFormOpen
                  ? "Messages view is hidden while you write your message below."
                  : "Direct messages and project channels across your workspace."}
              </p>
            </div>

            {isFormOpen ? (
              <button
                type="button"
                onClick={() => setIsFormOpen(false)}
                className="inline-flex items-center justify-center gap-2 bg-white hover:bg-[#f8f7fc] text-[#181526] border border-[#ece9f5] text-sm font-medium px-4 py-2.5 rounded-xl transition-colors shrink-0 w-full sm:w-auto"
              >
                <ArrowLeft size={17} />
                Back to messages
              </button>
            ) : (
              <button
                type="button"
                onClick={openMessageForm}
                className="inline-flex items-center justify-center gap-2 bg-[#7c5dfa] hover:bg-[#6b4ce6] text-white text-sm font-medium px-4 py-2.5 rounded-xl transition-colors shrink-0 w-full sm:w-auto"
              >
                <MessageSquare size={17} />
                Message
              </button>
            )}
          </div>

          {/* WHEN MESSAGE BUTTON IS CLICKED: MESSAGES ARE GONE AND FORM APPEARS */}
          {isFormOpen ? (
            <section className="max-w-2xl mx-auto w-full bg-white rounded-2xl border border-[#ece9f5] p-5 sm:p-7 shadow-2xs">
              <div className="flex items-start justify-between gap-3 pb-4 border-b border-[#f1eff8]">
                <div>
                  <h2 className="text-lg font-bold text-[#181526]">
                    New Message Form
                  </h2>
                  <p className="text-xs text-[#9693a3] mt-0.5">
                    Create a message thread and send it straight to your inbox.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setIsFormOpen(false)}
                  aria-label="Close message form"
                  className="p-1.5 rounded-lg text-[#9693a3] hover:bg-[#f8f7fc] hover:text-[#181526]"
                >
                  <X size={18} />
                </button>
              </div>

              <form onSubmit={handleCreateConversation} className="mt-5 space-y-4">
                {formError && (
                  <div className="px-3.5 py-2.5 rounded-xl bg-rose-50 border border-rose-200 text-xs font-medium text-rose-600">
                    {formError}
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <label className="block space-y-1.5 text-xs font-medium">
                    <span>Recipient name *</span>
                    <input
                      type="text"
                      autoFocus
                      required
                      value={recipientName}
                      onChange={(e) => {
                        setRecipientName(e.target.value);
                        if (formError) setFormError("");
                      }}
                      placeholder="e.g. Tariq Hasan"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#e3dff0] text-sm focus:outline-none focus:border-[#7c5dfa]"
                    />
                  </label>

                  <label className="block space-y-1.5 text-xs font-medium">
                    <span>Role or department</span>
                    <input
                      type="text"
                      value={recipientRole}
                      onChange={(e) => setRecipientRole(e.target.value)}
                      placeholder="e.g. Frontend Engineer"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#e3dff0] text-sm focus:outline-none focus:border-[#7c5dfa]"
                    />
                  </label>
                </div>

                <label className="block space-y-1.5 text-xs font-medium">
                  <span>Project</span>
                  <input
                    type="text"
                    value={projectTag}
                    onChange={(e) => setProjectTag(e.target.value)}
                    placeholder="e.g. Website redesign"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#e3dff0] text-sm focus:outline-none focus:border-[#7c5dfa]"
                  />
                </label>

                <label className="block space-y-1.5 text-xs font-medium">
                  <span>Message *</span>
                  <textarea
                    rows={5}
                    required
                    value={firstMessage}
                    onChange={(e) => {
                      setFirstMessage(e.target.value);
                      if (formError) setFormError("");
                    }}
                    placeholder="Write your message here..."
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#e3dff0] text-sm focus:outline-none focus:border-[#7c5dfa] resize-none"
                  />
                </label>

                <div className="pt-2 flex flex-col-reverse sm:flex-row items-center justify-end gap-2.5">
                  <button
                    type="button"
                    onClick={() => setIsFormOpen(false)}
                    className="w-full sm:w-auto px-4 py-2.5 rounded-xl border border-[#ece9f5] text-xs font-semibold text-[#68647a] hover:bg-[#f8f7fc]"
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#7c5dfa] hover:bg-[#6b4ce6] text-white text-xs font-semibold"
                  >
                    <Check size={15} />
                    Send message
                  </button>
                </div>
              </form>
            </section>
          ) : (
            <>
              {/* SUMMARY CARDS */}
              <div className="grid grid-cols-1 xs:grid-cols-3 gap-3 sm:gap-4 w-full">
                <InboxStat
                  label="Active threads"
                  value={String(conversations.length)}
                  sub="Direct & channels"
                  icon={<MessageSquare size={18} className="text-[#7c5dfa]" />}
                />
                <InboxStat
                  label="Unread messages"
                  value={String(totalUnread)}
                  sub="Waiting for reply"
                  icon={<Bell size={18} className="text-amber-600" />}
                />
                <InboxStat
                  label="Online teammates"
                  value={String(conversations.filter((c) => c.online).length)}
                  sub="Available now"
                  icon={<Users size={18} className="text-emerald-600" />}
                />
              </div>

              {/* SPLIT INBOX CONTAINER */}
              <div className="bg-white rounded-2xl border border-[#ece9f5] overflow-hidden grid grid-cols-1 md:grid-cols-12 min-h-[540px]">
                {/* LEFT THREAD LIST */}
                <aside
                  className={`md:col-span-5 lg:col-span-4 border-b md:border-b-0 md:border-r border-[#ece9f5] flex flex-col ${
                    mobileShowChat ? "hidden md:flex" : "flex"
                  }`}
                >
                  <div className="p-3.5 border-b border-[#f1eff8] space-y-2.5">
                    <label className="flex items-center gap-2 bg-[#f8f7fc] border border-[#ece9f5] focus-within:border-[#7c5dfa] rounded-xl px-3 py-2 transition-colors">
                      <Search size={15} className="text-[#9693a3] shrink-0" />
                      <input
                        placeholder="Search people or messages..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="bg-transparent text-xs text-[#181526] placeholder:text-[#9693a3] focus:outline-none w-full"
                      />
                      {searchQuery && (
                        <button
                          type="button"
                          onClick={() => setSearchQuery("")}
                          aria-label="Clear search"
                          className="text-[#9693a3] hover:text-[#181526]"
                        >
                          <X size={13} />
                        </button>
                      )}
                    </label>

                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => setUnreadOnly(false)}
                          className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-colors ${
                            !unreadOnly
                              ? "bg-[#7c5dfa] text-white"
                              : "bg-[#f8f7fc] text-[#68647a] hover:text-[#181526]"
                          }`}
                        >
                          All
                        </button>
                        <button
                          type="button"
                          onClick={() => setUnreadOnly(true)}
                          className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-colors ${
                            unreadOnly
                              ? "bg-[#7c5dfa] text-white"
                              : "bg-[#f8f7fc] text-[#68647a] hover:text-[#181526]"
                          }`}
                        >
                          Unread ({totalUnread})
                        </button>
                      </div>
                    </div>
                  </div>

                  <div className="flex-1 overflow-y-auto divide-y divide-[#f6f4fc]">
                    {filteredConversations.length === 0 ? (
                      <div className="p-8 text-center text-xs text-[#9693a3]">
                        No conversations match your filter.
                      </div>
                    ) : (
                      filteredConversations.map((conv) => {
                        const isSelected = conv.id === activeConversation?.id;
                        const lastMsg = conv.messages[conv.messages.length - 1];

                        return (
                          <button
                            key={conv.id}
                            type="button"
                            onClick={() => selectConversation(conv.id)}
                            className={`w-full text-left p-3.5 flex items-start gap-3 transition-colors ${
                              isSelected
                                ? "bg-[#f6f3ff]"
                                : "hover:bg-[#faf9fe]"
                            }`}
                          >
                            <div className="relative shrink-0">
                              <div
                                className={`w-10 h-10 rounded-full font-semibold text-xs flex items-center justify-center ${conv.avatarClass}`}
                              >
                                {conv.isChannel ? (
                                  <Hash size={16} />
                                ) : (
                                  conv.initials
                                )}
                              </div>
                              {conv.online && (
                                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 ring-2 ring-white absolute bottom-0 right-0" />
                              )}
                            </div>

                            <div className="min-w-0 flex-1 space-y-1">
                              <div className="flex items-center justify-between gap-2">
                                <strong className="text-xs sm:text-sm font-semibold text-[#181526] truncate">
                                  {conv.isChannel ? `#${conv.name}` : conv.name}
                                </strong>
                                <span className="text-[11px] text-[#9693a3] shrink-0">
                                  {lastMsg?.time ?? ""}
                                </span>
                              </div>

                              <p className="text-xs text-[#68647a] truncate">
                                {lastMsg?.sender === "me" ? "You: " : ""}
                                {lastMsg?.text ?? "No messages yet"}
                              </p>

                              <div className="flex items-center justify-between gap-2 pt-0.5">
                                <span className="text-[10px] font-medium px-2 py-0.5 rounded-md bg-[#f4f2fa] text-[#68647a] truncate">
                                  {conv.projectTag}
                                </span>

                                {conv.unreadCount > 0 && (
                                  <span className="text-[11px] font-semibold px-1.5 py-0.5 rounded-full bg-[#7c5dfa] text-white shrink-0">
                                    {conv.unreadCount}
                                  </span>
                                )}
                              </div>
                            </div>
                          </button>
                        );
                      })
                    )}
                  </div>
                </aside>

                {/* RIGHT ACTIVE CHAT PANEL */}
                <div
                  className={`md:col-span-7 lg:col-span-8 flex flex-col justify-between ${
                    mobileShowChat ? "flex" : "hidden md:flex"
                  }`}
                >
                  {activeConversation ? (
                    <>
                      {/* CHAT HEADER */}
                      <div className="px-4 sm:px-5 py-3.5 border-b border-[#ece9f5] flex items-center justify-between gap-3 bg-white">
                        <div className="flex items-center gap-3 min-w-0">
                          <button
                            type="button"
                            onClick={() => setMobileShowChat(false)}
                            aria-label="Back to conversations"
                            className="md:hidden p-1.5 rounded-lg border border-[#ece9f5] text-[#68647a] hover:bg-[#f8f7fc]"
                          >
                            <ArrowLeft size={16} />
                          </button>

                          <div
                            className={`w-10 h-10 rounded-full font-semibold text-xs flex items-center justify-center shrink-0 ${activeConversation.avatarClass}`}
                          >
                            {activeConversation.isChannel ? (
                              <Hash size={16} />
                            ) : (
                              activeConversation.initials
                            )}
                          </div>

                          <div className="min-w-0">
                            <h2 className="text-sm font-bold text-[#181526] truncate">
                              {activeConversation.isChannel
                                ? `#${activeConversation.name}`
                                : activeConversation.name}
                            </h2>
                            <p className="text-xs text-[#9693a3] truncate">
                              {activeConversation.roleOrChannel}
                            </p>
                          </div>
                        </div>

                        <span className="hidden sm:inline-flex items-center text-[11px] font-medium px-2.5 py-1 rounded-full bg-[#f3effe] text-[#7c5dfa] shrink-0">
                          {activeConversation.projectTag}
                        </span>
                      </div>

                      {/* CHAT MESSAGES */}
                      <div className="flex-1 p-4 sm:p-5 overflow-y-auto space-y-3.5 bg-[#fbfafe]">
                        {activeConversation.messages.map((msg) => {
                          const isMe = msg.sender === "me";
                          return (
                            <div
                              key={msg.id}
                              className={`flex flex-col ${
                                isMe ? "items-end" : "items-start"
                              }`}
                            >
                              <div
                                className={`max-w-[85%] sm:max-w-[72%] rounded-2xl px-4 py-2.5 text-xs sm:text-sm leading-relaxed ${
                                  isMe
                                    ? "bg-[#7c5dfa] text-white rounded-br-sm"
                                    : "bg-white text-[#181526] border border-[#ece9f5] rounded-bl-sm shadow-2xs"
                                }`}
                              >
                                {!isMe && activeConversation.isChannel && (
                                  <span className="block text-[11px] font-semibold text-[#7c5dfa] mb-0.5">
                                    {msg.senderName}
                                  </span>
                                )}
                                <p>{msg.text}</p>
                              </div>

                              <div className="mt-1 px-1 inline-flex items-center gap-1 text-[10px] text-[#9693a3]">
                                <span>{msg.time}</span>
                                {isMe && (
                                  <CheckCheck
                                    size={12}
                                    className="text-[#7c5dfa]"
                                  />
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>

                      {/* QUICK REPLIES & COMPOSER */}
                      <div className="p-3.5 sm:p-4 border-t border-[#ece9f5] bg-white space-y-2.5">
                        <div className="flex flex-wrap gap-1.5">
                          {quickPrompts.map((prompt) => (
                            <button
                              key={prompt}
                              type="button"
                              onClick={() => setDraft(prompt)}
                              className="text-[11px] font-medium px-2.5 py-1 rounded-full bg-[#f8f7fc] hover:bg-[#f3effe] text-[#68647a] hover:text-[#7c5dfa] border border-[#ece9f5] transition-colors"
                            >
                              {prompt}
                            </button>
                          ))}
                        </div>

                        <form
                          onSubmit={handleSendMessage}
                          className="flex items-center gap-2"
                        >
                          <button
                            type="button"
                            onClick={() =>
                              showToast("File attachments ready in pro plans.")
                            }
                            aria-label="Attach file"
                            className="p-2.5 rounded-xl border border-[#ece9f5] text-[#68647a] hover:bg-[#f8f7fc] shrink-0"
                          >
                            <Paperclip size={16} />
                          </button>

                          <input
                            type="text"
                            value={draft}
                            onChange={(e) => setDraft(e.target.value)}
                            placeholder={`Message ${
                              activeConversation.isChannel
                                ? `#${activeConversation.name}`
                                : activeConversation.name
                            }...`}
                            className="flex-1 min-w-0 px-3.5 py-2.5 rounded-xl bg-[#f8f7fc] border border-[#ece9f5] focus:border-[#7c5dfa] focus:bg-white text-xs sm:text-sm focus:outline-none transition-colors"
                          />

                          <button
                            type="submit"
                            className="inline-flex items-center justify-center gap-1.5 bg-[#7c5dfa] hover:bg-[#6b4ce6] text-white text-xs sm:text-sm font-medium px-3.5 sm:px-4 py-2.5 rounded-xl transition-colors shrink-0"
                          >
                            <Send size={15} />
                            <span className="hidden sm:inline">Send</span>
                          </button>
                        </form>
                      </div>
                    </>
                  ) : (
                    <div className="flex-1 flex items-center justify-center p-8 text-sm text-[#9693a3]">
                      Select a conversation to start messaging.
                    </div>
                  )}
                </div>
              </div>
            </>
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

function InboxStat({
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