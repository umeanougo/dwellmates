import * as Dialog from "@radix-ui/react-dialog";
import { X, Camera } from "lucide-react";
import { useState, type ReactNode } from "react";
export function Modal({
  title,
  close,
  children,
}: {
  title: string;
  close: () => void;
  children: ReactNode;
}) {
  return (
    <Dialog.Root
      open
      onOpenChange={(v) => {
        if (!v) close();
      }}
    >
      <Dialog.Portal>
        <Dialog.Overlay className="overlay" />
        <Dialog.Content className="modal" aria-describedby={undefined}>
          <div className="modalHeading">
            <Dialog.Title>{title}</Dialog.Title>
            <Dialog.Close className="round" aria-label="Close">
              <X />
            </Dialog.Close>
          </div>
          {children}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
export function Select<T extends string>({
  name,
  value,
  options,
  set,
  any,
}: {
  name: string;
  value: string;
  options: readonly T[];
  set: (v: T) => void;
  any?: string;
}) {
  return (
    <label>
      {name}
      <select value={value} onChange={(e) => set(e.target.value as T)}>
        {any && <option value="">{any}</option>}
        {options.map((o) => (
          <option key={o}>{o}</option>
        ))}
      </select>
    </label>
  );
}
export function Field({
  name,
  value,
  set,
  type = "text",
  required = false,
  min = 0,
  step = 1,
  maxLength,
}: {
  name: string;
  value: string | number;
  set: (v: string) => void;
  type?: string;
  required?: boolean;
  min?: number;
  step?: number;
  maxLength?: number;
}) {
  return (
    <label>
      {name}
      <input
        required={required}
        maxLength={maxLength}
        type={type}
        min={type === "number" ? min : undefined}
        step={step}
        value={value === 0 && min !== 0 ? "" : value}
        onChange={(e) => set(e.target.value)}
      />
    </label>
  );
}
export function Chips<T extends string>({
  name,
  values,
  choices,
  set,
  caption,
}: {
  name: string;
  values: T[];
  choices: readonly T[];
  set: (v: T[]) => void;
  caption?: (v: T) => string;
}) {
  return (
    <fieldset>
      <legend>{name}</legend>
      <div className="chips">
        {choices.map((k) => (
          <button
            type="button"
            aria-pressed={values.includes(k)}
            key={k}
            onClick={() =>
              set(
                values.includes(k)
                  ? values.filter((x) => x !== k)
                  : [...values, k],
              )
            }
          >
            {caption ? caption(k) : k}
          </button>
        ))}
      </div>
    </fieldset>
  );
}
export function Photos({
  values,
  set,
  limit = 5,
}: {
  values: string[];
  set: (v: string[]) => void;
  limit?: number;
}) {
  const [msg, show] = useState("");
  return (
    <div className="chips">
      {values.map((p) => (
        <button
          key={p}
          aria-label="Remove photo"
          type="button"
          onClick={() => set(values.filter((v) => v !== p))}
        >
          <img className="avatar" src={p} alt="" />
          <X size={16} />
        </button>
      ))}
      {values.length < limit && (
        <label className="btn secondary">
          <Camera size={18} /> Add photo
          <input
            className="sr-only"
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={async (e) => {
              const f = e.target.files?.[0];
              if (!f) return;
              show("Uploading…");
              try {
                const r = await fetch("/api/photos", {
                  method: "POST",
                  body: f,
                });
                const result = await r.json();
                if (!r.ok) throw new Error(result.error);
                set([...values, result.url]);
                show("");
              } catch (err) {
                show(String(err));
              }
            }}
          />
        </label>
      )}
      {msg}
    </div>
  );
}
