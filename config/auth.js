import 'dotenv/config';

export const COOKIE_NAME = 'af3_token';

export const JWT_SECRET = process.env.JWT_SECRET;

export const JWT_EXPIRES_IN =
    process.env.JWT_EXPIRES_IN || '8h';

export const FRONTEND_ORIGINS = (
    process.env.FRONTEND_ORIGIN || 'http://localhost:5173'
)
    .split(',')
    .map(origin => origin.trim())
    .filter(Boolean);

if (!JWT_SECRET || JWT_SECRET.length < 32) {
    throw new Error('JWT_SECRET 설정 오류');
}

export const COOKIE_OPTIONS = {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/'
};

