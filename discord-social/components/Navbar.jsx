"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSession, signOut } from "next-auth/react";

const items = [
  { href: "/", label: "Akış", icon: HomeIcon },
  { href: "/stories", label: "Story", icon: RingIcon },
  { href: "/search", label: "Keşfet", icon: SearchIcon },
  { href: "/messages", label: "Mesajlar", icon: ChatIcon },
];

export default function Navbar() {
  const pathname = usePathname();
  const { data: session } = useSession();

  return (
    <>
      {/* Masaüstü: sol dikey ray */}
      <nav className="hidden md:flex fixed left-0 top-0 h-screen w-20 flex-col items-center justify-between border-r border-line bg-panel/60 backdrop-blur py-6 z-40">
        <div className="flex flex-col items-center gap-8">
          <Link href="/" className="font-display font-bold text-xl text-blurple2 focus-ring rounded">
            y.
          </Link>
          <div className="flex flex-col gap-5">
            {items.map((it) => (
              <NavIcon key={it.href} item={it} active={pathname === it.href} />
            ))}
          </div>
        </div>

        {session?.user && (
          <Link
            href={`/profile/${session.user.username}`}
            className="flex flex-col items-center gap-1 focus-ring rounded-full"
            title="Profilim"
          >
            <img
              src={session.user.avatar}
              alt=""
              className="h-9 w-9 rounded-full ring-2 ring-line object-cover"
            />
          </Link>
        )}
      </nav>

      {/* Mobil: alt bar */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 border-t border-line bg-panel/90 backdrop-blur flex items-center justify-around py-2 z-40">
        {items.map((it) => (
          <NavIcon key={it.href} item={it} active={pathname === it.href} compact />
        ))}
        {session?.user && (
          <Link href={`/profile/${session.user.username}`} className="p-2 focus-ring rounded-full">
            <img src={session.user.avatar} alt="" className="h-6 w-6 rounded-full object-cover" />
          </Link>
        )}
      </nav>
    </>
  );
}

function NavIcon({ item, active, compact }) {
  const Icon = item.icon;
  return (
    <Link
      href={item.href}
      className={`focus-ring rounded-xl p-2 transition-colors ${
        active ? "text-blurple2" : "text-mist hover:text-white"
      }`}
      title={item.label}
    >
      <Icon className={compact ? "h-6 w-6" : "h-6 w-6"} active={active} />
    </Link>
  );
}

function HomeIcon({ className }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className}>
      <path d="M4 11.5 12 4l8 7.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M6 10v9a1 1 0 0 0 1 1h10a1 1 0 0 0 1-1v-9" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
function RingIcon({ className, active }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className}>
      <circle cx="12" cy="12" r="8" stroke="currentColor" strokeWidth={active ? 2.4 : 1.8} />
      <circle cx="12" cy="12" r="2.5" fill="currentColor" />
    </svg>
  );
}
function SearchIcon({ className }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className}>
      <circle cx="11" cy="11" r="6.5" stroke="currentColor" strokeWidth="1.8" />
      <path d="m20 20-3.8-3.8" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}
function ChatIcon({ className }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className}>
      <path
        d="M4 12c0-4.4 3.8-8 8.5-8s8.5 3.6 8.5 8-3.8 8-8.5 8c-1 0-2-.15-2.9-.44L5 21l1.3-3.9C4.85 15.9 4 14 4 12Z"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
    </svg>
  );
}
