"use client";
import { useState, useEffect } from "react";
import {
  Compass,
  Users,
  Heart,
  MessageCircle,
  House,
  ChevronDown,
  ArrowRight,
  UserRound,
  ArrowLeftRight,
  LoaderCircle,
} from "lucide-react";
import { Discover, Detail } from "@/shared/components/discover";
import { Modal } from "@/shared/components/controls";
import type { Item, View } from "@/shared/contracts";
import { personas } from "@/infrastructure/database/fixtures";
import { ProfileEditor } from "@/modules/profiles/editor";
import { Listings, Editor } from "@/modules/properties/editor";
import type { Property } from "@/modules/properties";
const nav = [
  ["Discover", Compass],
  ["Matches", Users],
  ["Saved", Heart],
  ["Messages", MessageCircle],
  ["My listings", House],
] as const;
export default function Client() {
  const [home, setHome] = useState<Property>();
  const [v, update] = useState<View>(),
    [page, go] = useState("Discover"),
    [panel, show] = useState(""),
    [selected, pick] = useState<Item>(),
    [error, warn] = useState(""),
    [busy, wait] = useState(false);
  function close() {
    show("");
    warn("");
    pick(undefined);
  }
  async function act(
    op: string,
    id?: string,
    data?: unknown,
    listing?: unknown,
  ) {
    if (busy) return;
    wait(true);
    warn("");
    try {
      const r = await fetch(
        "/api/state",
        op
          ? {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ op, id, data, listing }),
            }
          : { cache: "no-store" },
      );
      const next = await r.json();
      if (!r.ok) throw new Error(next.error);
      update(next);
      if (op !== "save") close();
      if (["persona", "logout", "login", "register"].includes(op))
        go("Discover");
      if (next.logged && !next.me) show("Profile");
    } catch (e) {
      warn(e instanceof Error ? e.message : "Please retry.");
    } finally {
      wait(false);
    }
  }
  useEffect(() => {
    fetch("/api/state")
      .then((r) => r.json())
      .then((data) => {
        if (data.error) warn(data.error);
        else {
          update(data);
          if (data.logged && !data.me) show("Profile");
        }
      })
      .catch(() => warn("Could not load. Please refresh."));
  }, []);
  const me = v?.me;
  function guard(fn: () => void) {
    if (!me) {
      show(v?.logged ? "Profile" : "Try demo");
      return;
    }
    fn();
  }
  function navigate(name: string) {
    close();
    go(name);
    window.scrollTo(0, 0);
  }
  const auth = panel === "Sign in" || panel === "Register";
  return (
    <>
      <header>
        <div className="wrap head">
          <button className="brand" onClick={() => navigate("Discover")}>
            <img src="/icon.svg" alt="" />
            Dwellmates
          </button>
          <nav>
            {nav.map(([name, Icon]) => (
              <button
                aria-current={page === name ? "page" : undefined}
                key={name}
                onClick={() =>
                  name === "Discover"
                    ? navigate(name)
                    : guard(() => navigate(name))
                }
              >
                <Icon />
                {name}
              </button>
            ))}
          </nav>
          <div className="account">
            {v?.logged ? (
              <button aria-label="Profile" onClick={() => show("Account")}>
                {me?.photo ? (
                  <img className="avatar" src={me.photo} alt="" />
                ) : (
                  <UserRound />
                )}
                {me?.name || "Profile"} <ChevronDown size={16} />
              </button>
            ) : (
              <>
                <button onClick={() => show("Sign in")}>Sign in</button>
                <button className="btn" onClick={() => show("Try demo")}>
                  Try demo <ArrowRight size={16} />
                </button>
              </>
            )}
          </div>
        </div>
      </header>
      {error && !panel && (
        <p role="alert">
          {error} <button onClick={() => act("")}>Refresh</button>
        </p>
      )}
      {!v ? (
        <div className="empty">
          <LoaderCircle className="animate-spin" />
          Loading Dwellmates…
        </div>
      ) : (
        <main>
          {["Discover", "Saved"].includes(page) ? (
            <Discover
              key={page + me?.id}
              view={v}
              saved={page === "Saved"}
              open={(i) => {
                pick(i);
                show("Detail");
              }}
              save={(i) => guard(() => act("save", i.id))}
            />
          ) : page === "My listings" ? (
            <Listings
              homes={v.mine}
              edit={(p) => {
                setHome(p);
                show(p ? "Edit listing" : "Add listing");
              }}
              change={(h) => act("property", h.id, h)}
            />
          ) : (
            <div className="wrap section">
              <h2>{page}</h2>
            </div>
          )}
        </main>
      )}
      {panel && (
        <Modal
          title={
            panel === "Detail" && selected
              ? "rent" in selected
                ? selected.title
                : "Meet " + selected.name
              : panel === "Try demo"
                ? "Choose a demo profile"
                : panel === "Account"
                  ? "Your account"
                  : panel
          }
          close={close}
        >
          <div className="stack">
            {panel === "Profile" && (
              <ProfileEditor
                initial={me}
                busy={busy}
                save={(p, h) => act("profile", undefined, p, h)}
              />
            )}
            {["Edit listing", "Add listing"].includes(panel) && (
              <Editor
                home={home}
                busy={busy}
                save={(p) => act("property", home?.id, p)}
              />
            )}
            {panel === "Detail" && selected && (
              <Detail item={selected}>
                <button
                  className="btn"
                  onClick={() => guard(() => act("save", selected.id))}
                >
                  <Heart size={18} />
                  {v?.saved.includes(selected.id)
                    ? "Remove from saved"
                    : "Save for later"}
                </button>
                {!v?.logged && (
                  <button onClick={() => show("Try demo")}>
                    Try a demo profile for personalized matches
                  </button>
                )}
              </Detail>
            )}
            {panel === "Try demo" && (
              <>
                <p className="subtle">
                  Local demo only. These fictional accounts share one database.
                  Anyone here can switch profiles.
                </p>
                {personas.map((p) => (
                  <button
                    key={p.id}
                    className="row"
                    disabled={busy}
                    onClick={() => act("persona", p.id)}
                  >
                    {p.id === "p0" || p.id === "p19" ? (
                      <img
                        className="avatar"
                        alt=""
                        src={"/images/person" + p.id.slice(1) + ".webp"}
                      />
                    ) : (
                      <UserRound />
                    )}
                    <span>
                      <b>{p.name}</b>
                      <br />
                      {p.role}
                    </span>
                    <ArrowRight />
                  </button>
                ))}
                <button className="btn" onClick={() => show("Register")}>
                  Create local account
                </button>
              </>
            )}
            {panel === "Account" && (
              <>
                <p>Local demo · {me?.name}</p>
                <button className="btn" onClick={() => show("Profile")}>
                  Edit profile & preferences
                </button>
                {v?.admin && (
                  <a className="btn secondary" href="/developer">
                    Developer dashboard
                  </a>
                )}
                <button
                  className="btn secondary"
                  onClick={() => show("Try demo")}
                >
                  <ArrowLeftRight size={16} />
                  Switch demo profile
                </button>
                <button onClick={() => act("logout")}>Sign out</button>
              </>
            )}
            {auth && (
              <form
                className="stack"
                onSubmit={(e) => {
                  e.preventDefault();
                  const form = new FormData(e.currentTarget);
                  void act(
                    panel === "Register" ? "register" : "login",
                    undefined,
                    {
                      email: form.get("email"),
                      password: form.get("password"),
                      adult: form.has("adult"),
                    },
                  );
                }}
              >
                <p>
                  Development only · Use a fictional email and a unique test
                  password. No email is sent.
                </p>
                <label>
                  Email
                  <input required type="email" name="email" />
                </label>
                <label>
                  Password (10+ characters)
                  <input
                    required
                    name="password"
                    minLength={10}
                    type="password"
                  />
                </label>
                {panel === "Register" && (
                  <label className="check">
                    <input type="checkbox" required name="adult" />I am at least
                    18 years old
                  </label>
                )}
                <button disabled={busy} className="btn">
                  {panel === "Register" ? "Create account" : "Sign in"}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    warn("");
                    show(panel === "Register" ? "Sign in" : "Register");
                  }}
                >
                  {panel === "Register"
                    ? "Sign in instead"
                    : "Create local account"}
                </button>
              </form>
            )}
            {error && <p role="alert">{error}</p>}
          </div>
        </Modal>
      )}
    </>
  );
}
