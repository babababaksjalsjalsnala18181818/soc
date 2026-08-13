import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/authOptions";
import { readDb } from "@/lib/db";
import { NextResponse } from "next/server";

// GET /api/users?q=arama&username=tam-kullanici-adi
export async function GET(req) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const q = (searchParams.get("q") || "").toLowerCase().trim();
  const username = searchParams.get("username");
  const db = readDb();

  if (username) {
    const user = db.users.find((u) => u.username === username);
    if (!user) return NextResponse.json({ user: null }, { status: 404 });
    const followerCount = db.follows.filter((f) => f.followingId === user.id).length;
    const followingCount = db.follows.filter((f) => f.followerId === user.id).length;
    const isFollowed = db.follows.some(
      (f) => f.followerId === session.user.id && f.followingId === user.id
    );
    return NextResponse.json({
      user: { ...user, followerCount, followingCount, isFollowed, isMe: user.id === session.user.id },
    });
  }

  let users = db.users.filter((u) => u.id !== session.user.id);
  if (q) {
    users = users.filter(
      (u) => u.username.toLowerCase().includes(q) || (u.name || "").toLowerCase().includes(q)
    );
  }

  const followingIds = new Set(
    db.follows.filter((f) => f.followerId === session.user.id).map((f) => f.followingId)
  );
  users = users.map((u) => ({ ...u, isFollowed: followingIds.has(u.id) }));

  return NextResponse.json({ users: users.slice(0, 30) });
}
