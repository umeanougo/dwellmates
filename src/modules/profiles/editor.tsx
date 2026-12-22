import { useState } from "react";
import { Users, House, KeyRound, Check } from "lucide-react";
import {
  blank,
  ages,
  jobs,
  intents,
  profileSchema,
  type Intent,
  type Profile,
} from ".";
import { areas, labels } from "../locations";
import {
  keys,
  pets,
  leaseOptions,
  traits,
  traitNames,
  type Trait,
} from "../preferences";
import { emptyListing, features, type Listing } from "../properties";
import { Basics } from "../properties/editor";
import { Field, Select, Chips, Photos } from "@/shared/components/controls";
import { date, money } from "@/shared/utilities/format";
const groups = [["team", "host"], ["room", "unit"], ["list"]] as const;
const questions = [
  "What are you looking for?",
  "Your housing plans",
  "Introduce yourself",
  "Living together",
  "Review your profile",
];
export function ProfileEditor({
  initial,
  save,
  busy,
}: {
  initial?: Profile;
  save: (p: Profile, listing?: Listing) => void;
  busy: boolean;
}) {
  const [p, set] = useState<Profile>(initial || blank),
    [step, goto] = useState(0),
    [h, setHome] = useState(emptyListing),
    [msg, tell] = useState("");
  const patch = (v: Partial<Profile>) => set((o) => ({ ...o, ...v }));
  const has = (i: Intent) => p.intents.includes(i);
  const enabled = groups.map((g) => g.some(has));
  const seeking = enabled[0] || enabled[1],
    listing = has("list") && !initial;
  const people = enabled[0] || has("room");

  function jump(i: number) {
    tell("");
    goto(i);
    document.querySelector(".modal")?.scrollTo(0, 0);
  }
  function goals(n: number, values: Intent[]) {
    patch({
      intents: [
        ...p.intents.filter((x) => !groups[n].some((i) => i === x)),
        ...values,
      ],
    });
  }
  function trait(k: Trait, desired = false) {
    const field = desired ? "wants" : "traits";
    return (
      <Select
        name={(desired ? "Preferred · " : "My ") + traitNames[k].toLowerCase()}
        any={desired ? "No preference" : "Prefer not to say"}
        options={traits[k]}
        value={p[field][k] || ""}
        set={(v) => {
          patch({
            [field]: { ...p[field], [k]: v || undefined },
            ...(!v && desired ? { hard: p.hard.filter((x) => x !== k) } : {}),
          });
        }}
      />
    );
  }
  return (
    <form
      className="stack"
      onSubmit={(e) => {
        e.preventDefault();
        if (step === 0 && !p.intents.length)
          return tell("Choose at least one goal.");
        if (step === 1 && seeking && !p.locations.length)
          return tell("Choose a preferred location.");
        if (step === 1 && people && p.min > p.max)
          return tell("Maximum budget must cover your minimum.");
        if (step === 4) {
          const result = profileSchema.safeParse(p);
          if (!result.success) return tell(result.error.issues[0].message);
          save(
            p,
            listing
              ? { ...h, title: h.offer + " in " + labels[h.area] }
              : undefined,
          );
          return;
        }
        jump(step === 2 && !seeking ? 4 : step + 1);
      }}
    >
      <div>
        <p className="subtle">
          Step {step + 2} of 6 · {initial ? "Edit profile" : "Local account"}
        </p>
        <progress value={step + 2} max={6} />
        <h3>{questions[step]}</h3>
      </div>
      {step === 0 && (
        <>
          <p>Choose all that apply. You can change these later.</p>
          {[Users, House, KeyRound].map((Icon, i) => (
            <button
              type="button"
              key={i}
              className="row"
              aria-pressed={enabled[i]}
              onClick={() => goals(i, enabled[i] ? [] : [groups[i][0]])}
            >
              <Icon />
              <span>
                {["Find a roommate", "Find a place", "List a place"][i]}
              </span>
              {enabled[i] && <Check />}
            </button>
          ))}
        </>
      )}
      {step === 1 && (
        <>
          {groups.slice(0, 2).map(
            (g, i) =>
              enabled[i] && (
                <Chips<Intent>
                  key={i}
                  name={
                    i
                      ? "What would you rent? Select one or both."
                      : "Do you already have a place? Select one or both."
                  }
                  choices={g}
                  values={p.intents.filter((x) => g.some((k) => x === k))}
                  caption={(k) =>
                    i
                      ? intents[k]
                      : k === "host"
                        ? "Yes, fill my room"
                        : "No, rent together"
                  }
                  set={(v) => {
                    if (v.length) goals(i, v);
                  }}
                />
              ),
          )}
          {enabled[0] && (
            <Field
              type="number"
              name="Number of roommates"
              value={p.count}
              min={1}
              required
              set={(v) => patch({ count: +v })}
            />
          )}
          {seeking && (
            <>
              {people && (
                <div className="pair">
                  <Field
                    name="Minimum per person ($)"
                    type="number"
                    value={p.min}
                    set={(v) => patch({ min: +v })}
                  />
                  <Field
                    name="Maximum per person ($)"
                    type="number"
                    required
                    value={p.max}
                    min={1}
                    set={(v) => patch({ max: +v })}
                  />
                </div>
              )}
              {has("unit") && (
                <Field
                  name="Entire unit maximum ($)"
                  type="number"
                  required
                  value={p.unitMax}
                  min={1}
                  set={(v) => patch({ unitMax: +v })}
                />
              )}
              <div className="pair">
                <Field
                  name="Move-in date"
                  type="date"
                  required
                  value={p.move}
                  set={(move) => patch({ move })}
                />
                <Select
                  name="Lease duration"
                  options={leaseOptions}
                  value={p.lease}
                  set={(lease) =>
                    patch({
                      lease,
                      hard:
                        lease === "Flexible"
                          ? p.hard.filter((x) => x !== "lease")
                          : p.hard,
                    })
                  }
                />
              </div>
              <label>
                Preferred locations
                <select
                  value=""
                  onChange={(e) => {
                    if (e.target.value)
                      patch({ locations: [...p.locations, e.target.value] });
                  }}
                >
                  <option value="">Add an area</option>
                  {areas
                    .filter((k) => !p.locations.includes(k))
                    .map((k) => (
                      <option key={k} value={k}>
                        {labels[k]}
                      </option>
                    ))}
                </select>
              </label>
              <Chips
                name=""
                choices={p.locations}
                values={p.locations}
                set={(locations) => patch({ locations })}
                caption={(v) => labels[v] + " ×"}
              />
            </>
          )}
          {listing && (
            <>
              <h3>Start a listing draft</h3>
              <Basics home={h} patch={(x) => setHome({ ...h, ...x })} />
            </>
          )}
          {initial && has("list") && (
            <p>
              Manage your properties under My listings. Existing listings are
              preserved.
            </p>
          )}
        </>
      )}
      {step === 2 && (
        <>
          <Photos
            values={p.photo ? [p.photo] : []}
            limit={1}
            set={(v) => patch({ photo: v[0] || "" })}
          />
          <Field
            name="Display name"
            value={p.name}
            required
            maxLength={50}
            set={(name) => patch({ name })}
          />
          <label>
            Short bio
            <textarea
              value={p.bio}
              rows={3}
              maxLength={450}
              onChange={(e) => patch({ bio: e.target.value })}
            />
          </label>
          <p className="subtle">
            Keep contact details and addresses out of your profile.
          </p>
          <Select
            name="Occupation"
            options={jobs}
            value={p.job}
            set={(job) => patch({ job })}
          />
          <details>
            <summary>Optional private details</summary>
            <div className="pair">
              <Select
                name="Age range"
                value={p.age}
                options={ages}
                set={(age) => patch({ age })}
              />
              <Field
                name="Gender"
                maxLength={40}
                value={p.gender}
                set={(gender) => patch({ gender })}
              />
            </div>
          </details>
        </>
      )}
      {step === 3 && (
        <>
          <div className="pair">
            <Select
              name="My pets"
              value={p.pet}
              options={["None", ...pets] as const}
              any="Prefer not to say"
              set={(pet) => patch({ pet })}
            />
            {trait("smoke")}
          </div>
          <h3>My preferences</h3>
          {trait("smoke", true)}
          <label className="check">
            <input
              type="checkbox"
              checked={p.accepts === null}
              onChange={(e) =>
                patch({
                  accepts: e.target.checked ? null : [],
                  hard: p.hard.filter((k) => k !== "pets"),
                })
              }
            />
            No pet preference
          </label>
          {p.accepts !== null && (
            <>
              <Chips
                name="Comfortable living with"
                choices={pets}
                values={p.accepts}
                set={(accepts) => patch({ accepts })}
              />
              {!p.accepts.length && <p>Pet-free household only</p>}
            </>
          )}
          {people && (
            <details>
              <summary>More lifestyle preferences</summary>
              <div className="stack">
                {keys.slice(1).map((k) => (
                  <div className="pair" key={k}>
                    {trait(k)}
                    {trait(k, true)}
                  </div>
                ))}
              </div>
            </details>
          )}
          {enabled[1] && (
            <details>
              <summary>Preferred amenities</summary>
              <Chips
                name="Nice to have"
                values={p.amenities}
                choices={features}
                set={(amenities) => patch({ amenities })}
              />
            </details>
          )}
          <Chips<Profile["hard"][number]>
            name="Dealbreakers"
            values={p.hard}
            choices={[
              "budget",
              "location",
              "timing",
              ...(p.accepts !== null ? ["pets" as const] : []),
              ...(p.lease !== "Flexible" ? ["lease" as const] : []),
              ...keys.filter((k) => p.wants[k] && (people || k === "smoke")),
            ]}
            caption={(k) =>
              ({
                budget: "Budget",
                location: "Location",
                timing: "Within 31 days",
                lease: "Lease",
                pets: "Pets",
                ...traitNames,
              })[k]
            }
            set={(hard) => patch({ hard })}
          />
          <p className="subtle">
            Selected requirements exclude results, including missing answers.
            Other preferences affect ranking.
          </p>
        </>
      )}
      {step === 4 && (
        <div className="callout">
          <h3>{p.name}</h3>
          <p>{p.intents.map((k) => intents[k]).join(" · ")}</p>
          {seeking && (
            <>
              <p>
                {p.locations.map((k) => labels[k]).join(", ")} · {date(p.move)}
              </p>
              {people && (
                <p>
                  {money(p.min)} – {money(p.max)} per person
                </p>
              )}
              {has("unit") && <p>Up to {money(p.unitMax)} for the full unit</p>}
              <p>Dealbreakers · {p.hard.join(", ") || "None"}</p>
            </>
          )}
          {listing && (
            <p>
              New draft · {h.offer} in {labels[h.area]} · {money(h.rent)}
            </p>
          )}
        </div>
      )}
      {msg && <p role="alert">{msg}</p>}
      <div className="actions">
        {step > 0 ? (
          <button
            type="button"
            onClick={() => jump(step === 4 && !seeking ? 2 : step - 1)}
          >
            Back
          </button>
        ) : (
          <span />
        )}
        <button disabled={busy} className="btn">
          {step === 4 ? "Save profile" : "Continue"}
        </button>
      </div>
    </form>
  );
}
