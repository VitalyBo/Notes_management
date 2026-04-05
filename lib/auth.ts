import { NextAuthOptions, getServerSession } from "next-auth";
import GoogleProvider from "next-auth/providers/google";
import { MongoDBAdapter } from "@next-auth/mongodb-adapter";
import clientPromise from "./mongodb";

export const authOptions: NextAuthOptions = {
  // This will automatically saves users to MongoDB when they sign in for the first time
  adapter: MongoDBAdapter(clientPromise),

  providers: [
    // We only allow signing in with Google
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
    }),
  ],

  session: {
    // JWT means the session will be stored in a memory, not in the database
    // This is faster because we don't need to look up the database on every request
    strategy: "jwt",
  },

  callbacks: {
    // This runs every time we check who is logged in
    // We add the user's database ID to the session so we can filter their notes
    async session({ session, token }) {
      if (session.user) {
        (session.user as any).id = token.sub; // token.sub is the unique user ID from Google
      }
      return session;
    },
  },
};

// A simple helper to get the current logged-in user in server components
export const auth = () => getServerSession(authOptions);