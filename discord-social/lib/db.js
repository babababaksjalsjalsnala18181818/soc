import fs from "fs";
import path from "path";

const DB_PATH = path.join(process.cwd(), "data", "db.json");

const EMPTY_DB = {
  users: [],       // { id, discordId, username, name, avatar, createdAt }
  posts: [],        // { id, userId, content, image, createdAt }
  stories: [],       // { id, userId, content, image, createdAt, expiresAt }
  follows: [],        // { followerId, followingId }
  messages: [],         // { id, from, to, content, createdAt, read }
};

// Basit senkron kilit: aynı process içindeki eşzamanlı yazmaları sıraya koyar.
// (Demo/MVP amaçlı - gerçek üretimde PostgreSQL/Mongo gibi bir DB kullanılmalı.)
let writeQueue = Promise.resolve();

function ensureDb() {
  if (!fs.existsSync(path.dirname(DB_PATH))) {
    fs.mkdirSync(path.dirname(DB_PATH), { recursive: true });
  }
  if (!fs.existsSync(DB_PATH)) {
    fs.writeFileSync(DB_PATH, JSON.stringify(EMPTY_DB, null, 2));
  }
}

export function readDb() {
  ensureDb();
  const raw = fs.readFileSync(DB_PATH, "utf-8");
  try {
    const parsed = JSON.parse(raw);
    return { ...EMPTY_DB, ...parsed };
  } catch {
    return { ...EMPTY_DB };
  }
}

export function writeDb(updaterFn) {
  // updaterFn(db) -> db döndürmeli (mutasyon yapıp aynı objeyi de döndürebilir)
  writeQueue = writeQueue.then(() => {
    const db = readDb();
    const next = updaterFn(db) || db;
    fs.writeFileSync(DB_PATH, JSON.stringify(next, null, 2));
    return next;
  });
  return writeQueue;
}

export function newId(prefix = "id") {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
}

export function getOrCreateUser({ discordId, username, name, avatar }) {
  const db = readDb();
  let user = db.users.find((u) => u.discordId === discordId);
  if (user) {
    // profil bilgisi güncel tutulsun
    user.username = username;
    user.name = name;
    user.avatar = avatar;
    fs.writeFileSync(DB_PATH, JSON.stringify(db, null, 2));
    return user;
  }
  user = {
    id: newId("user"),
    discordId,
    username,
    name,
    avatar,
    createdAt: new Date().toISOString(),
  };
  db.users.push(user);
  fs.writeFileSync(DB_PATH, JSON.stringify(db, null, 2));
  return user;
}

export function getUserByDiscordId(discordId) {
  const db = readDb();
  return db.users.find((u) => u.discordId === discordId) || null;
}

export function getUserById(id) {
  const db = readDb();
  return db.users.find((u) => u.id === id) || null;
}

export function isFollowing(followerId, followingId) {
  const db = readDb();
  return db.follows.some(
    (f) => f.followerId === followerId && f.followingId === followingId
  );
}

export function purgeExpiredStories(db) {
  const now = Date.now();
  db.stories = db.stories.filter((s) => new Date(s.expiresAt).getTime() > now);
  return db;
}
