"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";

function timeAgo(dateStr) {
  const diff = Date.now() - new Date(dateStr).getTime();
  const m = Math.floor(diff / 60000);
  if (m < 1) return "az önce";
  if (m < 60) return `${m}dk`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}sa`;
  return `${Math.floor(h / 24)}g`;
}

export default function MessagesPage() {
  const { status } = useSession();
  const router = useRouter();
  const [conversations, setConversations] = useState(null);

  async function load() {
    const res = await fetch("/api/messages");
    const data = await res.json();
    setConversations(data.conversations || []);
  }

  useEffect(() => {
    if (status === "unauthenticated") router.replace("/login");
    if (status === "authenticated") {
      load();
      const t = setInterval(load, 5000);
      return () => clearInterval(t);
    }
  }, [status]);

  if (status !== "authenticated") return null;

  return (
    <div className="max-w-xl mx-auto md:border-x border-line min-h-screen">
      <header className="sticky top-0 z-30 backdrop-blur bg-ink/70 border-b border-line px-4 py-3 flex items-center justify-between">
        <h1 className="font-display font-semibold text-lg">Mesajlar</h1>
        <Link href="/search" className="focus-ring text-blurple2 text-sm font-medium">
          Yeni sohbet
        </Link>
      </header>

      {conversations?.length === 0 && (
        <div className="text-center py-16 px-6">
          <p className="text-white font-medium mb-1">Henüz mesajın yok</p>
          <p className="text-mist text-sm">Keşfet'ten birini bul ve mesaj at.</p>
        </div>
      )}

      <ul>
        {conversations?.map((c) => (
          <li key={c.user.id}>
            <Link
              href={`/messages/${c.user.id}`}
              className="flex items-center gap-3 p-4 border-b border-line hover:bg-panel/50"
            >
              <img src={c.user.avatar} alt="" className="h-12 w-12 rounded-full object-cover" />
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between">
                  <p className="text-white font-medium truncate">{c.user.username}</p>
                  <span className="text-xs text-mist shrink-0">{timeAgo(c.lastMessage.createdAt)}</span>
                </div>
                <p className={`text-sm truncate ${c.unread ? "text-white" : "text-mist"}`}>
                  {c.lastMessage.content}
                </p>
              </div>
              {c.unread > 0 && (
                <span className="shrink-0 h-5 min-w-5 px-1.5 rounded-full bg-blurple text-white text-xs flex items-center justify-center">
                  {c.unread}
                </span>
              )}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
