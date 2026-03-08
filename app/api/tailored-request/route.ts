import { auth } from "@clerk/nextjs/server";
import { fetchMutation, fetchQuery } from "convex/nextjs";
import { api } from "@/convex/_generated/api";

export async function POST(req: Request) {
  const { userId } = await auth();
  if (!userId) return new Response("Unauthorized", { status: 401 });

  const convexUser = await fetchQuery(api.users.getUser, { clerkId: userId });
  if (!convexUser) return new Response("User not found", { status: 404 });

  const body = await req.json();
  const result = await fetchMutation(api.problems.submitTailoredRequest, {
    text: body.text,
    budget: body.budget,
    createdBy: convexUser._id,
  });
  return Response.json(result, { status: 201 });
}
