import NextAuth, { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import { connectDB } from "@/lib/mongodb";
import Sponsor, { ISponsor } from "@/models/Sponsor";
import mongoose from "mongoose";

export const authOptions: NextAuthOptions = {
  providers: [
    CredentialsProvider({
      name: "Sponsor Login",
      credentials: {
        email: { label: "Email", type: "text" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        await connectDB();

        //  Explicitly type the returned document as ISponsor
        const sponsor = (await Sponsor.findOne({ email: credentials?.email })) as
          | (ISponsor & { _id: mongoose.Types.ObjectId })
          | null;

        if (!sponsor) throw new Error("No account found with this email");

        if (sponsor.password !== credentials?.password) {
          throw new Error("Invalid password");
        }

        return {
          id: sponsor._id.toString(), //  TypeScript now knows _id is ObjectId
          email: sponsor.email,
        };
      },
    }),
  ],
  session: {
    strategy: "jwt",
  },
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = (user as any).id;
        token.email = (user as any).email;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        (session.user as any).id = token.id;
        (session.user as any).email = token.email;
      }
      return session;
    },
  },
  pages: {
    signIn: "/login",
  },
  secret: process.env.NEXTAUTH_SECRET,
};

const handler = NextAuth(authOptions);
export { handler as GET, handler as POST };
