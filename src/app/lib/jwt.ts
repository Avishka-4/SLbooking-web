import { SignJWT, jwtVerify } from 'jose';

const key = new TextEncoder().encode(
  process.env.JWT_SECRET ?? 'dev-secret-change-me-in-production-must-be-32-chars'
);

export interface JwtPayload {
  sub: string;
  role: 'user' | 'admin';
}

export async function signAccessToken(payload: JwtPayload): Promise<string> {
  return new SignJWT({ role: payload.role })
    .setProtectedHeader({ alg: 'HS256' })
    .setSubject(payload.sub)
    .setIssuedAt()
    .setExpirationTime('15m')
    .sign(key);
}

export async function verifyAccessToken(token: string): Promise<JwtPayload> {
  const { payload } = await jwtVerify(token, key);
  return {
    sub: payload.sub as string,
    role: payload['role'] as 'user' | 'admin',
  };
}
