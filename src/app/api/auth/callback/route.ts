import { NextRequest, NextResponse } from 'next/server';
import { encryptToken } from '@/lib/crypto';

const HEVY_TOKEN_URL = 'https://api.hevyapp.com/oauth/token';

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const code = searchParams.get('code');
  const state = searchParams.get('state');
  const error = searchParams.get('error');

  if (error) {
    return NextResponse.redirect(new URL(`/?auth_error=${encodeURIComponent(error)}`, request.url));
  }

  const storedState = request.cookies.get('hevy_oauth_state')?.value;
  if (!code || !state || !storedState || state !== storedState) {
    return NextResponse.json({ error: 'Invalid OAuth state or missing code.' }, { status: 400 });
  }

  const clientId = process.env.HEVY_CLIENT_ID;
  const clientSecret = process.env.HEVY_CLIENT_SECRET;
  const redirectUri = process.env.HEVY_REDIRECT_URI;

  if (!clientId || !clientSecret || !redirectUri) {
    return NextResponse.json({ error: 'Missing Hevy OAuth environment variables.' }, { status: 500 });
  }

  const tokenResponse = await fetch(HEVY_TOKEN_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      grant_type: 'authorization_code',
      code,
      client_id: clientId,
      client_secret: clientSecret,
      redirect_uri: redirectUri,
    }),
  });

  if (!tokenResponse.ok) {
    return NextResponse.json({ error: 'Failed to exchange authorization code.' }, { status: 502 });
  }

  const tokens = (await tokenResponse.json()) as {
    access_token: string;
    refresh_token?: string;
    expires_in?: number;
  };

  const encryptedSession = encryptToken(
    JSON.stringify({
      accessToken: tokens.access_token,
      refreshToken: tokens.refresh_token ?? null,
      expiresAt: Date.now() + (tokens.expires_in ?? 3600) * 1000,
    })
  );

  const response = NextResponse.redirect(new URL('/workspace', request.url));

  // Limpia la cookie temporal de state
  response.cookies.delete('hevy_oauth_state');

  // Guarda sesión cifrada en cookie HttpOnly (en el siguiente paso se persiste también en PostgreSQL)
  response.cookies.set('nextset_session', encryptedSession, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    path: '/',
    maxAge: 60 * 60 * 24 * 7, // 7 días
  });

  return response;
}