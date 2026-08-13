"use client";

import { useEffect, useRef, useState } from "react";
import { useSession } from "next-auth/react";

export default function StoryBar() {
  const { data: session } = useSession();
  const [groups, setGroups] = useState([]);
  const [viewing, setViewing] = useState(null); // {author, items, index}
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef(null);

  async function load() {
    const res = await fetch("/api/stories");
    const data = await res.json();
    setGroups(data.groups || []);
  }

  useEffect(() => {
    load();
  }, []);

  async function handleFile(e) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const up = await fetch("/api/upload", { method: "POST", body: fd });
      const { url } = await up.json();
      if (url) {
        await fetch("/api/stories", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ image: url, content: "" }),
        });
        load();
      }
    } finally {
      setUploading(false);
    }
  }

  const myGroup = groups.find((g) => g.author?.id === session?.user?.id);
  const otherGroups = groups.filter((g) => g.author?.id !== session?.user?.id);

  return (
    <div className="flex gap-4 overflow-x-auto px-4 py-4 border-b border-line">
      <div className="flex flex-col items-center gap-1 shrink-0">
        <button
          onClick={() => fileRef.current?.click()}
          disabled={uploading}
          className="focus-ring relative h-16 w-16 rounded-full overflow-hidden ring-2 ring-line disabled:opacity-60"
          title="Story ekle"
        >
          <img src={session?.user?.avatar} alt="" className="h-full w-full object-cover" />
          <span className="absolute bottom-0 right-0 h-5 w-5 rounded-full bg-blurple text-white text-xs flex items-center justify-center border-2 border-ink">
            +
          </span>
        </button>
        <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handleFile} />
        <span className="text-xs text-mist">Ekle</span>
      </div>

      {myGroup && (
        <StoryRing group={myGroup} label="Sen" onClick={() => setViewing({ ...myGroup, index: 0 })} />
      )}

      {otherGroups.map((g) => (
        <StoryRing
          key={g.author.id}
          group={g}
          label={g.author.username}
          onClick={() => setViewing({ ...g, index: 0 })}
        />
      ))}

      {viewing && <StoryViewer group={viewing} onClose={() => setViewing(null)} />}
    </div>
  );
}

function StoryRing({ group, label, onClick }) {
  return (
    <button onClick={onClick} className="focus-ring flex flex-col items-center gap-1 shrink-0">
      <div className="h-16 w-16 rounded-full p-[2px] bg-gradient-to-br from-blurple to-signal">
        <img
          src={group.author?.avatar}
          alt=""
          className="h-full w-full rounded-full object-cover border-2 border-ink"
        />
      </div>
      <span className="text-xs text-mist max-w-[64px] truncate">{label}</span>
    </button>
  );
}

function StoryViewer({ group, onClose }) {
  const [index, setIndex] = useState(group.index || 0);
  const item = group.items[index];

  useEffect(() => {
    const t = setTimeout(() => {
      if (index < group.items.length - 1) setIndex(index + 1);
      else onClose();
    }, 5000);
    return () => clearTimeout(t);
  }, [index]);

  if (!item) return null;

  return (
    <div className="fixed inset-0 bg-black/90 z-50 flex items-center justify-center" onClick={onClose}>
      <div className="w-full max-w-sm h-[80vh] relative" onClick={(e) => e.stopPropagation()}>
        <div className="absolute top-2 left-2 right-2 flex gap-1 z-10">
          {group.items.map((_, i) => (
            <div key={i} className="h-1 flex-1 rounded-full bg-white/30 overflow-hidden">
              <div className={`h-full bg-white ${i <= index ? "w-full" : "w-0"}`} />
            </div>
          ))}
        </div>
        <div className="absolute top-6 left-3 flex items-center gap-2 z-10">
          <img src={group.author?.avatar} alt="" className="h-8 w-8 rounded-full object-cover" />
          <span className="text-white text-sm font-medium">{group.author?.username}</span>
        </div>
        <button
          onClick={onClose}
          className="focus-ring absolute top-6 right-3 z-10 text-white/80 hover:text-white text-xl"
        >
          ✕
        </button>
        <div className="h-full w-full rounded-2xl overflow-hidden bg-panel flex items-center justify-center">
          {item.image ? (
            <img src={item.image} alt="" className="h-full w-full object-contain" />
          ) : (
            <p className="text-white text-xl p-8 text-center">{item.content}</p>
          )}
        </div>
        <div className="absolute inset-y-0 left-0 w-1/3" onClick={() => index > 0 && setIndex(index - 1)} />
        <div
          className="absolute inset-y-0 right-0 w-1/3"
          onClick={() => (index < group.items.length - 1 ? setIndex(index + 1) : onClose())}
        />
      </div>
    </div>
  );
}
