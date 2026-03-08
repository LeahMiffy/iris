"use client";
import { useUser } from "@clerk/nextjs";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";

export function useCurrentUser() {
  const { user, isLoaded } = useUser();
  const convexUser = useQuery(
    api.users.getUser,
    user ? { clerkId: user.id } : "skip"
  );

  return {
    clerkUser: user,
    convexUser,
    isLoaded: isLoaded && convexUser !== undefined,
    isSignedIn: !!user,
    role: convexUser?.role,
    isBusiness: convexUser?.role === "business",
    isBuilder: convexUser?.role === "builder",
    isCertified: convexUser?.certified ?? false,
    isEnterprise: convexUser?.enterprise ?? false,
  };
}
