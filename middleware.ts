import { authMiddleware } from "@clerk/nextjs";
import { NextResponse } from "next/server";

// Read at module load so Next.js can inline from next.config.js env (Edge doesn't see .env.local)
const clerkSecretKey = process.env.CLERK_SECRET_KEY;
const clerkPublishableKey = process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY;

export default authMiddleware({
  secretKey: clerkSecretKey,
  publishableKey: clerkPublishableKey,
  // Only auth pages are public; everything else requires auth
  publicRoutes: ["/sign-in(.*)", "/sign-up(.*)"],
  afterAuth(auth, req) {
    const isSignedIn = !!auth.userId;
    const path = req.nextUrl.pathname;
    const isAuthRoute =
      path.startsWith("/sign-in") || path.startsWith("/sign-up");

    if (!isSignedIn && !isAuthRoute) {
      return NextResponse.redirect(new URL("/sign-in", req.url));
    }

    // Authenticated users can access any route; role checks are handled in pages
    return NextResponse.next();
  },
});

export const config = {
  matcher: [
    "/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)",
    "/(api|trpc)(.*)",
  ],
};
