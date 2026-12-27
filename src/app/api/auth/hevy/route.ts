import { NextResponse } from 'next/server';
import crypto from 'node:crypto';

const HEVY_AUTH_URL = 'https://api.hevyapp.com/oauth/authorize';
const SCOPES = ['read-workout', 'modify-exercise', 'read-profile'].join(' ');

export async function GET() {
  const clientId = process.env.HEVY_CLIENT_ID;
  const redirectUri = process.env.HEVY_REDIRECT_URI;

  if (!clientId || !redirectUri) {
    return NextResponse.json(
      { error: 'Missing HEVY_CLIENT_ID or HEVY_REDIRECT_URI environment variables.' },
      { status: 500 }
    );
  }

  const state = crypto.randomBytes(24).toString('hex');

  const params = new URLSearchParams({
    response_type: 'code',
    client_id: clientId,
    redirect_uri: redirectUri,
    scope: SCOPES,
    state,
  });

  const response = NextResponse.redirect(`${HEVY_AUTH_URL}?${params.toString()}`);

  response.cookies.set('hevy_oauth_state', state, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: 60 * 10,
  });

  return response;
}