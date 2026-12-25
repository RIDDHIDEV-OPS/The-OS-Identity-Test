import { useMemo, useState } from "react";
import { ContactsNavIcon } from "./AccountIcons";
import {
  ChevronLeftSmallIcon,
  ChevronRightSmallIcon,
  ClockOutlineIcon,
  MapPinOutlineIcon,
  VideoOutlineIcon,
} from "./InteractIcons";

type Kind = "Meeting" | "Event";

interface CalendarItem {
  id: number;
  day: number;
  start: number;
  end: number;
  title: string;
  kind: Kind;
  where: string;
  people: string[];
}

const ITEMS: CalendarItem[] = [
  {
    id: 1,
    day: 0,
    start: 10,
    end: 11,
    title: "Weekly product sync",
    kind: "Meeting",
    where: "Google Meet",
    people: ["Priya Menon", "Rohan Kapoor"],
  },
  {
    id: 2,
    day: 1,
    start: 14,
    end: 15.5,
    title: "Brightline renewal call",
    kind: "Meeting",
    where: "Zoom",
    people: ["Daniel Okafor"],
  },
  {
    id: 3,
    day: 2,
    start: 9,
    end: 17,
    title: "AI Builders Summit",
    kind: "Event",
    where: "Bengaluru",
    people: [],
  },
  {
    id: 4,
    day: 3,
    start: 11,
    end: 12,
    title: "Agent Studio design review",
    kind: "Meeting",
    where: "Room 4B",
    people: ["Emily Chen", "Sofia García"],
  },
  {
    id: 5,
    day: 4,
    start: 16,
    end: 17,
    title: "Team demo day",
    kind: "Event",
    where: "Office lounge",
    people: ["DDL Labs team"],
  },
  {
    id: 6,
    day: 4,
    start: 12,
    end: 12.5,
    title: "1:1 with Arjun",
    kind: "Meeting",
    where: "Google Meet",
    people: ["Arjun Nair"],
  },
];

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const HOURS = Array.from({ length: 11 }, (_, i) => i + 8);
const HOUR_HEIGHT = 54;

function formatTime(h: number): string {
  return `${Math.floor(h) % 12 || 12}:${h % 1 ? "30" : "00"} ${h < 12 ? "AM" : "PM"}`;
}

