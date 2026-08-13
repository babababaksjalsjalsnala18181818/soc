import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/authOptions";
import { readDb, writeDb, newId } from "@/lib/db";
import { NextResponse } from "next/server";

// GET /api/messages              -> konuşma listesi (son mesaja göre sıralı)
// GET /api/messages?with=userId  -> iki kullanıcı arasındaki tüm mesajlar
export async function GET(req) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }
  const me = session.user.id;
  const { searchParams } = new URL(req.url);
  const withUser = searchParams.get("with");
  const db = readDb();

  if (withUser) {
    const thread = db.messages
      .filter(
        (m) => (m.from === me && m.to === withUser) || (m.from === withUser && m.to === me)
      )
      .sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));

    // okundu işaretle
    let changed = false;
    for (const m of thread) {
      if (m.to === me && !m.read) changed = true;
    }
    if (changed) {
      await writeDb((d) => {
        d.messages.forEach((m) => {
          if (m.from === withUser && m.to === me) m.read = true;
        });
        return d;
      });
    }

    return NextResponse.json({ messages: thread });
  }

  // konuşma özetleri
  const partnerIds = new Set();
  db.messages.forEach((m) => {
    if (m.from === me) partnerIds.add(m.to);
    if (m.to === me) partnerIds.add(m.from);
  });

  const conversations = [...partnerIds].map((pid) => {
    const thread = db.messages
      .filter((m) => (m.from === me && m.to === pid) || (m.from === pid && m.to === me))
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    const last = thread[0];
    const unread = thread.filter((m) => m.to === me && !m.read).length;
    return {
      user: db.users.find((u) => u.id === pid),
      lastMessage: last,
      unread,
    };
  });

  conversations.sort(
    (a, b) => new Date(b.lastMessage.createdAt) - new Date(a.lastMessage.createdAt)
  );

  return NextResponse.json({ conversations });
}

export async function POST(req) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  const { to, content } = await req.json();
  const trimmed = (content || "").trim();
  if (!to || !trimmed) {
    return NextResponse.json({ error: "invalid_message" }, { status: 400 });
  }

  const message = {
    id: newId("msg"),
    from: session.user.id,
    to,
    content: trimmed,
    createdAt: new Date().toISOString(),
    read: false,
  };

  await writeDb((db) => {
    db.messages.push(message);
    return db;
  });

  return NextResponse.json({ message });
}
