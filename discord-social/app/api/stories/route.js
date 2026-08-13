import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/authOptions";
import { readDb, writeDb, newId, purgeExpiredStories } from "@/lib/db";
import { NextResponse } from "next/server";

const STORY_TTL_MS = 24 * 60 * 60 * 1000; // 24 saat

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  let db = readDb();
  db = purgeExpiredStories(db);
  await writeDb((d) => purgeExpiredStories(d));

  const followingIds = db.follows
    .filter((f) => f.followerId === session.user.id)
    .map((f) => f.followingId);
  const visibleIds = new Set([...followingIds, session.user.id]);

  const stories = db.stories
    .filter((s) => visibleIds.has(s.userId))
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .map((s) => ({ ...s, author: db.users.find((u) => u.id === s.userId) }));

  // yazara göre grupla (Instagram'daki gibi kişi başı bir story halkası)
  const grouped = {};
  for (const s of stories) {
    if (!grouped[s.userId]) grouped[s.userId] = { author: s.author, items: [] };
    grouped[s.userId].items.push(s);
  }

  return NextResponse.json({ groups: Object.values(grouped) });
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
    return NextResponse.json({ error: "empty_story" }, { status: 400 });
  }

  const now = new Date();
  const story = {
    id: newId("story"),
    userId: session.user.id,
    content,
    image,
    createdAt: now.toISOString(),
    expiresAt: new Date(now.getTime() + STORY_TTL_MS).toISOString(),
  };

  await writeDb((db) => {
    db.stories.push(story);
    return db;
  });

  return NextResponse.json({ story });
}
