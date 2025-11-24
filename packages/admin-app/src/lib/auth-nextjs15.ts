// import { getServerSession } from "next-auth";
// import { authOptions } from "@/app/api/auth/[...nextauth]/route";

export async function getSession() {
  // NextAuth route not implemented yet
  return null;
}

export async function getCurrentUser() {
  // NextAuth not implemented yet
  return null;
}

export async function requireAuth() {
  const user = await getCurrentUser();
  if (!user) {
    throw new Error("Unauthorized");
  }
  return user;
}

export async function requireAdmin() {
  // NextAuth not implemented yet - always throw error
  throw new Error("Unauthorized - Admin access required");
} 