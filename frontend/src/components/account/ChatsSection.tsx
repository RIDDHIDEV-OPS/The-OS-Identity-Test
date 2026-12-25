import { useEffect, useMemo, useRef, useState } from "react";
import type { FormEvent } from "react";
import { SearchIcon } from "@os/design-system";
import { SidebarToggleIcon } from "./AccountIcons";
import {
  ChatBubbleIcon,
  ClipIcon,
  ComposeSquareIcon,
  FilterBarsIcon,
  MicOutlineIcon,
  PhoneOutlineIcon,
  SendPlaneIcon,
  SettingsCogIcon,
  SmileIcon,
  StarOutlineIcon,
  StatusRingIcon,
  VideoOutlineIcon,
} from "./InteractIcons";

interface ChatContact {
  name: string;
  message: string;
  image: string;
  bg: string;
}

const CONTACT_LIST: ChatContact[] = [
  { name: "Manoj Rayi", message: "Your Last Message Here", image: "https://cdn.21st.dev/assets/mirror/60/60a78914033c8e6b417d2f6ce5cf81dcc37c9247e03432bbf81c63e1f5ecfbc3.jpg", bg: "#8a5a18" },
  { name: "Anjali Kumar", message: "Hello, how are you?", image: "https://cdn.21st.dev/assets/mirror/e7/e7a0b30cb92ca533b2f8dbf57649e4b60129a9e84f3fc36d45b09e2dfcaec61d.jpg", bg: "#78350f" },
  { name: "Ravi Teja", message: "Looking forward to the meeting.", image: "https://cdn.21st.dev/assets/mirror/4c/4cff4f892ece6dca0865313df96f11ac30e11b6dcbf3b9a86bad86a3049aa6e1.jpg", bg: "#9f1239" },
  { name: "Sneha Reddy", message: "Can you send the report?", image: "https://cdn.21st.dev/assets/mirror/55/55d0cf713811843ffbd3412ee403668a82597bb83aabbc684a87f66c1fc962e4.jpg", bg: "#57534e" },
  { name: "Arjun Das", message: "Thank you for your help!", image: "https://cdn.21st.dev/assets/mirror/32/32afb68c9233445d08f7c4af3e781f648c6eeeb7dadeb5bdd341a003684d1c93.jpg", bg: "#3f3f46" },
  { name: "Priya Sharma", message: "Let's catch up soon.", image: "https://cdn.21st.dev/assets/mirror/7f/7f2f1b6a4c09f5092437fe960232360d1e2dcf7a198c8580f3c5478c7b2d9386.jpg", bg: "#0f766e" },
  { name: "Vikram Singh", message: "I will call you later.", image: "https://cdn.21st.dev/assets/mirror/f2/f25b1b7a6a351c0f748d81bf4fcaf8c5a2f8ed036563c2693d4c1ca3718d9d5d.jpg", bg: "#1d4ed8" },
  { name: "Kavya Rao", message: "Did you receive my email?", image: "https://cdn.21st.dev/assets/mirror/41/417105f5784df0a25c3486becfe5c967d448e3c98b3c0231ef4ea0c59d27cb4b.jpg", bg: "#6d28d9" },
  { name: "Rahul Verma", message: "Meeting rescheduled to tomorrow.", image: "https://cdn.21st.dev/assets/mirror/62/6252a3b6790cbb48919cb8ea756a4e1ce829f3271a141731226871b3c3df9d6d.jpg", bg: "#1e293b" },
  { name: "Deepika Nair", message: "Happy birthday! Have a great day!", image: "https://cdn.21st.dev/assets/mirror/54/54ebea0e1cad66565de28318ff2f512398bf5732f6f3f3fecea8ad4338b78778.jpg", bg: "#b45309" },
  { name: "Rohit Malhotra", message: "What's the update?", image: "https://cdn.21st.dev/assets/mirror/21/21d6722e3baa38cb075afdc599a60c8861440a6dea431e7a8ff43f86d05190b9.jpg", bg: "#be123c" },
  { name: "Neha Gupta", message: "Hope you're doing well!", image: "https://cdn.21st.dev/assets/mirror/20/20bb8458e0bb0345aae5ab6a975650d1210fdfc5721729b456f7342fc59b3113.jpg", bg: "#475569" },
  { name: "Amit Yadav", message: "Let's finalize the project.", image: "https://cdn.21st.dev/assets/mirror/56/56eb13218bfcbdfa4f6f950990d4666d616ad1f9e17777c976ccc79c781b68c6.jpg", bg: "#334155" },
  { name: "Simran Kaur", message: "Good morning!", image: "https://cdn.21st.dev/assets/mirror/4c/4c5eaf184e978fcf67bed792f0fa88543b664347c98727aa25da4c16e32eb367.jpg", bg: "#9a3412" },
  { name: "Varun Chopra", message: "I'll send the documents soon.", image: "https://cdn.21st.dev/assets/mirror/e8/e86e44eaa9cb076c9d359973ce68af0e0cd85bb5dac2e72b259582941a57621b.jpg", bg: "#0369a1" },
  { name: "Meera Joshi", message: "How was your weekend?", image: "https://cdn.21st.dev/assets/mirror/cc/cc6b757fbf1174ae601b39aa711d6dfcda1b236001a2f3a67c4293d73c9fd714.jpg", bg: "#c2410c" },
  { name: "Karthik Reddy", message: "Please confirm the time.", image: "https://cdn.21st.dev/assets/mirror/e8/e86e44eaa9cb076c9d359973ce68af0e0cd85bb5dac2e72b259582941a57621b.jpg", bg: "#4338ca" },
  { name: "Pooja Sharma", message: "See you at the event!", image: "https://cdn.21st.dev/assets/mirror/1c/1c09f1ab9440e4f0922ad6c7494fb9efa1ae446ac5d39c4fb5843ed3fbc5c952.jpg", bg: "#27272a" },
  { name: "Sandeep Kumar", message: "Just checking in.", image: "https://cdn.21st.dev/assets/mirror/c4/c493b0a6d9a42ed0a102bcd31360d00491e23ac5cb4f7cbf8ae9c61f577ccccc.jpg", bg: "#155e75" },
  { name: "Lavanya Patel", message: "Don't forget the meeting.", image: "https://cdn.21st.dev/assets/mirror/56/56cfb2a08032e82843ccac91504bbf42ababde4aea91bbacd9b683912cd8b21a.jpg", bg: "#a21caf" },
];

