import { NextRequest } from "next/server";
import { sealData } from "iron-session";
import {
  createDesktopTransferToken,
  verifyAndConsumeOAuthState,
} from "@/lib/desktop-auth";
import {
  LOCALE_COOKIE,
  isLocale,
  pickLocaleFromAcceptLanguage,
  type Locale,
} from "@/lib/i18n/locales";
import { translate } from "@/lib/i18n/translate";
import { workos } from "@/app/api/workos";

const DESKTOP_AUTH_STATE_REGEX = /^[a-f0-9]{64}$/;

function resolveRequestLocale(request: NextRequest): Locale {
  const cookieLocale = request.cookies.get(LOCALE_COOKIE)?.value;
  if (isLocale(cookieLocale)) return cookieLocale;
  return pickLocaleFromAcceptLanguage(request.headers.get("accept-language"));
}

type DesktopAuthSession = {
  accessToken: string;
  refreshToken: string;
  user: unknown;
  impersonator?: unknown;
  authenticationMethod?: unknown;
  sealedSession?: string;
};

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export async function GET(request: NextRequest) {
  const url = new URL(request.url);
  const code = url.searchParams.get("code");
  const error = url.searchParams.get("error");
  const state = url.searchParams.get("state");

  const locale = resolveRequestLocale(request);

  const noStoreHeaders = {
    "Content-Type": "text/html; charset=utf-8",
    "Cache-Control": "no-store",
  };

  if (error || !code) {
    return new Response(
      renderErrorPage(translate(locale, "desktopCallback.authFailed"), locale),
      {
        status: 400,
        headers: noStoreHeaders,
      },
    );
  }

  if (!state) {
    console.warn("[Desktop Auth] Missing OAuth state parameter");
    return new Response(
      renderErrorPage(
        translate(locale, "desktopCallback.invalidRequest"),
        locale,
      ),
      {
        status: 400,
        headers: noStoreHeaders,
      },
    );
  }

  const { valid: isValidState, metadata: stateMetadata } =
    await verifyAndConsumeOAuthState(state);
  if (!isValidState) {
    console.warn("[Desktop Auth] Invalid or expired OAuth state");
    return new Response(
      renderErrorPage(
        translate(locale, "desktopCallback.sessionExpired"),
        locale,
      ),
      {
        status: 400,
        headers: noStoreHeaders,
      },
    );
  }

  if (
    !stateMetadata?.desktopAuthState ||
    !DESKTOP_AUTH_STATE_REGEX.test(stateMetadata.desktopAuthState)
  ) {
    console.warn("[Desktop Auth] Missing desktop auth state metadata");
    return new Response(
      renderErrorPage(
        translate(locale, "desktopCallback.invalidRequest"),
        locale,
      ),
      {
        status: 400,
        headers: noStoreHeaders,
      },
    );
  }

  const clientId = process.env.WORKOS_CLIENT_ID;
  const cookiePassword = process.env.WORKOS_COOKIE_PASSWORD;

  if (!clientId || !cookiePassword) {
    console.error("[Desktop Auth] Missing required environment variables");
    return new Response(
      renderErrorPage(
        translate(locale, "desktopCallback.serverConfigError"),
        locale,
      ),
      {
        status: 500,
        headers: noStoreHeaders,
      },
    );
  }

  try {
    const { user, accessToken, refreshToken, impersonator } =
      await workos.userManagement.authenticateWithCode({
        code,
        clientId,
      });

    let session: DesktopAuthSession = {
      accessToken,
      refreshToken,
      user,
      impersonator,
    };

    let organizationId: string | undefined;
    try {
      const memberships =
        await workos.userManagement.listOrganizationMemberships({
          userId: user.id,
          statuses: ["active"],
        });
      organizationId = memberships.data?.[0]?.organizationId;
    } catch (err) {
      console.error(
        "[Desktop Auth] Failed to fetch organization memberships:",
        err,
      );
    }

    if (organizationId) {
      session = await workos.userManagement.authenticateWithRefreshToken({
        clientId,
        refreshToken,
        organizationId,
        session: {
          sealSession: true,
          cookiePassword,
        },
      });
    }

    const sealedSession =
      session.sealedSession ??
      (await sealData(
        {
          accessToken: session.accessToken,
          refreshToken: session.refreshToken,
          user: session.user,
          impersonator: session.impersonator,
          authenticationMethod: session.authenticationMethod,
        },
        {
          password: cookiePassword,
          ttl: 0,
        },
      ));

    const transferToken = await createDesktopTransferToken(sealedSession, {
      returnPath: stateMetadata?.returnPath,
      desktopAuthState: stateMetadata.desktopAuthState,
    });

    if (!transferToken) {
      return new Response(
        renderErrorPage(
          translate(locale, "desktopCallback.transferFailed"),
          locale,
        ),
        {
          status: 500,
          headers: noStoreHeaders,
        },
      );
    }

    const origin = url.origin;

    // In dev mode, redirect to local HTTP server instead of deep link
    if (stateMetadata?.devCallbackPort) {
      const devCallbackUrl = `http://localhost:${stateMetadata.devCallbackPort}/auth-callback?token=${encodeURIComponent(transferToken)}&origin=${encodeURIComponent(origin)}&desktop_state=${encodeURIComponent(stateMetadata.desktopAuthState)}`;
      return new Response(renderSuccessPage(devCallbackUrl, locale), {
        status: 200,
        headers: noStoreHeaders,
      });
    }

    const deepLinkUrl = `hackerai://auth?token=${encodeURIComponent(transferToken)}&origin=${encodeURIComponent(origin)}&desktop_state=${encodeURIComponent(stateMetadata.desktopAuthState)}`;
    return new Response(renderSuccessPage(deepLinkUrl, locale), {
      status: 200,
      headers: noStoreHeaders,
    });
  } catch (err) {
    console.error("[Desktop Auth] Failed to authenticate:", err);
    return new Response(
      renderErrorPage(translate(locale, "desktopCallback.authFailed"), locale),
      {
        status: 500,
        headers: noStoreHeaders,
      },
    );
  }
}

