import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/authOptions";
import { readDb, writeDb, newId } from "@/lib/db";
import { NextResponse } from "next/server";

// GET /api/posts            -> takip edilenler + kendi gönderileri (ana akış)
// GET /api/posts?userId=xxx -> tek bir kullanıcının gönderileri (profil sayfası)
export async function GET(req) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const userId = searchParams.get("userId");
  const db = readDb();

  let posts;
  if (userId) {
    posts = db.posts.filter((p) => p.userId === userId);
  } else {
    const followingIds = db.follows
      .filter((f) => f.followerId === session.user.id)
      .map((f) => f.followingId);
    const visibleIds = new Set([...followingIds, session.user.id]);
    posts = db.posts.filter((p) => visibleIds.has(p.userId));
  }

  posts = posts
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .map((p) => ({ ...p, author: db.users.find((u) => u.id === p.userId) }));

  return NextResponse.json({ posts });
}

export async function POST(req) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  const content = (body.content || "").trim();
  const image = body.image || null;

  if (!content && !image) {
    return NextResponse.json({ error: "empty_post" }, { status: 400 });
  }

  const post = {
    id: newId("post"),
    userId: session.user.id,
    content,
    image,
    createdAt: new Date().toISOString(),
  };

  await writeDb((db) => {
    db.posts.push(post);
    return db;
  });

  return NextResponse.json({ post });
}
