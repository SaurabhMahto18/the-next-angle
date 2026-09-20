import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

export async function updateSession(request: NextRequest) {
  let response = NextResponse.next({
    request,
  });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },

        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value, options }) => {
            request.cookies.set(name, value);
            response.cookies.set(name, value, options);
          });
        },
      },
    }
  );

  const pathname = request.nextUrl.pathname;

  const isLoginPage = pathname === "/admin/login";

  const isAdminPage =
    pathname === "/admin" ||
    pathname.startsWith("/admin/");

  const isAdminApi = pathname.startsWith("/api/admin/");

  /*
   * Login page must always remain accessible.
   *
   * Do not block /admin/login before the user gets a chance
   * to authenticate.
   */
  if (isLoginPage) {
    return response;
  }

  /*
   * Only admin pages and admin APIs require authentication.
   */
  if (!isAdminPage && !isAdminApi) {
    return response;
  }

  /*
   * Refresh / validate the Supabase session.
   */
  const { data, error } = await supabase.auth.getClaims();

  const claims = data?.claims;
  /*
   * No valid authenticated session.
   */
  if (error || !claims) {
    if (isAdminApi) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    const loginUrl = new URL("/admin/login", request.url);

    loginUrl.searchParams.set(
      "next",
      `${pathname}${request.nextUrl.search}`
    );

    return NextResponse.redirect(loginUrl);
  }

  /*
   * Admin email protection.
   */
  const adminEmail = process.env.ADMIN_EMAIL
    ?.trim()
    .toLowerCase();

  const userEmail = String(claims.email || "")
    .trim()
    .toLowerCase();

  /*
   * ADMIN_EMAIL must be configured.
   */
  if (!adminEmail) {
    if (isAdminApi) {
      return NextResponse.json(
        { error: "Admin email is not configured." },
        { status: 500 }
      );
    }

    return NextResponse.redirect(
      new URL(
        "/admin/login?error=admin_config",
        request.url
      )
    );
  }

  /*
   * Logged-in user is not the configured admin.
   */
  if (userEmail !== adminEmail) {
    if (isAdminApi) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    return NextResponse.redirect(
      new URL(
        "/admin/login?error=unauthorized",
        request.url
      )
    );
  }

  /*
   * Authenticated + authorized admin.
   */
  return response;
}