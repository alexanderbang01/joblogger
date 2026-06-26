import { withAuth } from "next-auth/middleware";
import { NextResponse } from "next/server";

export const proxy = withAuth(function () {
  return NextResponse.next();
});

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/applications/:path*",
    "/activity/:path*",
    "/analytics/:path*",
    "/calendar/:path*",
    "/settings/:path*",
    "/reminders/:path*",
  ],
};
