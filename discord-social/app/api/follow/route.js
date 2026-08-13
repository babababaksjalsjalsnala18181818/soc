import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/authOptions";
import { writeDb, isFollowing } from "@/lib/db";
import { NextResponse } from "next/server";

export async function POST(req) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  const { targetUserId } = await req.json();
  if (!targetUserId || targetUserId === session.user.id) {
    return NextResponse.json({ error: "invalid_target" }, { status: 400 });
  }

  const currentlyFollowing = isFollowing(session.user.id, targetUserId);

  await writeDb((db) => {
    if (currentlyFollowing) {
      db.follows = db.follows.filter(
        (f) => !(f.followerId === session.user.id && f.followingId === targetUserId)
      );
    } else {
      db.follows.push({ followerId: session.user.id, followingId: targetUserId });
    }
    return db;
  });

  return NextResponse.json({ following: !currentlyFollowing });
}
