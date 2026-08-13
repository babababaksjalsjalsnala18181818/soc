"use client";

import { useEffect, useState } from "react";
import { useSession, signOut } from "next-auth/react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import PostCard from "@/components/PostCard";

export default function ProfilePage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const { username } = useParams();
  const [user, setUser] = useState(null);
  const [posts, setPosts] = useState([]);
  const [notFound, setNotFound] = useState(false);

  async function load() {
    const res = await fetch(`/api/users?username=${encodeURIComponent(username)}`);
    if (res.status === 404) {
      setNotFound(true);
      return;
    }
    const data = await res.json();
    setUser(data.user);
    if (data.user) {
      const p = await fetch(`/api/posts?userId=${data.user.id}`);
      const pd = await p.json();
      setPosts(pd.posts || []);
    }
  }

  useEffect(() => {
    if (status === "unauthenticated") router.replace("/login");
    if (status === "authenticated") load();
  }, [status, username]);

  async function toggleFollow() {
    setUser((u) => ({ ...u, isFollowed: !u.isFollowed }));
    await fetch("/api/follow", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ targetUserId: user.id }),
    });
  }

  if (status !== "authenticated") return null;
  if (notFound) return <p className="text-center text-mist py-16">Kullanıcı bulunamadı.</p>;
  if (!user) return <p className="text-center text-mist py-16">Yükleniyor…</p>;

  return (
    <div className="max-w-xl mx-auto md:border-x border-line min-h-screen">
      <header className="sticky top-0 z-30 backdrop-blur bg-ink/70 border-b border-line px-4 py-3 flex items-center justify-between">
        <h1 className="font-display font-semibold text-lg">{user.username}</h1>
        {user.isMe && (
          <button
            onClick={() => signOut({ callbackUrl: "/login" })}
            className="focus-ring text-sm text-mist hover:text-ember"
          >
            Çıkış yap
          </button>
        )}
      </header>

      <div className="p-5 flex items-center gap-5">
        <img src={user.avatar} alt="" className="h-20 w-20 rounded-full object-cover ring-2 ring-line" />
        <div className="flex gap-6">
          <Stat label="gönderi" value={posts.length} />
          <Stat label="takipçi" value={user.followerCount} />
          <Stat label="takip" value={user.followingCount} />
        </div>
      </div>

      <div className="px-5 pb-4">
        {user.name && <p className="text-white font-medium">{user.name}</p>}
        <p className="text-mist text-sm">@{user.username}</p>
      </div>

      {!user.isMe && (
        <div className="px-5 pb-5 flex gap-2">
          <button
            onClick={toggleFollow}
            className={`focus-ring flex-1 rounded-full text-sm font-medium py-2 transition-colors ${
              user.isFollowed
                ? "bg-panel2 text-white border border-line hover:border-ember/60 hover:text-ember"
                : "bg-blurple text-white hover:bg-blurple2"
            }`}
          >
            {user.isFollowed ? "Takiptesin" : "Takip et"}
          </button>
          <Link
            href={`/messages/${user.id}`}
            className="focus-ring flex-1 text-center rounded-full bg-panel2 border border-line text-white text-sm font-medium py-2 hover:border-blurple2"
          >
            Mesaj gönder
          </Link>
        </div>
      )}

      <div className="border-t border-line">
        {posts.length === 0 && (
          <p className="text-center text-mist text-sm py-10">Henüz gönderi yok.</p>
        )}
        {posts.map((p) => (
          <PostCard key={p.id} post={{ ...p, author: user }} />
        ))}
      </div>
    </div>
  );
}

function Stat({ label, value }) {
  return (
    <div className="text-center">
      <p className="text-white font-semibold">{value}</p>
      <p className="text-mist text-xs">{label}</p>
    </div>
  );
}
