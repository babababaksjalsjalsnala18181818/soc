"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function SearchPage() {
  const { status } = useSession();
  const router = useRouter();
  const [q, setQ] = useState("");
  const [users, setUsers] = useState([]);

  async function load(query) {
    const res = await fetch(`/api/users?q=${encodeURIComponent(query)}`);
    const data = await res.json();
    setUsers(data.users || []);
  }

  useEffect(() => {
    if (status === "unauthenticated") router.replace("/login");
    if (status === "authenticated") load("");
  }, [status]);

  useEffect(() => {
    if (status !== "authenticated") return;
    const t = setTimeout(() => load(q), 250);
    return () => clearTimeout(t);
  }, [q, status]);

  async function toggleFollow(userId) {
    setUsers((prev) =>
      prev.map((u) => (u.id === userId ? { ...u, isFollowed: !u.isFollowed } : u))
    );
    await fetch("/api/follow", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ targetUserId: userId }),
    });
  }

  if (status !== "authenticated") return null;

  return (
    <div className="max-w-xl mx-auto md:border-x border-line min-h-screen">
      <header className="sticky top-0 z-30 backdrop-blur bg-ink/70 border-b border-line px-4 py-3">
        <h1 className="font-display font-semibold text-lg mb-3">Keşfet</h1>
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Discord kullanıcı adıyla ara…"
          className="focus-ring w-full rounded-xl bg-panel border border-line px-4 py-2.5 text-sm text-white placeholder:text-mist outline-none"
        />
      </header>

      {users.length === 0 && (
        <p className="text-mist text-center py-10 text-sm">Kimse bulunamadı.</p>
      )}

      <ul>
        {users.map((u) => (
          <li key={u.id} className="flex items-center gap-3 p-4 border-b border-line">
            <Link href={`/profile/${u.username}`} className="flex items-center gap-3 flex-1 min-w-0">
              <img src={u.avatar} alt="" className="h-11 w-11 rounded-full object-cover" />
              <div className="min-w-0">
                <p className="text-white font-medium truncate">{u.username}</p>
                {u.name && <p className="text-mist text-sm truncate">{u.name}</p>}
              </div>
            </Link>
            <button
              onClick={() => toggleFollow(u.id)}
              className={`focus-ring shrink-0 rounded-full text-sm font-medium px-4 py-1.5 transition-colors ${
                u.isFollowed
                  ? "bg-panel2 text-white border border-line hover:border-ember/60 hover:text-ember"
                  : "bg-blurple text-white hover:bg-blurple2"
              }`}
            >
              {u.isFollowed ? "Takiptesin" : "Takip et"}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
