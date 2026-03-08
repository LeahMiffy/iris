import { auth } from "@clerk/nextjs/server";
import { fetchMutation, fetchQuery } from "convex/nextjs";
import { api } from "@/convex/_generated/api";

export async function POST(req: Request) {
  const { userId } = await auth();
  if (!userId) return new Response("Unauthorized", { status: 401 });

  const convexUser = await fetchQuery(api.users.getUser, { clerkId: userId });
  if (!convexUser) return new Response("User not found", { status: 404 });

  const body = await req.json();
  try {
    const result = await fetchMutation(api.solutions.submitSolution, {
      problemId: body.problemId,
      builderId: convexUser._id,
      content: body.content,
    });
    return Response.json(result, { status: 201 });
  } catch (err: any) {
    return new Response(err?.message ?? "Bad request", { status: 400 });
  }
}
