import { auth } from "@clerk/nextjs/server";
import { fetchQuery } from "convex/nextjs";
import { api } from "@/convex/_generated/api";

export async function GET(req: Request) {
  const { userId } = await auth();
  if (!userId) return new Response("Unauthorized", { status: 401 });

  const { searchParams } = new URL(req.url);
  const filter = searchParams.get("filter") as "new" | "trending" | "highValue" | null;
  const result = await fetchQuery(api.problems.getProblems, {
    filter: filter ?? undefined,
  });
  return Response.json(result);
}
