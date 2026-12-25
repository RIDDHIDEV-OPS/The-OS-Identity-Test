import { useMemo, useState } from "react";
import { Button } from "@os/design-system";
import {
  ArchiveOutlineIcon,
  HashIcon,
  MailOutlineIcon,
  ReplyArrowIcon,
  SparkleIcon,
  StarOutlineIcon,
} from "./InteractIcons";

type InboxFolder = "inbox" | "sent" | "drafts";
type ChannelFilter = "all" | "mail" | "slack";
type TagTone = "urgent" | "fyi" | "update" | "action";

interface InboxItem {
  id: string;
  src: "mail" | "slack";
  from: string;
  initials: string;
  avatarBg: string;
  subj: string;
  prev: string;
  time: string;
  tag: string;
  tagTone: TagTone;
  folder: InboxFolder;
  starred?: boolean;
  replies?: Array<{ id: string; text: string; time: string }>;
}

const INITIAL_ITEMS: InboxItem[] = [
  {
    id: "inbox-1",
    src: "mail",
    from: "Priya Menon",
    initials: "PM",
    avatarBg: "#d99b18",
    subj: "Re: EU expansion pricing",
    prev: "Could we get a quote for 3 regions before Friday?",
    time: "2m",
    tag: "Urgent",
    tagTone: "urgent",
    folder: "inbox",
  },
  {
    id: "inbox-2",
    src: "slack",
    from: "#sales · Rohan",
    initials: "s",
    avatarBg: "#18864b",
    subj: "Acme is ready to sign 🎉",
    prev: "They accepted the annual plan, sending contract now",
    time: "18m",
    tag: "FYI",
    tagTone: "fyi",
    folder: "inbox",
  },
  {
    id: "inbox-3",
    src: "mail",
    from: "Stripe",
    initials: "S",
    avatarBg: "#026aa7",
    subj: "Your weekly payout summary",
    prev: "$48,210.00 was paid out to your account",
    time: "1h",
    tag: "Update",
    tagTone: "update",
    folder: "inbox",
  },
  {
    id: "inbox-4",
    src: "slack",
    from: "@Meera",
    initials: "M",
    avatarBg: "#d6421d",
    subj: "Interview notes",
    prev: "Uploaded synthesis to Docs, can you review?",
    time: "3h",
    tag: "Action",
    tagTone: "action",
    folder: "inbox",
  },
  {
    id: "inbox-5",
    src: "mail",
    from: "Daniel Okafor",
    initials: "DO",
    avatarBg: "#0284a8",
    subj: "Renewal paperwork",
    prev: "Signed copy attached. Thanks for the smooth process!",
    time: "Yesterday",
    tag: "FYI",
    tagTone: "fyi",
    folder: "inbox",
  },
];

const QUICK_REPLIES = [
  "Sounds good, sending today",
  "Can we push to Monday?",
  "Looping in Rohan",
];

