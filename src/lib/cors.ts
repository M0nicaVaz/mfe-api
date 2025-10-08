import { NextResponse } from 'next/server';

const ALLOWED_ORIGIN =
  process.env.CORS_ALLOW_ORIGIN ?? process.env.NEXT_PUBLIC_HOME_URL ?? '*';

const CORS_HEADERS: Record<string, string> = {
  'Access-Control-Allow-Origin': ALLOWED_ORIGIN,
  'Access-Control-Allow-Methods': 'GET,POST,PUT,DELETE,OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization',
  'Access-Control-Max-Age': '86400',
};

export function withCors(response: NextResponse): NextResponse {
  Object.entries(CORS_HEADERS).forEach(([key, value]) => {
    response.headers.set(key, value);
  });
  return response;
}

export function handleCorsPreflight(): NextResponse {
  return withCors(new NextResponse(null, { status: 204 }));
}
