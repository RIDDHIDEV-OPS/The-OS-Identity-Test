import { useMemo, useState } from "react";
import type { FormEvent } from "react";
import { Button } from "@os/design-system";
import {
  BuildingIcon,
  MailOutlineIcon,
  PhoneOutlineIcon,
} from "./InteractIcons";

type ContactTag = "Lead" | "Customer" | "Team" | "Partner";

interface ContactItem {
  id: string;
  name: string;
  initials: string;
  avatarBg: string;
  company: string;
  role: string;
  tag: ContactTag;
  email: string;
  phone: string;
}

const INITIAL_PEOPLE: Array<[string, string, string, ContactTag]> = [
  ["Priya Menon", "Acme Logistics", "VP Operations", "Lead"],
  ["Daniel Okafor", "Brightline", "CTO", "Customer"],
  ["Sofia García", "Northwind", "Head of Growth", "Customer"],
  ["Rohan Kapoor", "DDL Labs", "Account Executive", "Team"],
  ["Emily Chen", "Lumen AI", "Founder", "Lead"],
  ["Arjun Nair", "Vertex Retail", "Procurement", "Partner"],
];

const AVATAR_COLORS = ["#d99b18", "#026aa7", "#d6421d", "#0284a8", "#15803d"];

function toContactItem(
  tuple: [string, string, string, ContactTag],
  index: number
): ContactItem {
  const [name, company, role, tag] = tuple;
  const parts = name.trim().split(/\s+/);
  const initials = parts
    .map((s) => s[0] ?? "")
    .slice(0, 2)
    .join("")
    .toUpperCase();
  const firstWord = (parts[0] ?? "contact").toLowerCase();
  const domainWord = (company.split(" ")[0] ?? "company").toLowerCase();
  const hue =
    [...name].reduce((acc, ch) => acc + ch.charCodeAt(0), 0) %
    AVATAR_COLORS.length;

  return {
    id: `${name}-${index}`,
    name,
    initials,
    avatarBg: AVATAR_COLORS[hue] ?? AVATAR_COLORS[index % AVATAR_COLORS.length],
    company,
    role,
    tag,
    email: `${firstWord}@${domainWord}.com`,
    phone: "+1 555 0142",
  };
}

const TAG_CLASS: Record<ContactTag, string> = {
  Lead: "is-lead",
  Customer: "is-customer",
  Team: "is-team",
  Partner: "is-partner",
};

