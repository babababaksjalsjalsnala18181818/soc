"use client";

import { signIn, useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

export default function LoginPage() {
  const { data: session, status } = useSession();
  const router = useRouter();

  useEffect(() => {
    if (status === "authenticated") router.replace("/");
  }, [status, router]);

  return (
    <div className="min-h-screen flex items-center justify-center px-6">
      <div className="w-full max-w-sm text-center">
        <div className="mx-auto mb-8 h-16 w-16 rounded-2xl bg-gradient-to-br from-blurple to-blurple2 flex items-center justify-center font-display text-3xl font-bold text-white shadow-[0_0_60px_-10px_rgba(88,101,242,0.6)]">
          y.
        </div>
        <h1 className="font-display text-3xl font-semibold text-white mb-2">yankı</h1>
        <p className="text-mist mb-10">
          Discord kimliğinle gir, arkadaşlarını takip et; paylaş, story at, sohbet et.
        </p>
        <button
          onClick={() => signIn("discord", { callbackUrl: "/" })}
          className="focus-ring w-full flex items-center justify-center gap-3 rounded-xl bg-blurple hover:bg-blurple2 transition-colors text-white font-medium py-3.5"
        >
          <DiscordMark className="h-5 w-5" />
          Discord ile giriş yap
        </button>
        <p className="text-xs text-mist mt-6">
          Giriş yaparak Discord kullanıcı adın ve avatarın profilinde görünür hale gelir.
        </p>
      </div>
    </div>
  );
}

function DiscordMark({ className }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor">
      <path d="M20.3 4.9A18 18 0 0 0 15.9 3.5c-.2.4-.5 1-.7 1.4a16.8 16.8 0 0 0-6.4 0 12 12 0 0 0-.7-1.4A18 18 0 0 0 3.7 4.9C1.4 8.4 0.8 11.8 1.1 15.2a18.1 18.1 0 0 0 5.5 2.8c.4-.6.8-1.3 1.1-2a11.6 11.6 0 0 1-1.8-.9c.15-.1.3-.25.45-.35a12.9 12.9 0 0 0 11.1 0l.45.35a11.6 11.6 0 0 1-1.8.9c.3.7.7 1.4 1.1 2a18 18 0 0 0 5.5-2.8c.4-4-.6-7.4-2.4-10.3ZM8.7 13.5c-.8 0-1.5-.8-1.5-1.7 0-1 .7-1.7 1.5-1.7s1.5.8 1.5 1.7-.7 1.7-1.5 1.7Zm6.6 0c-.8 0-1.5-.8-1.5-1.7 0-1 .7-1.7 1.5-1.7s1.5.8 1.5 1.7-.7 1.7-1.5 1.7Z" />
    </svg>
  );
}
