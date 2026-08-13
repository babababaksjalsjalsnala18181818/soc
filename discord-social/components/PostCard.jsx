"use client";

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

export default function PostCard({ post }) {
  return (
    <article className="border-b border-line p-4">
      <div className="flex gap-3">
        <Link href={`/profile/${post.author?.username}`}>
          <img src={post.author?.avatar} alt="" className="h-10 w-10 rounded-full object-cover shrink-0" />
        </Link>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <Link
              href={`/profile/${post.author?.username}`}
              className="font-medium text-white hover:underline truncate"
            >
              {post.author?.username}
            </Link>
            <span className="text-mist text-sm">· {timeAgo(post.createdAt)}</span>
          </div>
          {post.content && (
            <p className="text-[15px] text-white/90 mt-1 whitespace-pre-wrap break-words">
              {post.content}
            </p>
          )}
          {post.image && (
            <img
              src={post.image}
              alt=""
              className="mt-3 rounded-xl max-h-[420px] w-full object-cover border border-line"
            />
          )}
        </div>
      </div>
    </article>
  );
}
