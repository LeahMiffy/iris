import { authMiddleware } from "@clerk/nextjs";
import { NextResponse } from "next/server";

export default authMiddleware({
  publicRoutes: ["/", "/sign-in(.*)", "/sign-up(.*)"],
  afterAuth(auth, req) {
    const isSignedIn = !!auth.userId;
    const path = req.nextUrl.pathname;
    const isAuthRoute = path.startsWith("/sign-in") || path.startsWith("/sign-up");

    if (!isSignedIn && !isAuthRoute && path !== "/") {
      return NextResponse.redirect(new URL("/sign-in", req.url));
    }

    if (isSignedIn && path === "/") {
      return NextResponse.redirect(new URL("/onboarding", req.url));
    }

    return NextResponse.next();
  },
});

export const config = {
  matcher: [
    "/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)",
    "/(api|trpc)(.*)",
  ],
};