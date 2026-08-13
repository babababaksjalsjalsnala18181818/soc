import DiscordProvider from "next-auth/providers/discord";
import { getOrCreateUser, getUserByDiscordId } from "./db";

export const authOptions = {
  providers: [
    DiscordProvider({
      clientId: process.env.DISCORD_CLIENT_ID,
      clientSecret: process.env.DISCORD_CLIENT_SECRET,
      authorization: { params: { scope: "identify email" } },
    }),
  ],
  secret: process.env.NEXTAUTH_SECRET,
  session: { strategy: "jwt" },
  callbacks: {
    async signIn({ user, account, profile }) {
      if (account?.provider === "discord" && profile) {
        const avatar = profile.avatar
          ? `https://cdn.discordapp.com/avatars/${profile.id}/${profile.avatar}.png`
          : `https://cdn.discordapp.com/embed/avatars/${Number(profile.discriminator || 0) % 5}.png`;

        getOrCreateUser({
          discordId: profile.id,
          username: profile.username,
          name: profile.global_name || profile.username,
          avatar,
        });
      }
      return true;
    },
    async jwt({ token, account, profile }) {
      if (account && profile) {
        token.discordId = profile.id;
      }
      if (token.discordId && !token.appUserId) {
        const localUser = getUserByDiscordId(token.discordId);
        if (localUser) token.appUserId = localUser.id;
      }
      return token;
    },
    async session({ session, token }) {
      session.user.discordId = token.discordId;
      session.user.id = token.appUserId;
      if (token.appUserId) {
        const localUser = getUserByDiscordId(token.discordId);
        if (localUser) {
          session.user.username = localUser.username;
          session.user.avatar = localUser.avatar;
        }
      }
      return session;
    },
  },
  pages: {
    signIn: "/login",
  },
};
