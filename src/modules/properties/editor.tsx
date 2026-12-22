import { useState } from "react";
import { Plus } from "lucide-react";
import { areas, labels, areaName } from "../locations";
import { pets, traits, leaseOptions } from "../preferences";
import {
  emptyListing,
  types,
  features,
  offers,
  states,
  type Listing,
  type Property,
} from ".";
import { Field, Select, Chips, Photos } from "@/shared/components/controls";
import { money } from "@/shared/utilities/format";
export function Basics({
  home: h,
  patch,
}: {
  home: Listing;
  patch: (p: Partial<Listing>) => void;
}) {
  return (
    <>
      <div className="pair">
        <Select
          name="Accommodation offered"
          value={h.offer}
          options={offers}
          set={(offer) =>
            patch({
              offer,
              basis:
                offer === "Entire property"
                  ? "Entire unit"
                  : offer === "Shared room"
                    ? "Per person"
                    : "Per room",
            })
          }
        />
        <label>
          Location
          <select
            required
            value={h.area}
            onChange={(e) => patch({ area: e.target.value })}
          >
            <option value="">Choose area</option>
            {areas.map((v) => (
              <option value={v} key={v}>
                {labels[v]}
              </option>
            ))}
          </select>
        </label>
        <Field
          name="Monthly rent (CAD)"
          required
          type="number"
          min={1}
          value={h.rent}
          set={(v) => patch({ rent: +v })}
        />
        <Field
          name="Available from"
          required
          type="date"
          value={h.available}
          set={(available) => patch({ available })}
        />
      </div>
    </>
  );
}
export function Editor({
  home,
  save,
  busy,
}: {
  home?: Property;
  save: (data: Listing) => void;
  busy: boolean;
}) {
  const [h, set] = useState<Listing>(home || emptyListing);
  const patch = (p: Partial<Listing>) => set((v) => ({ ...v, ...p }));
  return (
    <form
      className="stack"
      onSubmit={(e) => {
        e.preventDefault();
        save(h);
      }}
    >
      <p className="subtle">
        Use neighbourhoods only. Leave addresses and contact information out of
        your text and photos.
      </p>
      <Field
        required
        name="Title"
        value={h.title}
        maxLength={90}
        set={(title) => patch({ title })}
      />
      <label>
        Description
        <textarea
          rows={3}
          value={h.description}
          maxLength={1200}
          onChange={(e) => patch({ description: e.target.value })}
        />
      </label>
      <Basics home={h} patch={patch} />
      <div className="pair">
        <Select
          name="Property type"
          options={types}
          value={h.type}
          set={(type) => patch({ type })}
        />
        <Select
          name="Rent basis"
          options={
            h.offer === "Entire property"
              ? (["Entire unit"] as const)
              : (["Per person", "Per room"] as const)
          }
          value={h.basis}
          set={(basis) => patch({ basis })}
        />
        {(["beds", "baths", "spaces"] as const).map((k, j) => (
          <Field
            key={k}
            required
            type="number"
            name={["Bedrooms", "Bathrooms", "Available spaces"][j]}
            value={h[k]}
            min={[0, 0.5, 1][j]}
            step={j === 1 ? 0.5 : 1}
            set={(v) => patch({ [k]: +v })}
          />
        ))}
        <Select
          name="Lease duration"
          options={leaseOptions}
          value={h.lease}
          set={(lease) => patch({ lease })}
        />
        <label className="check">
          <input
            type="checkbox"
            checked={h.utilities}
            onChange={() => patch({ utilities: !h.utilities })}
          />
          Utilities included
        </label>
        <label className="check">
          <input
            type="checkbox"
            checked={h.furnished}
            onChange={() => patch({ furnished: !h.furnished })}
          />
          Furnished
        </label>
      </div>
      <Photos values={h.photos} set={(photos) => patch({ photos })} />
      <Chips
        name="Amenities"
        values={h.amenities}
        choices={features}
        set={(amenities) => patch({ amenities })}
      />
      <Field
        name="Accessibility features"
        maxLength={150}
        value={h.access}
        set={(access) => patch({ access })}
      />
      <Chips
        name="Pets in the household"
        choices={pets}
        values={h.pets}
        set={(pets) => patch({ pets })}
      />
      <Chips
        name="Pets allowed"
        choices={pets}
        values={h.allows}
        set={(allows) => patch({ allows })}
      />
      <div className="pair">
        <Select
          name="Smoking"
          options={traits.smoke}
          value={h.smoke}
          set={(smoke) => patch({ smoke })}
        />
        <Select
          name="Status"
          options={states}
          value={h.status}
          set={(status) => patch({ status })}
        />
      </div>
      <button disabled={busy} className="btn">
        {h.status === "Published" ? "Save and publish" : "Save listing"}
      </button>
    </form>
  );
}
export function Listings({
  homes,
  edit,
  change,
}: {
  homes: Property[];
  edit: (p?: Property) => void;
  change: (h: Property) => void;
}) {
  return (
    <div className="wrap section narrow">
      <div className="actions">
        <h2>My listings</h2>
        <button className="btn" onClick={() => edit()}>
          <Plus />
          Add listing
        </button>
      </div>
      {!homes.length && (
        <div className="empty">
          <h3>Share your first space</h3>
          <p>Save a draft, then publish when you’re ready.</p>
        </div>
      )}
      {homes.map((h) => (
        <div className="listing" key={h.id}>
          {h.photos[0] && <img src={h.photos[0]} alt="" />}
          <div>
            <h3>{h.title}</h3>
            <p className="subtle">
              {h.status} · {areaName(h.area)} · {money(h.rent)} / month
            </p>
            <div className="chips">
              <button onClick={() => edit(h)}>Edit</button>
              {states
                .filter(
                  (s) =>
                    s !== h.status &&
                    s !== "Draft" &&
                    (s !== "Paused" || h.status === "Published"),
                )
                .map((s) => (
                  <button key={s} onClick={() => change({ ...h, status: s })}>
                    {s === "Published"
                      ? h.status === "Draft"
                        ? "Publish"
                        : "Reactivate"
                      : s === "Paused"
                        ? "Pause"
                        : s === "Rented"
                          ? "Mark rented"
                          : "Archive"}
                  </button>
                ))}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
