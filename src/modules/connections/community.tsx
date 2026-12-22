import { useState, useEffect, useRef } from "react";
import {
  UserRound,
  Send,
  MessageCircle,
  ArrowLeft,
  Check,
  ShieldAlert,
} from "lucide-react";
import type { Thread } from "@/shared/contracts";
type Do = (
  op: string,
  id: string,
  data?: string,
) => Promise<boolean | undefined>;
export function Safety({ id, act }: { id: string; act: Do }) {
  const [mode, set] = useState(""),
    [text, reason] = useState("");
  return mode ? (
    <div className="stack">
      {mode === "report" ? (
        <label>
          Why are you reporting this person?
          <textarea
            maxLength={300}
            value={text}
            onChange={(e) => reason(e.target.value)}
          />
          <small>
            Stored locally for review. No external team is notified.
          </small>
        </label>
      ) : (
        <p>
          Blocking ends this connection and hides both profiles and listings.
          You cannot undo this here.
        </p>
      )}
      <div className="actions">
        <button onClick={() => set("")}>Go back</button>
        <button
          disabled={mode === "report" && !text.trim()}
          className="btn danger"
          onClick={async () => {
            if (await act(mode, id, text)) set("");
          }}
        >
          {mode === "report" ? "Submit report" : "Confirm block"}
        </button>
      </div>
    </div>
  ) : (
    <div className="chips">
      <button onClick={() => set("report")}>
        <ShieldAlert size={15} />
        Report
      </button>
      <button onClick={() => set("block")}>Block</button>
    </div>
  );
}
function Avatar({ thread: t }: { thread: Thread }) {
  return t.photo ? (
    <img className="avatar" src={t.photo} alt="" />
  ) : (
    <UserRound />
  );
}
function Chat({
  thread: t,
  act,
  back,
  busy,
}: {
  thread: Thread;
  act: Do;
  back: () => void;
  busy: boolean;
}) {
  const [body, set] = useState("");
  const list = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (list.current) list.current.scrollTop = list.current.scrollHeight;
  }, [t.messages.length]);
  useEffect(() => {
    if (t.unread && !busy) void act("read", t.id);
  }, [t.id, t.unread, busy, act]);
  return (
    <div className="stack chat">
      <div className="actions">
        <button aria-label="Back to conversations" onClick={back}>
          <ArrowLeft />
        </button>
        <Avatar thread={t} />
        <h3>{t.name}</h3>
        <button
          onClick={() => {
            if (
              window.confirm("End this connection and close the conversation?")
            )
              void act("remove", t.id);
          }}
        >
          Remove
        </button>
      </div>
      <div className="history" role="log" ref={list}>
        {!t.messages.length && (
          <p className="subtle">
            You’re connected. Start with a question about the move.
          </p>
        )}
        {t.messages.map((m, i) => (
          <div className={m.mine ? "outgoing bubble" : "bubble"} key={i}>
            <p>{m.text}</p>
            <small>
              {new Date(m.time).toLocaleString("en-CA", {
                month: "short",
                day: "numeric",
                hour: "numeric",
                minute: "2-digit",
              })}
            </small>
          </div>
        ))}
      </div>
      <form
        className="compose"
        onSubmit={async (e) => {
          e.preventDefault();
          if (body.trim() && (await act("send", t.id, body))) set("");
        }}
      >
        <input
          aria-label="Message"
          placeholder="Write a message…"
          value={body}
          onChange={(e) => set(e.target.value)}
          maxLength={2000}
          required
        />
        <button
          className="btn"
          aria-label="Send message"
          disabled={busy || !body.trim()}
        >
          <Send />
        </button>
      </form>
      <Safety id={t.id} act={act} />
    </div>
  );
}
export function Community({
  threads,
  act,
  messages,
  chatId,
  open,
  busy,
}: {
  threads: Thread[];
  act: Do;
  messages: boolean;
  chatId: string;
  open: (id: string) => void;
  busy: boolean;
}) {
  const t = threads.find((x) => x.accepted && x.id === chatId);
  const rows = messages ? threads.filter((x) => x.accepted) : threads;
  return (
    <div className="wrap narrow section">
      <h2>{messages ? "Messages" : "Matches"}</h2>
      {messages && t ? (
        <Chat
          key={t.id}
          thread={t}
          act={act}
          back={() => open("")}
          busy={busy}
        />
      ) : (
        <>
          <p className="subtle">
            {messages
              ? "Only accepted connections can exchange messages."
              : "Review requests and manage your connections. Find new recommendations on Discover."}
          </p>
          {!rows.length && (
            <div className="empty">
              <MessageCircle />
              <h3>
                {messages ? "No conversations yet" : "No connections yet"}
              </h3>
              Open a card on Discover to request a connection.
            </div>
          )}
          {rows.map((l) => (
            <div className="stack connection" key={l.id}>
              <div className="actions">
                <Avatar thread={l} />
                <div className="grow min-w-0">
                  <h3>
                    {l.name} {l.unread && <small>• New</small>}
                  </h3>
                  <p className="subtle truncate">
                    {messages
                      ? l.messages.at(-1)?.text || "Say hello"
                      : (l.accepted
                          ? "Connected"
                          : l.incoming
                            ? "Wants to connect"
                            : "Request sent") +
                        (l.listing ? " · " + l.listing : "")}
                  </p>
                </div>
                {l.accepted ? (
                  <button className="btn" onClick={() => open(l.id)}>
                    <MessageCircle />
                    Message
                  </button>
                ) : l.incoming ? (
                  <div className="chips">
                    <button onClick={() => act("decline", l.id)}>
                      Decline
                    </button>
                    <button
                      aria-pressed="true"
                      onClick={() => act("accept", l.id)}
                    >
                      <Check size={16} />
                      Accept
                    </button>
                  </div>
                ) : (
                  <button onClick={() => act("cancel", l.id)}>
                    Cancel request
                  </button>
                )}
              </div>
              {!messages && <Safety id={l.id} act={act} />}
            </div>
          ))}
        </>
      )}
    </div>
  );
}