export function CalendarSection() {
  const [week, setWeek] = useState(0);
  const [filter, setFilter] = useState<"All" | Kind>("All");
  const [selectedId, setSelectedId] = useState<number>(ITEMS[0].id);

  const monday = useMemo(() => {
    const d = new Date();
    d.setDate(d.getDate() - ((d.getDay() + 6) % 7) + week * 7);
    return d;
  }, [week]);

  const dayColumns = useMemo(() => {
    return DAYS.map((name, idx) => {
      const date = new Date(monday);
      date.setDate(monday.getDate() + idx);
      return { name, num: date.getDate() };
    });
  }, [monday]);

  const shown = useMemo(
    () => ITEMS.filter((i) => filter === "All" || i.kind === filter),
    [filter]
  );

  const selected =
    shown.find((item) => item.id === selectedId) ?? shown[0] ?? null;

  return (
    <div className="os-workspace-grid os-workspace-grid--calendar">
      <section className="os-calendar-main">
        <div className="os-calendar-header">
          <div>
            <h1 className="os-interact-page-title">Calendar</h1>
            <p className="os-interact-page-subtitle">
              Week of{" "}
              {monday.toLocaleDateString(undefined, {
                month: "short",
                day: "numeric",
                year: "numeric",
              })}{" "}
              &middot; sample schedule
            </p>
          </div>

          <div className="os-calendar-controls">
            <div className="os-calendar-filters" role="tablist">
              {(["All", "Meeting", "Event"] as const).map((f) => (
                <button
                  key={f}
                  type="button"
                  role="tab"
                  aria-selected={filter === f}
                  className={`os-cal-pill${filter === f ? " is-active" : ""}`}
                  onClick={() => setFilter(f)}
                >
                  {f === "All" ? "All" : `${f}s`}
                </button>
              ))}
            </div>

            <div className="os-calendar-stepper">
              <button
                type="button"
                className="os-cal-step-btn"
                aria-label="Previous week"
                onClick={() => setWeek((w) => w - 1)}
              >
                <ChevronLeftSmallIcon width={15} height={15} />
              </button>
              <button
                type="button"
                className="os-cal-step-btn os-cal-step-btn--today"
                onClick={() => setWeek(0)}
              >
                Today
              </button>
              <button
                type="button"
                className="os-cal-step-btn"
                aria-label="Next week"
                onClick={() => setWeek((w) => w + 1)}
              >
                <ChevronRightSmallIcon width={15} height={15} />
              </button>
            </div>
          </div>
        </div>

        <div className="os-cal-grid-wrap">
          <div className="os-cal-days-head">
            <div className="os-cal-gutter-head" />
            {dayColumns.map((day) => (
              <div key={day.name} className="os-cal-day-col-head">
                <span>{day.name}</span> <strong>{day.num}</strong>
              </div>
            ))}
          </div>

          <div
            className="os-cal-body"
            style={{ height: `${HOURS.length * HOUR_HEIGHT}px` }}
          >
            <div className="os-cal-time-col">
              {HOURS.map((hour) => (
                <div key={hour} className="os-cal-time-slot">
                  <span>{formatTime(hour)}</span>
                </div>
              ))}
            </div>

            <div className="os-cal-day-columns">
              {dayColumns.map((day, di) => {
                const dayEvents = shown.filter((i) => i.day === di);

                return (
                  <div key={day.name} className="os-cal-day-col">
                    {HOURS.map((hour) => (
                      <div key={hour} className="os-cal-hour-cell" />
                    ))}

                    {dayEvents.map((event) => {
                      const top = (event.start - 8) * HOUR_HEIGHT + 2;
                      const height = Math.max(
                        40,
                        (event.end - event.start) * HOUR_HEIGHT - 4
                      );
                      const isSelected = selected?.id === event.id;

                      return (
                        <button
                          key={event.id}
                          type="button"
                          className={`os-cal-event ${
                            event.kind === "Meeting" ? "is-peach" : "is-mint"
                          }${isSelected ? " is-selected" : ""}`}
                          style={{ top: `${top}px`, height: `${height}px` }}
                          onClick={() => setSelectedId(event.id)}
                        >
                          <strong>{event.title}</strong>
                          <span>
                            {formatTime(event.start)} &ndash;{" "}
                            {formatTime(event.end)}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      <aside className="os-calendar-detail" aria-label="Event details">
        {selected ? (
          <>
            <span
              className={`os-cal-kind-badge ${
                selected.kind === "Meeting" ? "is-peach" : "is-mint"
              }`}
            >
              {selected.kind}
            </span>

            <h2 className="os-calendar-detail-title">{selected.title}</h2>

            <ul className="os-contact-detail-meta">
              <li>
                <ClockOutlineIcon width={16} height={16} />
                <span>
                  {DAYS[selected.day]} &middot; {formatTime(selected.start)}{" "}
                  &ndash; {formatTime(selected.end)}
                </span>
              </li>
              <li>
                {/meet|zoom/i.test(selected.where) ? (
                  <VideoOutlineIcon width={16} height={16} />
                ) : (
                  <MapPinOutlineIcon width={16} height={16} />
                )}
                <span>{selected.where}</span>
              </li>
              {selected.people.length > 0 && (
                <li>
                  <ContactsNavIcon width={16} height={16} />
                  <span>{selected.people.join(", ")}</span>
                </li>
              )}
            </ul>
          </>
        ) : (
          <p className="os-interact-empty-hint">
            Select an event to inspect details.
          </p>
        )}
      </aside>
    </div>
  );
}
