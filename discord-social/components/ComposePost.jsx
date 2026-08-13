"use client";

import { useRef, useState } from "react";
import { useSession } from "next-auth/react";

export default function ComposePost({ onPosted }) {
  const { data: session } = useSession();
  const [content, setContent] = useState("");
  const [image, setImage] = useState(null);
  const [busy, setBusy] = useState(false);
  const fileRef = useRef(null);

  async function handleFile(e) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setBusy(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/upload", { method: "POST", body: fd });
      const data = await res.json();
      if (data.url) setImage(data.url);
    } finally {
      setBusy(false);
    }
  }

  async function submit() {
    if (!content.trim() && !image) return;
    setBusy(true);
    try {
      await fetch("/api/posts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content, image }),
      });
      setContent("");
      setImage(null);
      onPosted?.();
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="border-b border-line p-4">
      <div className="flex gap-3">
        <img src={session?.user?.avatar} alt="" className="h-10 w-10 rounded-full object-cover shrink-0" />
        <div className="flex-1">
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Neler oluyor?"
            rows={2}
            className="focus-ring w-full resize-none bg-transparent text-white placeholder:text-mist outline-none"
          />
          {image && (
            <div className="relative mt-2 inline-block">
              <img src={image} alt="" className="max-h-48 rounded-xl" />
              <button
                onClick={() => setImage(null)}
                className="focus-ring absolute -top-2 -right-2 h-6 w-6 rounded-full bg-panel border border-line text-mist hover:text-white"
              >
                ✕
              </button>
            </div>
          )}
          <div className="flex items-center justify-between mt-3">
            <button
              onClick={() => fileRef.current?.click()}
              className="focus-ring text-mist hover:text-blurple2 p-2 rounded-lg"
              title="Görsel ekle"
            >
              🖼️
            </button>
            <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handleFile} />
            <button
              onClick={submit}
              disabled={busy || (!content.trim() && !image)}
              className="focus-ring rounded-full bg-blurple hover:bg-blurple2 disabled:opacity-40 disabled:hover:bg-blurple text-white text-sm font-medium px-5 py-2 transition-colors"
            >
              Paylaş
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
