import jwt from 'jsonwebtoken';
import db from '../db.js';

import {
    COOKIE_NAME,
    JWT_SECRET,
    COOKIE_OPTIONS
} from '../config/auth.js';

export default async function authMiddleware(req, res, next) {

    // 1. 쿠키에서 JWT 가져오기
    const token = req.cookies?.[COOKIE_NAME];

    if (!token) {
        return res.status(401).json({
            message: '로그인이 필요합니다.'
        });
    }

    let decoded;

    // 2. JWT 검증
    try {
        decoded = jwt.verify(token, JWT_SECRET, {
            algorithms: ['HS256']
        });

        if (
            typeof decoded.id !== 'string' ||
            !Number.isInteger(decoded.version)
        ) {
            throw new Error('잘못된 토큰 정보');
        }

    } catch (error) {

        res.clearCookie(COOKIE_NAME, COOKIE_OPTIONS);

        return res.status(401).json({
            message: '세션이 만료되었거나 유효하지 않습니다.'
        });
    }

    // 3. DB에서 사용자 확인
    try {
        const [rows] = await db.execute(`
            SELECT
                Staff_id AS staffId,
                Staff_name AS staffName,
                Staff_admin_type AS adminType,
                Staff_token_version AS tokenVersion,
                Staff_profile_image AS profileImage,
                Staff_base_number AS baseNumber,
                Staff_personal_color AS personalColor,
                Staff_secondary_color AS secondaryColor,
                IF(
                    Staff_admin_type = '999',
                    'POS',
                    'USER'
                ) AS staffRole,
                IF(
                    Staff_admin_type = '999',
                    'POS',
                    'USER'
                ) AS staffAdminType
            FROM Staff
            WHERE Staff_id = ?
        `, [decoded.id]);

        if (
            rows.length === 0 ||
            rows[0].tokenVersion !== decoded.version
        ) {
            res.clearCookie(COOKIE_NAME, COOKIE_OPTIONS);

            return res.status(401).json({
                message: '다시 로그인해주세요.'
            });
        }

        // 4. 인증된 사용자 정보 저장
        req.user = rows[0];

        next();

    } catch (error) {

        console.error(error);

        return res.status(500).json({
            message: '서버 오류가 발생했습니다.'
        });
    }
}