export function ContactsSection() {
  const [contacts, setContacts] = useState<ContactItem[]>(() =>
    INITIAL_PEOPLE.map((tuple, idx) => toContactItem(tuple, idx))
  );
  const [selectedId, setSelectedId] = useState<string>(
    `${INITIAL_PEOPLE[0][0]}-0`
  );
  const [query, setQuery] = useState("");
  const [adding, setAdding] = useState(false);

  const [newName, setNewName] = useState("");
  const [newRole, setNewRole] = useState("");
  const [newCompany, setNewCompany] = useState("");
  const [newTag, setNewTag] = useState<ContactTag>("Lead");

  const filteredContacts = useMemo(() => {
    const term = query.trim().toLowerCase();
    if (!term) return contacts;
    return contacts.filter(
      (c) =>
        c.name.toLowerCase().includes(term) ||
        c.role.toLowerCase().includes(term) ||
        c.company.toLowerCase().includes(term) ||
        c.email.toLowerCase().includes(term) ||
        c.tag.toLowerCase().includes(term)
    );
  }, [contacts, query]);

  const selectedContact =
    contacts.find((c) => c.id === selectedId) ?? filteredContacts[0] ?? null;

  function handleCreateContact(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmedName = newName.trim();
    if (!trimmedName) return;

    const item = toContactItem(
      [
        trimmedName,
        newCompany.trim() || "Independent",
        newRole.trim() || "Contact",
        newTag,
      ],
      contacts.length
    );

    setContacts((prev) => [item, ...prev]);
    setSelectedId(item.id);
    setAdding(false);
    setNewName("");
    setNewRole("");
    setNewCompany("");
  }

  return (
    <div className="os-workspace-grid os-workspace-grid--contacts">
      <section className="os-contacts-main">
        <div className="os-contacts-header">
          <div>
            <h1 className="os-interact-page-title">Contacts</h1>
            <p className="os-interact-page-subtitle">
              {contacts.length} people &middot; 4 companies
            </p>
          </div>

          <div className="os-contacts-toolbar">
            <input
              type="search"
              className="os-interact-search-input"
              placeholder="Search…"
              aria-label="Search contacts"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
            <Button
              type="button"
              variant="primary"
              size="md"
              onClick={() => setAdding((prev) => !prev)}
            >
              + Add
            </Button>
          </div>
        </div>

        {adding && (
          <form className="os-contacts-add-form" onSubmit={handleCreateContact}>
            <input
              type="text"
              placeholder="Full name *"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              required
            />
            <input
              type="text"
              placeholder="Role (e.g. VP Operations)"
              value={newRole}
              onChange={(e) => setNewRole(e.target.value)}
            />
            <input
              type="text"
              placeholder="Company"
              value={newCompany}
              onChange={(e) => setNewCompany(e.target.value)}
            />
            <select
              value={newTag}
              onChange={(e) => setNewTag(e.target.value as ContactTag)}
              aria-label="Contact category"
            >
              <option value="Lead">Lead</option>
              <option value="Customer">Customer</option>
              <option value="Team">Team</option>
              <option value="Partner">Partner</option>
            </select>
            <div className="os-contacts-add-actions">
              <Button type="submit" variant="primary" size="sm">
                Save contact
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => setAdding(false)}
              >
                Cancel
              </Button>
            </div>
          </form>
        )}

        <div className="os-contacts-list" role="listbox" aria-label="Contacts">
          {filteredContacts.length === 0 ? (
            <p className="os-interact-empty-hint">
              No contacts match &ldquo;{query}&rdquo;.
            </p>
          ) : (
            filteredContacts.map((contact) => {
              const isSelected = selectedContact?.id === contact.id;
              return (
                <button
                  key={contact.id}
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  className={`os-contact-row${isSelected ? " is-selected" : ""}`}
                  onClick={() => setSelectedId(contact.id)}
                >
                  <span
                    className="os-circle-avatar"
                    style={{ background: contact.avatarBg }}
                    aria-hidden="true"
                  >
                    {contact.initials}
                  </span>

                  <span className="os-contact-row-text">
                    <strong>{contact.name}</strong>
                    <span>
                      {contact.role} &middot; {contact.company}
                    </span>
                  </span>

                  <span className={`os-tag-pill ${TAG_CLASS[contact.tag]}`}>
                    {contact.tag}
                  </span>
                </button>
              );
            })
          )}
        </div>
      </section>

      <aside className="os-contacts-detail" aria-label="Contact details">
        {selectedContact ? (
          <>
            <span
              className="os-circle-avatar os-circle-avatar--lg"
              style={{ background: selectedContact.avatarBg }}
              aria-hidden="true"
            >
              {selectedContact.initials}
            </span>

            <h2 className="os-contact-detail-name">{selectedContact.name}</h2>
            <p className="os-contact-detail-role">{selectedContact.role}</p>

            <ul className="os-contact-detail-meta">
              <li>
                <BuildingIcon width={16} height={16} />
                <span>{selectedContact.company}</span>
              </li>
              <li>
                <MailOutlineIcon width={16} height={16} />
                <span>{selectedContact.email}</span>
              </li>
              <li>
                <PhoneOutlineIcon width={16} height={16} />
                <span>{selectedContact.phone}</span>
              </li>
            </ul>

            <div className="os-ai-summary-card">
              <p className="os-ai-summary-title">AI summary</p>
              <p className="os-ai-summary-body">
                Last spoke 6 days ago about expanding to 3 new regions. Likely to
                evaluate the Enterprise plan this quarter.
              </p>
            </div>
          </>
        ) : (
          <p className="os-interact-empty-hint">Select a contact to view details.</p>
        )}
      </aside>
    </div>
  );
}