function ChatAvatar({ contact }: { contact: ChatContact }) {
  const [imgFailed, setImgFailed] = useState(false);
  const initials = contact.name
    .split(" ")
    .map((part) => part[0] ?? "")
    .slice(0, 2)
    .join("")
    .toUpperCase();

  return (
    <span
      className="os-circle-avatar os-circle-avatar--chat"
      style={{ background: contact.bg }}
      aria-hidden="true"
    >
      {!imgFailed ? (
        <img
          src={contact.image}
          alt=""
          className="os-chat-avatar-img"
          onError={() => setImgFailed(true)}
        />
      ) : (
        initials
      )}
    </span>
  );
}

interface ChatsSectionProps {
  userName: string;
  userInitial: string;
  onOpenSettings: () => void;
}

export function ChatsSection({
  userName,
  userInitial,
  onOpenSettings,
}: ChatsSectionProps) {
  const [collapsed, setCollapsed] = useState(false);
  const [selected, setSelected] = useState(CONTACT_LIST[0]?.name ?? "");
  const [query, setQuery] = useState("");
  const [favorites, setFavorites] = useState<string[]>([]);
  const [favoritesOnly, setFavoritesOnly] = useState(false);
  const [filterMenuOpen, setFilterMenuOpen] = useState(false);
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const [previews, setPreviews] = useState<Record<string, string[]>>({});
  const filterMenuRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    function handleOutside(event: MouseEvent) {
      if (
        filterMenuRef.current &&
        !filterMenuRef.current.contains(event.target as Node)
      ) {
        setFilterMenuOpen(false);
      }
    }
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, []);

  const current =
    CONTACT_LIST.find((contact) => contact.name === selected) ?? CONTACT_LIST[0];

  const visible = useMemo(
    () =>
      CONTACT_LIST.filter(
        (contact) =>
          `${contact.name} ${contact.message}`
            .toLowerCase()
            .includes(query.toLowerCase()) &&
          (!favoritesOnly || favorites.includes(contact.name))
      ),
    [query, favoritesOnly, favorites]
  );

  if (!current) return null;

  const draft = drafts[selected] ?? "";
  const starred = favorites.includes(selected);

  function handleToggleStar(name: string) {
    setFavorites((prev) =>
      prev.includes(name) ? prev.filter((item) => item !== name) : [...prev, name]
    );
  }

  function handleSubmitMessage(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!draft.trim()) return;
    setPreviews((prev) => ({
      ...prev,
      [selected]: [...(prev[selected] ?? []), draft.trim()],
    }));
    setDrafts((prev) => ({ ...prev, [selected]: "" }));
  }

  return (
    <div
      className={`os-chats-workspace${collapsed ? " is-rail-collapsed" : ""}`}
    >
      <aside className="os-chats-rail" aria-label="Messaging navigation">
        <div className="os-chats-rail-top">
          <button
            type="button"
            className="os-chats-rail-collapse"
            aria-label={collapsed ? "Show sidebar" : "Hide sidebar"}
            title={collapsed ? "Show sidebar" : "Hide sidebar"}
            onClick={() => setCollapsed((prev) => !prev)}
          >
            <SidebarToggleIcon width={16} height={16} />
          </button>

          <button
            type="button"
            className="os-chats-rail-btn is-active"
            aria-current="page"
          >
            <ChatBubbleIcon width={17} height={17} />
            {!collapsed && <span>Messages</span>}
          </button>

          <button
            type="button"
            className="os-chats-rail-btn"
            disabled
            title="Calling is not connected"
          >
            <PhoneOutlineIcon width={17} height={17} />
            {!collapsed && <span>Phone</span>}
          </button>

          <button
            type="button"
            className="os-chats-rail-btn"
            disabled
            title="Status sharing is not connected"
          >
            <StatusRingIcon width={17} height={17} />
            {!collapsed && <span>Status</span>}
          </button>
        </div>

        <div className="os-chats-rail-bottom">
          <button
            type="button"
            className="os-chats-rail-btn"
            onClick={onOpenSettings}
          >
            <SettingsCogIcon width={17} height={17} />
            {!collapsed && <span>Settings</span>}
          </button>

          <button
            type="button"
            className="os-chats-rail-user"
            onClick={onOpenSettings}
            title={userName}
          >
            <span className="os-chats-user-badge" aria-hidden="true">
              {userInitial}
            </span>
            {!collapsed && <span>{userName}</span>}
          </button>
        </div>
      </aside>

      <section className="os-chats-list-pane" aria-label="Chat list">
        <div className="os-chats-list-head">
          <div className="os-chats-list-title-row">
            <h2>Chats</h2>
            <div className="os-chats-head-icons" ref={filterMenuRef}>
              <button
                type="button"
                className="os-chats-mini-icon-btn"
                aria-label="Start new chat"
                title="Start new chat"
                onClick={() => {
                  setQuery("");
                  setFavoritesOnly(false);
                  document.getElementById("messages-contact-search")?.focus();
                }}
              >
                <ComposeSquareIcon width={16} height={16} />
              </button>

              <div className="os-chats-filter-anchor">
                <button
                  type="button"
                  className={`os-chats-mini-icon-btn${
                    favoritesOnly || filterMenuOpen ? " is-active" : ""
                  }`}
                  aria-label="Filter chats"
                  title="Filter chats"
                  aria-expanded={filterMenuOpen}
                  onClick={() => setFilterMenuOpen((prev) => !prev)}
                >
                  <FilterBarsIcon width={16} height={16} />
                </button>

                {filterMenuOpen && (
                  <div className="os-chats-filter-menu" role="menu">
                    <div className="os-chats-filter-label">Filter Chats By</div>
                    <button
                      type="button"
                      role="menuitem"
                      className={`os-chats-filter-option${!favoritesOnly ? " is-active" : ""}`}
                      onClick={() => {
                        setFavoritesOnly(false);
                        setFilterMenuOpen(false);
                      }}
                    >
                      <ChatBubbleIcon width={14} height={14} />
                      <span>All chats</span>
                    </button>
                    <button
                      type="button"
                      role="menuitem"
                      className={`os-chats-filter-option${favoritesOnly ? " is-active" : ""}`}
                      onClick={() => {
                        setFavoritesOnly(true);
                        setFilterMenuOpen(false);
                      }}
                    >
                      <StarOutlineIcon width={14} height={14} />
                      <span>Favorites</span>
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="os-chats-search-box">
            <SearchIcon width={15} height={15} />
            <input
              id="messages-contact-search"
              type="search"
              aria-label="Search or start new chat"
              placeholder="Search or start new chat"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
          </div>

          {favoritesOnly && (
            <div className="os-chats-fav-indicator">Favorites</div>
          )}
        </div>

        <div className="os-chats-scroll-list" role="listbox" aria-label="Conversations">
          {visible.map((contact) => {
            const isSelected = selected === contact.name;
            return (
              <button
                key={contact.name}
                type="button"
                aria-label={`Chat with ${contact.name}`}
                aria-pressed={isSelected}
                className={`os-chat-list-row${isSelected ? " is-selected" : ""}`}
                onClick={() => setSelected(contact.name)}
              >
                <ChatAvatar contact={contact} />
                <span className="os-chat-list-copy">
                  <strong>{contact.name}</strong>
                  <span>{contact.message}</span>
                </span>
                {favorites.includes(contact.name) && (
                  <StarOutlineIcon
                    width={13}
                    height={13}
                    filled
                    className="os-chat-fav-star"
                  />
                )}
              </button>
            );
          })}
          {!visible.length && (
            <p className="os-interact-empty-hint">No chats found.</p>
          )}
        </div>
      </section>

      <section className="os-chats-convo-pane" aria-label="Conversation">
        <header className="os-chats-convo-head">
          <div className="os-chats-convo-person">
            <ChatAvatar contact={current} />
            <div>
              <strong>{current.name}</strong>
              <span>Contact Info</span>
            </div>
          </div>

          <div className="os-chats-convo-actions">
            <button
              type="button"
              className={`os-inbox-tool-btn${starred ? " is-starred" : ""}`}
              aria-label={starred ? "Remove favorite" : "Add favorite"}
              title={starred ? "Remove favorite" : "Add favorite"}
              onClick={() => handleToggleStar(selected)}
            >
              <StarOutlineIcon width={17} height={17} filled={starred} />
            </button>
            <button
              type="button"
              className="os-inbox-tool-btn"
              disabled
              aria-label="Video call"
              title="Video calling is not connected"
            >
              <VideoOutlineIcon width={17} height={17} />
            </button>
            <button
              type="button"
              className="os-inbox-tool-btn"
              disabled
              aria-label="Voice call"
              title="Voice calling is not connected"
            >
              <PhoneOutlineIcon width={17} height={17} />
            </button>
          </div>
        </header>

        <div className="os-chats-thread-body">
          <p className="os-chats-session-note">
            Sample contacts &middot; Message previews stay in this session.
            Nothing is delivered.
          </p>

          <div aria-label="Message previews" className="os-chats-bubbles">
            {(previews[selected] ?? []).map((message, index) => (
              <div key={index} className="os-chats-outgoing-bubble">
                <p>{message}</p>
                <span>Local preview &middot; Not sent</span>
              </div>
            ))}
          </div>
        </div>

        <form className="os-chats-composer-bar" onSubmit={handleSubmitMessage}>
          <button
            type="button"
            className="os-chats-composer-icon"
            aria-label="Insert smile"
            title="Insert smile"
            onClick={() =>
              setDrafts((prev) => ({
                ...prev,
                [selected]: `${draft} 🙂`,
              }))
            }
          >
            <SmileIcon width={18} height={18} />
          </button>
          <button
            type="button"
            className="os-chats-composer-icon"
            disabled
            aria-label="Attach file"
            title="Attachments are not connected"
          >
            <ClipIcon width={18} height={18} />
          </button>

          <input
            type="text"
            className="os-chats-composer-input"
            aria-label="Type a message"
            placeholder="Type a message"
            value={draft}
            onChange={(event) =>
              setDrafts((prev) => ({
                ...prev,
                [selected]: event.target.value,
              }))
            }
          />

          <button
            type="submit"
            className="os-chats-composer-icon"
            disabled={!draft.trim()}
            aria-label="Preview message"
            title="Preview message — not delivered"
          >
            <SendPlaneIcon width={18} height={18} />
          </button>
          <button
            type="button"
            className="os-chats-composer-icon"
            disabled
            aria-label="Voice message"
            title="Voice messages are not connected"
          >
            <MicOutlineIcon width={18} height={18} />
          </button>
        </form>
      </section>
    </div>
  );
}
