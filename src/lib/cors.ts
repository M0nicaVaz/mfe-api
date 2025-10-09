import { NextResponse } from 'next/server';

const rawAllowedOrigins =
  process.env.CORS_ALLOW_ORIGIN ?? process.env.NEXT_PUBLIC_HOME_URL ?? '*';

const allowedOrigins = rawAllowedOrigins
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

const allowAnyOrigin = allowedOrigins.length === 0 || allowedOrigins.includes('*');

function resolveOrigin(request?: Request): string {
  if (allowAnyOrigin) {
    return '*';
  }

  const requestOrigin = request?.headers.get('origin');
  if (requestOrigin && allowedOrigins.includes(requestOrigin)) {
    return requestOrigin;
  }

  return allowedOrigins[0] ?? '*';
}

function applyCorsHeaders(response: NextResponse, request?: Request): NextResponse {
  const origin = resolveOrigin(request);

  response.headers.set('Access-Control-Allow-Origin', origin);
  response.headers.set('Access-Control-Allow-Methods', 'GET,POST,PUT,DELETE,OPTIONS');
  response.headers.set('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  response.headers.set('Access-Control-Max-Age', '86400');

  if (origin !== '*') {
    response.headers.append('Vary', 'Origin');
  }

  return response;
}

export function withCors(response: NextResponse, request?: Request): NextResponse {
  return applyCorsHeaders(response, request);
}

export function handleCorsPreflight(request: Request): NextResponse {
  return applyCorsHeaders(new NextResponse(null, { status: 204 }), request);
}