export function InboxSection() {
  const [items, setItems] = useState<InboxItem[]>(INITIAL_ITEMS);
  const [mailbox, setMailbox] = useState<InboxFolder>("inbox");
  const [filter, setFilter] = useState<ChannelFilter>("all");
  const [query, setQuery] = useState("");
  const [selectedId, setSelectedId] = useState<string>(INITIAL_ITEMS[0].id);
  const [replyText, setReplyText] = useState("");

  const draftsCount = useMemo(
    () => items.filter((row) => row.folder === "drafts").length,
    [items]
  );

  const visibleList = useMemo(() => {
    const term = query.trim().toLowerCase();
    return items.filter((it) => {
      if (it.folder !== mailbox) return false;
      if (mailbox === "inbox" && filter !== "all" && it.src !== filter) {
        return false;
      }
      if (!term) return true;
      return (
        it.from.toLowerCase().includes(term) ||
        it.subj.toLowerCase().includes(term) ||
        it.prev.toLowerCase().includes(term)
      );
    });
  }, [items, mailbox, filter, query]);

  const activeMessage =
    visibleList.find((item) => item.id === selectedId) ?? visibleList[0] ?? null;

  function handleToggleStar(id: string) {
    setItems((prev) =>
      prev.map((it) => (it.id === id ? { ...it, starred: !it.starred } : it))
    );
  }

  function handleArchive(id: string) {
    setItems((prev) => prev.filter((it) => it.id !== id));
  }

  function handleSendReply() {
    const text = replyText.trim();
    if (!text || !activeMessage) return;

    setItems((prev) =>
      prev.map((it) =>
        it.id === activeMessage.id
          ? {
              ...it,
              replies: [
                ...(it.replies ?? []),
                { id: `r-${Date.now()}`, text, time: "Just now" },
              ],
            }
          : it
      )
    );
    setReplyText("");
  }

  function handleSaveDraft() {
    const text = replyText.trim();
    if (!text || !activeMessage) return;

    const draftRow: InboxItem = {
      id: `draft-${Date.now()}`,
      src: activeMessage.src,
      from: `To: ${activeMessage.from}`,
      initials: activeMessage.initials,
      avatarBg: activeMessage.avatarBg,
      subj: activeMessage.subj,
      prev: text,
      time: "Draft",
      tag: "Draft",
      tagTone: "fyi",
      folder: "drafts",
    };

    setItems((prev) => [draftRow, ...prev]);
    setReplyText("");
  }

  return (
    <div className="os-workspace-grid os-workspace-grid--inbox">
      <aside className="os-inbox-sidebar" aria-label="Inbox list">
        <div className="os-inbox-sidebar-top">
          <h1 className="os-interact-page-title">Inbox</h1>

          <div className="os-inbox-folder-tabs" role="tablist" aria-label="Mailboxes">
            {(
              [
                ["inbox", "Inbox"],
                ["sent", "Sent"],
                ["drafts", `Drafts (${draftsCount})`],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                role="tab"
                aria-selected={mailbox === key}
                className={`os-inbox-folder-tab${mailbox === key ? " is-active" : ""}`}
                onClick={() => setMailbox(key)}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="os-inbox-channel-pills" role="group" aria-label="Filter channel">
            {(
              [
                ["all", "All"],
                ["mail", "Email"],
                ["slack", "Slack"],
              ] as const
            ).map(([k, l]) => (
              <button
                key={k}
                type="button"
                className={`os-inbox-channel-pill${filter === k ? " is-active" : ""}`}
                onClick={() => setFilter(k)}
              >
                {l}
              </button>
            ))}
          </div>

          <input
            type="search"
            className="os-interact-search-input os-interact-search-input--full"
            placeholder="Search messages…"
            aria-label="Search messages"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
        </div>

        <div className="os-inbox-list" role="listbox" aria-label="Messages">
          {visibleList.length === 0 ? (
            <p className="os-interact-empty-hint">
              {mailbox === "sent"
                ? "No sent messages. Email sending is not connected."
                : mailbox === "drafts"
                  ? "No saved drafts."
                  : "No matching messages."}
            </p>
          ) : (
            visibleList.map((it) => {
              const isSelected = activeMessage?.id === it.id;
              return (
                <button
                  key={it.id}
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  className={`os-inbox-item${isSelected ? " is-selected" : ""}`}
                  onClick={() => setSelectedId(it.id)}
                >
                  <div className="os-inbox-avatar-stack">
                    <span
                      className="os-circle-avatar os-circle-avatar--sm"
                      style={{ background: it.avatarBg }}
                      aria-hidden="true"
                    >
                      {it.initials}
                    </span>
                    <span
                      className={`os-inbox-channel-badge ${
                        it.src === "mail" ? "is-mail" : "is-slack"
                      }`}
                      aria-hidden="true"
                    >
                      {it.src === "mail" ? (
                        <MailOutlineIcon width={11} height={11} />
                      ) : (
                        <HashIcon width={11} height={11} />
                      )}
                    </span>
                  </div>

                  <div className="os-inbox-item-body">
                    <div className="os-inbox-item-top">
                      <strong>{it.from}</strong>
                      <span>{it.time}</span>
                    </div>
                    <p className="os-inbox-item-subject">{it.subj}</p>
                    <div className="os-inbox-item-bottom">
                      <span className={`os-inbox-badge is-${it.tagTone}`}>
                        {it.tag}
                      </span>
                      <span className="os-inbox-item-snippet">{it.prev}</span>
                    </div>
                  </div>
                </button>
              );
            })
          )}
        </div>
      </aside>

      <section className="os-inbox-reader" aria-label="Message content">
        {activeMessage ? (
          <>
            <div className="os-inbox-reader-toolbar">
              <button
                type="button"
                className="os-inbox-tool-btn"
                aria-label="Reply"
                onClick={() =>
                  document.getElementById("os-inbox-reply-input")?.focus()
                }
              >
                <ReplyArrowIcon width={16} height={16} />
              </button>
              <button
                type="button"
                className="os-inbox-tool-btn"
                aria-label="Archive"
                onClick={() => handleArchive(activeMessage.id)}
              >
                <ArchiveOutlineIcon width={16} height={16} />
              </button>
              <button
                type="button"
                className={`os-inbox-tool-btn${activeMessage.starred ? " is-starred" : ""}`}
                aria-label="Star"
                onClick={() => handleToggleStar(activeMessage.id)}
              >
                <StarOutlineIcon
                  width={16}
                  height={16}
                  filled={Boolean(activeMessage.starred)}
                />
              </button>
            </div>

            <div className="os-inbox-reader-body">
              <h2 className="os-inbox-reader-subject">
                {activeMessage.subj}
              </h2>

              <div className="os-inbox-sender-row">
                <span
                  className="os-circle-avatar os-circle-avatar--sm"
                  style={{ background: activeMessage.avatarBg }}
                  aria-hidden="true"
                >
                  {activeMessage.initials}
                </span>
                <div>
                  <strong>{activeMessage.from}</strong>
                  <span>{activeMessage.time} ago</span>
                </div>
              </div>

              <div className="os-inbox-message-copy">
                {`Hi Aarav,\n\n${activeMessage.prev} Let me know if you need anything else from our side.\n\nBest,\n${activeMessage.from.replace(/^[#@]/, "").split(" ")[0]}`}
              </div>

              {activeMessage.replies && activeMessage.replies.length > 0 && (
                <div className="os-inbox-replies">
                  {activeMessage.replies.map((rep) => (
                    <div key={rep.id} className="os-inbox-reply-bubble">
                      <p>{rep.text}</p>
                      <span>Local preview &middot; {rep.time}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="os-inbox-composer">
              <div className="os-inbox-quick-replies">
                {QUICK_REPLIES.map((suggestion) => (
                  <button
                    key={suggestion}
                    type="button"
                    className="os-inbox-quick-chip"
                    onClick={() => setReplyText(suggestion)}
                  >
                    {suggestion}
                  </button>
                ))}
              </div>

              <div className="os-inbox-compose-row">
                <input
                  id="os-inbox-reply-input"
                  type="text"
                  className="os-interact-search-input os-interact-search-input--flex"
                  placeholder="Write a reply…"
                  value={replyText}
                  onChange={(event) => setReplyText(event.target.value)}
                  onKeyDown={(event) => {
                    if (event.key === "Enter") {
                      event.preventDefault();
                      handleSendReply();
                    }
                  }}
                />
                <Button
                  type="button"
                  variant="secondary"
                  size="md"
                  onClick={handleSaveDraft}
                  disabled={!replyText.trim()}
                >
                  <SparkleIcon width={14} height={14} />
                  Draft
                </Button>
                <Button
                  type="button"
                  variant="primary"
                  size="md"
                  onClick={handleSendReply}
                  disabled={!replyText.trim()}
                >
                  Send
                </Button>
              </div>
            </div>
          </>
        ) : (
          <div className="os-inbox-empty-pane">
            <p>Select a message to read or reply.</p>
          </div>
        )}
      </section>
    </div>
  );
}
