"use client";

import { useEffect } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import StoryBar from "@/components/StoryBar";

export default function StoriesPage() {
  const { status } = useSession();
  const router = useRouter();

  useEffect(() => {
    if (status === "unauthenticated") router.replace("/login");
  }, [status]);

  if (status !== "authenticated") return null;

  return (
    <div className="max-w-xl mx-auto md:border-x border-line min-h-screen">
      <header className="sticky top-0 z-30 backdrop-blur bg-ink/70 border-b border-line px-4 py-3">
        <h1 className="font-display font-semibold text-lg">Story</h1>
      </header>
      <StoryBar />
      <p className="text-mist text-sm text-center py-10 px-6">
        Story'ler 24 saat sonra kendiliğinden kaybolur. Görmek için yukarıdaki halkalardan birine dokun.
      </p>
    </div>
  );
}
