import NextAuth from "next-auth";
import { authOptions } from "@/lib/auth";

// Create the NextAuth handler using config from auth.ts
const handler = NextAuth(authOptions);

// Next.js App Router needs GET and POST exported separately
// GET  - when browser will check if user is logged in
// POST - when user will submit the login form
export { handler as GET, handler as POST };