function renderSuccessPage(deepLinkUrl: string, locale: Locale): string {
  const safeUrlForHtml = escapeHtml(deepLinkUrl);
  const safeUrlForJs = JSON.stringify(deepLinkUrl);
  const safeTitle = escapeHtml(
    translate(locale, "desktopCallback.redirectTitle"),
  );
  const safeHeading = escapeHtml(
    translate(locale, "desktopCallback.openingTitle"),
  );
  const safeDesc = escapeHtml(translate(locale, "desktopCallback.openingDesc"));
  const safeAction = escapeHtml(
    translate(locale, "desktopCallback.openSolider"),
  );
  return `
<!DOCTYPE html>
<html lang="${locale}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${safeTitle}</title>
  <style>
    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      min-height: 100vh;
      margin: 0;
      background: #0a0a0a;
      color: #fff;
    }
    .container { text-align: center; width: 100%; max-width: 400px; padding: 1.5rem; box-sizing: border-box; }
    h1 { font-size: 1.5rem; margin-bottom: 1rem; overflow-wrap: break-word; }
    p { color: #888; margin-bottom: 2rem; overflow-wrap: anywhere; }
    a {
      display: inline-block;
      padding: 0.75rem 1.5rem;
      background: #22c55e;
      color: #fff;
      text-decoration: none;
      border-radius: 0.5rem;
      font-weight: 500;
    }
    a:hover { background: #16a34a; }
  </style>
</head>
<body>
  <div class="container">
    <h1>${safeHeading}</h1>
    <p>${safeDesc}</p>
    <a href="${safeUrlForHtml}">${safeAction}</a>
  </div>
  <script>
    window.location.href = ${safeUrlForJs};
  </script>
</body>
</html>`;
}

function renderErrorPage(message: string, locale: Locale): string {
  const safeMessage = escapeHtml(message);
  const safeTitle = escapeHtml(
    translate(locale, "desktopCallback.authErrorTitle"),
  );
  const safeReturn = escapeHtml(
    translate(locale, "desktopCallback.returnToApp"),
  );
  return `
<!DOCTYPE html>
<html lang="${locale}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${safeTitle}</title>
  <style>
    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      min-height: 100vh;
      margin: 0;
      background: #0a0a0a;
      color: #fff;
    }
    .container { text-align: center; width: 100%; max-width: 400px; padding: 1.5rem; box-sizing: border-box; }
    h1 { font-size: 1.5rem; margin-bottom: 1rem; color: #ef4444; overflow-wrap: break-word; }
    p { color: #888; margin-bottom: 2rem; overflow-wrap: anywhere; }
    a {
      display: inline-block;
      padding: 0.75rem 1.5rem;
      background: #333;
      color: #fff;
      text-decoration: none;
      border-radius: 0.5rem;
      font-weight: 500;
    }
    a:hover { background: #444; }
  </style>
</head>
<body>
  <div class="container">
    <h1>${safeTitle}</h1>
    <p>${safeMessage}</p>
    <a href="hackerai://auth?error=auth_failed">${safeReturn}</a>
  </div>
</body>
</html>`;
}
