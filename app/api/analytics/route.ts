import { auth } from "@clerk/nextjs/server";
import { fetchQuery } from "convex/nextjs";
import { api } from "@/convex/_generated/api";

export async function GET(req: Request) {
  const { userId } = await auth();
  if (!userId) return new Response("Unauthorized", { status: 401 });

  const convexUser = await fetchQuery(api.users.getUser, { clerkId: userId });
  if (!convexUser) return new Response("User not found", { status: 404 });

  const result = await fetchQuery(api.analytics.getAnalytics, {
    userId: convexUser._id,
    role: convexUser.role,
  });
  return Response.json(result);
}
