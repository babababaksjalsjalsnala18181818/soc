"use client";

import { useEffect, useRef, useState } from "react";
import { useSession } from "next-auth/react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";

export default function ThreadPage() {
  const { status } = useSession();
  const router = useRouter();
  const { userId } = useParams();
  const [partner, setPartner] = useState(null);
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState("");
  const bottomRef = useRef(null);

  async function load() {
    const res = await fetch(`/api/messages?with=${userId}`);
    const data = await res.json();
    setMessages(data.messages || []);
  }

  async function loadPartner() {
    const res = await fetch(`/api/users`);
    const data = await res.json();
    const found = (data.users || []).find((u) => u.id === userId);
    if (found) setPartner(found);
  }

  useEffect(() => {
    if (status === "unauthenticated") router.replace("/login");
    if (status === "authenticated") {
      load();
      loadPartner();
      const t = setInterval(load, 3000);
      return () => clearInterval(t);
    }
  }, [status, userId]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length]);

  async function send() {
    const trimmed = text.trim();
    if (!trimmed) return;
    setText("");
    await fetch("/api/messages", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ to: userId, content: trimmed }),
    });
    load();
  }

  if (status !== "authenticated") return null;

  return (
    <div className="max-w-xl mx-auto md:border-x border-line min-h-screen flex flex-col">
      <header className="sticky top-0 z-30 backdrop-blur bg-ink/70 border-b border-line px-4 py-3 flex items-center gap-3">
        <Link href="/messages" className="focus-ring text-mist hover:text-white">
          ←
        </Link>
        {partner && (
          <>
            <img src={partner.avatar} alt="" className="h-8 w-8 rounded-full object-cover" />
            <span className="font-medium text-white">{partner.username}</span>
          </>
        )}
      </header>

      <div className="flex-1 p-4 space-y-2 overflow-y-auto">
        {messages.map((m) => (
          <MessageBubble key={m.id} message={m} />
        ))}
        <div ref={bottomRef} />
      </div>

      <div className="sticky bottom-0 border-t border-line bg-ink/90 backdrop-blur p-3 flex gap-2">
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && send()}
          placeholder="Mesaj yaz…"
          className="focus-ring flex-1 rounded-full bg-panel border border-line px-4 py-2.5 text-sm text-white placeholder:text-mist outline-none"
        />
        <button
          onClick={send}
          disabled={!text.trim()}
          className="focus-ring rounded-full bg-blurple hover:bg-blurple2 disabled:opacity-40 text-white px-5 text-sm font-medium"
        >
          Gönder
        </button>
      </div>
    </div>
  );
}

function MessageBubble({ message }) {
  const { data: session } = useSession();
  const mine = message.from === session?.user?.id;
  return (
    <div className={`flex ${mine ? "justify-end" : "justify-start"}`}>
      <div
        className={`max-w-[75%] rounded-2xl px-4 py-2 text-sm ${
          mine ? "bg-blurple text-white rounded-br-sm" : "bg-panel text-white rounded-bl-sm"
        }`}
      >
        {message.content}
      </div>
    </div>
  );
}
