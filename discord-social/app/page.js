"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import StoryBar from "@/components/StoryBar";
import ComposePost from "@/components/ComposePost";
import PostCard from "@/components/PostCard";

export default function FeedPage() {
  const { status } = useSession();
  const router = useRouter();
  const [posts, setPosts] = useState(null);

  async function load() {
    const res = await fetch("/api/posts");
    if (res.ok) {
      const data = await res.json();
      setPosts(data.posts);
    }
  }

  useEffect(() => {
    if (status === "unauthenticated") router.replace("/login");
    if (status === "authenticated") load();
  }, [status]);

  if (status !== "authenticated") return null;

  return (
    <div className="max-w-xl mx-auto md:border-x border-line min-h-screen">
      <header className="sticky top-0 z-30 backdrop-blur bg-ink/70 border-b border-line px-4 py-3">
        <h1 className="font-display font-semibold text-lg">Akış</h1>
      </header>

      <StoryBar />
      <ComposePost onPosted={load} />

      {posts === null && <p className="text-mist text-center py-10">Yükleniyor…</p>}
      {posts?.length === 0 && (
        <div className="text-center py-16 px-6">
          <p className="text-white font-medium mb-1">Akışın henüz boş</p>
          <p className="text-mist text-sm">
            Keşfet sekmesinden insanları takip et, gönderileri burada gör.
          </p>
        </div>
      )}
      {posts?.map((p) => (
        <PostCard key={p.id} post={p} />
      ))}
    </div>
  );
}
