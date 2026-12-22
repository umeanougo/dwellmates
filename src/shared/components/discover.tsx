import { useState, type ReactNode } from "react";
import {
  Heart,
  MapPin,
  CalendarDays,
  Search,
  SlidersHorizontal,
  ChevronDown,
  Wallet,
  Users,
  House,
  Sparkles,
  ArrowDownUp,
  BedDouble,
  Bath,
  Home,
  Check,
  X,
} from "lucide-react";
import type { Item, View } from "@/shared/contracts";
import { areas, areaName, labels } from "@/modules/locations";
import { offers, types, features } from "@/modules/properties";
import { pets, traits, leaseOptions } from "@/modules/preferences";
import {
  filterItems,
  initial,
  sorts,
  type Filters,
} from "@/modules/matching/filters";
import { date, money } from "../utilities/format";
import { Modal, Select, Field, Chips } from "./controls";
export function Photo({ item: i }: { item: Item }) {
  const src = "rent" in i ? i.photos[0] : i.photo;
  return src ? (
    <img
      className={"cover " + ("rent" in i ? "" : "portrait")}
      alt={"rent" in i ? i.title : i.name}
      src={src}
    />
  ) : (
    <span className="placeholder">
      {"rent" in i ? <Home size={54} /> : i.name.slice(0, 1)}
    </span>
  );
}
function Summary({ item: i }: { item: Item }) {
  const h = "rent" in i;
  return (
    <div className="summary">
      <div className="cardTitle">
        {h ? (
          <>
            <b>{money(i.rent)}</b> <span>/ month</span>
          </>
        ) : (
          <>
            <b>{i.name}</b>
            <span className="job">
              {i.job === "Prefer not to say" ? "" : i.job}
            </span>
          </>
        )}
      </div>
      <p className="truncate">
        {h
          ? i.title
          : i.intents.includes("host")
            ? "Has a room to share"
            : i.intents.includes("team")
              ? "Looking for a roommate"
              : "Looking for a room"}
      </p>
      <p className="subtle truncate">
        <MapPin />
        {areaName(h ? i.area : i.locations[0])}
      </p>
      <div className="facts">
        {h ? (
          <>
            <span>
              <BedDouble />
              {i.beds} bed
            </span>
            <span>
              <Bath />
              {i.baths} bath
            </span>
            <span>{i.furnished ? "Furnished" : "Unfurnished"}</span>
          </>
        ) : (
          <>
            <span>
              <Wallet />
              {money(i.min)} – {money(i.max)}
            </span>
            <span>{i.traits.work || i.pet || "Flexible"}</span>
          </>
        )}
      </div>
    </div>
  );
}
export function Detail({
  item: i,
  children,
}: {
  item: Item;
  children: ReactNode;
}) {
  const h = "rent" in i;
  return (
    <div className="stack detail">
      <div className="detailPhoto">
        <Photo item={i} />
      </div>
      {h && i.photos.length > 1 && (
        <div className="gallery">
          {i.photos.slice(1).map((url) => (
            <img key={url} src={url} alt={i.title} />
          ))}
        </div>
      )}
      <h3>
        {h
          ? money(i.rent) + " / month · " + i.basis
          : i.name + " · " + money(i.min) + " – " + money(i.max)}
      </h3>
      <p className="subtle">
        {h ? areaName(i.area) : i.locations.map(areaName).join(" · ")} ·{" "}
        {date(h ? i.available : i.move)} · {i.lease}
      </p>
      <p>{h ? i.description : i.bio}</p>
      <div className="chips">
        {(h
          ? [
              i.type,
              i.offer,
              i.beds + " bed",
              i.baths + " bath",
              i.spaces + " space(s)",
              i.furnished ? "Furnished" : "Unfurnished",
              i.utilities ? "Utilities included" : "Utilities extra",
              i.smoke,
              ...i.amenities,
              i.access,
              "Pets allowed · " + (i.allows.join(", ") || "None"),
              "Household pets · " + (i.pets.join(", ") || "None"),
            ]
          : [
              i.job,
              ...Object.values(i.traits),
              i.pet === "None" ? "No pets" : i.pet,
            ]
        )
          .filter(Boolean)
          .map((v, j) => (
            <span key={j}>{v}</span>
          ))}
      </div>
      {i.fit && (
        <div className="callout">
          <h3>
            {i.fit.score === null
              ? "More information needed"
              : i.fit.score + "% " + (h ? "property fit" : "compatible")}
          </h3>
          {i.fit.reasons.map((s) => (
            <p key={s}>
              <Check size={16} />
              {s}
            </p>
          ))}
          {i.fit.differences.map((s) => (
            <p key={s}>• {s}</p>
          ))}
          {!!i.fit.missing.length && (
            <p>Missing · {i.fit.missing.join(", ")}</p>
          )}
        </div>
      )}
      {children}
    </div>
  );
}
export function Discover({
  view,
  open,
  save,
  saved = false,
}: {
  view: View;
  open: (i: Item) => void;
  save: (i: Item) => void;
  saved?: boolean;
}) {
  const [tab, choose] = useState(0),
    [sort, sortBy] = useState(sorts[0]),
    [f, filter] = useState(initial),
    [panel, show] = useState("");
  const set = (x: Partial<Filters>) => filter({ ...f, ...x });
  const results = filterItems(
    view.items.filter((i) => !saved || view.saved.includes(i.id)),
    tab,
    f,
    sort,
  );
  const active = Object.entries(f).filter(([, v]) => v.length);
  const dates = (
    <Field
      type="date"
      name="Move in by"
      value={f.move}
      set={(move) => set({ move })}
    />
  );
  const budget = (
    <div className="pair">
      <Field
        type="number"
        name="Monthly minimum ($)"
        value={f.min}
        set={(min) => set({ min })}
      />
      <Field
        type="number"
        name="Monthly maximum ($)"
        value={f.max}
        set={(max) => set({ max })}
      />
    </div>
  );
  const area = (
    <label>
      Location
      <select value={f.area} onChange={(e) => set({ area: e.target.value })}>
        <option value="">Greater Toronto Area</option>
        {areas.map((k) => (
          <option value={k} key={k}>
            {labels[k]}
          </option>
        ))}
      </select>
    </label>
  );
  return (
    <>
      {!saved && (
        <>
          <section className="hero">
            <div className="wrap">
              <h1>
                Find your place.
                <br />
                <em>Find your people.</em>
              </h1>
              <p>Discover roommates and rentals across the GTA.</p>
            </div>
          </section>
          <div className="wrap">
            <div className="searchbar">
              <button onClick={() => show("Location")}>
                <MapPin />
                <span>
                  Location
                  <strong>{labels[f.area] || "Greater Toronto Area"}</strong>
                </span>
                <ChevronDown />
              </button>
              <button onClick={() => show("Budget")}>
                <Wallet />
                <span>
                  Monthly budget
                  <strong>
                    {f.min || f.max
                      ? (f.min ? money(+f.min) : "$0") +
                        " – " +
                        (f.max ? money(+f.max) : "Any")
                      : "Any budget"}
                  </strong>
                </span>
                <ChevronDown />
              </button>
              <button onClick={() => show("Move-in date")}>
                <CalendarDays />
                <span>
                  Move-in date<strong>{date(f.move)}</strong>
                </span>
                <ChevronDown />
              </button>
              <button className="btn secondary" onClick={() => show("Filters")}>
                <SlidersHorizontal />
                Filters{active.length ? " · " + active.length : ""}
              </button>
              <button className="btn" onClick={() => show("Search")}>
                <Search />
                Search
              </button>
            </div>
          </div>
        </>
      )}
      <div className="wrap feed">
        {saved && <h2>Saved</h2>}
        <div className="toolbar">
          <div className="tabs">
            {[
              ["Recommended", Sparkles],
              ["Roommates", Users],
              ["Rooms & properties", House],
            ].map(([title, Icon], j) => (
              <button
                key={String(title)}
                aria-pressed={tab === j}
                onClick={() => choose(j)}
              >
                <Icon size={18} />
                {String(title)}
              </button>
            ))}
          </div>
          <label className="sort">
            <ArrowDownUp size={16} />
            <span>Sort by</span>
            <select
              aria-label="Sort by"
              value={sort}
              onChange={(e) => sortBy(e.target.value)}
            >
              {sorts.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
            <ChevronDown size={15} />
          </label>
        </div>
        {active.length > 0 && (
          <div className="chips active">
            {active.map(([k, v]) => (
              <button
                key={k}
                onClick={() => set({ [k]: initial[k as keyof Filters] })}
              >
                {labels[String(v)] ||
                  (["min", "max", "beds", "baths", "spaces"].includes(k)
                    ? k + " "
                    : "") + String(v)}{" "}
                <X size={14} />
              </button>
            ))}
            <button onClick={() => filter(initial)}>Reset filters</button>
          </div>
        )}
        <div className="gridCards">
          {results.map((i) => {
            const h = "rent" in i,
              liked = view.saved.includes(i.id);
            return (
              <article key={i.id} className="card">
                <button className="cardOpen" onClick={() => open(i)}>
                  <div className="image">
                    <Photo item={i} />
                    <span className="badge">
                      {h ? <House /> : <Users />}
                      {h ? i.offer : "Roommate"}
                    </span>
                    {i.fit?.score != null && (
                      <strong className="fit">
                        <Sparkles />
                        {i.fit.score}% {h ? "fit" : "match"}
                      </strong>
                    )}
                  </div>
                  <Summary item={i} />
                </button>
                <button
                  className={"round heart" + (liked ? " liked" : "")}
                  aria-label={
                    (liked ? "Unsave " : "Save ") + (h ? i.title : i.name)
                  }
                  onClick={() => save(i)}
                >
                  <Heart fill={liked ? "currentColor" : "none"} />
                </button>
              </article>
            );
          })}
        </div>
        {!results.length && (
          <div className="empty">
            <Search />
            <h3>
              {saved ? "No saved items here" : "No matches for this search"}
            </h3>
            <p>
              {saved
                ? "Use the heart on any card to keep it here."
                : "Try another area, adjust your preferences or clear your filters."}
            </p>
            <button
              className="btn secondary"
              onClick={() => {
                filter(initial);
                choose(0);
              }}
            >
              Reset filters
            </button>
          </div>
        )}
        <p className="foot">
          Local demo · Fictional profiles and homes · All prices in CAD
          {!view.me ? " · Sign in for personalized results" : ""}
        </p>
      </div>
      {panel && (
        <Modal title={panel} close={() => show("")}>
          <form
            className="stack"
            onSubmit={(e) => {
              e.preventDefault();
              show("");
            }}
          >
            {["Search", "Filters"].includes(panel) && (
              <>
                <Field
                  name="Search by keyword"
                  value={f.text}
                  set={(text) => set({ text })}
                />
                {area}
                {budget}
                {dates}
              </>
            )}
            {panel === "Location" && area}
            {panel === "Budget" && budget}
            {panel === "Move-in date" && dates}
            {panel === "Filters" && (
              <>
                <div className="pair">
                  <Select
                    name="Accommodation"
                    any="Any"
                    options={offers}
                    value={f.offer}
                    set={(offer) => set({ offer })}
                  />
                  <Select
                    name="Property type"
                    any="Any"
                    options={types}
                    value={f.type}
                    set={(type) => set({ type })}
                  />
                  <Select
                    name="Furnishing"
                    any="Any"
                    options={["Furnished", "Unfurnished"]}
                    value={f.furnishing}
                    set={(furnishing) => set({ furnishing })}
                  />
                  <Select
                    name="Lease"
                    any="Any"
                    options={leaseOptions}
                    value={f.lease}
                    set={(lease) => set({ lease })}
                  />
                  <Select
                    name="Pets allowed / owned"
                    any="Any"
                    options={pets}
                    value={f.pet}
                    set={(pet) => set({ pet })}
                  />
                  <Select
                    name="Smoking"
                    any="Any"
                    options={traits.smoke}
                    value={f.smoke}
                    set={(smoke) => set({ smoke })}
                  />
                  {(["beds", "baths", "spaces"] as const).map((k) => (
                    <Field
                      key={k}
                      name={"Minimum " + k}
                      type="number"
                      value={f[k]}
                      set={(v) => set({ [k]: v })}
                    />
                  ))}
                </div>
                <Chips
                  name="Amenities"
                  choices={features}
                  values={f.amenities}
                  set={(amenities) => set({ amenities })}
                />
              </>
            )}
            <div className="actions">
              <button type="button" onClick={() => filter(initial)}>
                Reset filters
              </button>
              <button className="btn">Show {results.length} results</button>
            </div>
          </form>
        </Modal>
      )}
    </>
  );
}
