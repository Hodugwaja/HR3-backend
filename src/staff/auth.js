
import express from 'express';
import jwt from 'jsonwebtoken';
import { rateLimit } from 'express-rate-limit';

import db from '../../db.js';
import authMiddleware from '../../middlewares/auth.js';

import {
    COOKIE_NAME,
    COOKIE_OPTIONS,
    JWT_SECRET,
    JWT_EXPIRES_IN,
    FRONTEND_ORIGINS
} from '../../config/auth.js';

const router = express.Router();


// ========================================
// 로그인 시도 제한
// ========================================

const loginLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 5,
    standardHeaders: true,
    legacyHeaders: false,

    skipSuccessfulRequests: true,

    message: {
        message: '로그인 시도가 너무 많습니다. 관리자에게 문의해주세요.'
    }
});


// ========================================
// 비밀번호 변경 시도 제한
// ========================================

const passwordLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 5,

    message: {
        message: '비밀번호 변경 시도가 너무 많습니다.'
    }
});


// ========================================
// 요청 출처 검사 (CSRF 방어)
// ========================================

function checkOrigin(req, res, next) {

    const origin = req.get('Origin');

    if (!origin || !FRONTEND_ORIGINS.includes(origin)) {
        return res.status(403).json({
            message: '허용되지 않은 요청 출처입니다.'
        });
    }

    next();
}


// ========================================
// 1. 로그인
// POST /api/af3/auth/login
// ========================================

router.post('/login', checkOrigin, loginLimiter, async (req, res) => {

    const { staffId, staffPassword } = req.body ?? {};

    // 입력값 검사
    if (
        typeof staffId !== 'string' ||
        typeof staffPassword !== 'string' ||
        !staffId.trim() ||
        staffId.length > 100 ||
        !staffPassword ||
        staffPassword.length > 256
    ) {
        return res.status(400).json({
            message: '잘못된 로그인 정보입니다.'
        });
    }

    try {

        const [rows] = await db.execute(`
            SELECT
                Staff_id AS staffId,
                Staff_name AS staffName,
                Staff_token_version AS tokenVersion,
                Staff_base_number AS baseNumber,

                IF(
                    SHA2(?, 256) = Staff_password,
                    'C',
                    'N'
                ) AS matchPassword,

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
        `, [staffPassword, staffId.trim()]);


        // 사용자 및 비밀번호 확인
        if (
            rows.length === 0 ||
            rows[0].matchPassword !== 'C'
        ) {
            return res.status(401).json({
                message: '아이디 또는 비밀번호가 잘못되었습니다.'
            });
        }

        const staff = rows[0];


        // JWT 생성
        const token = jwt.sign(
            {
                id: staff.staffId,
                version: staff.tokenVersion,
                staffAdminType : staff.staffAdminType
            },
            JWT_SECRET,
            {
                algorithm: 'HS256',
                expiresIn: JWT_EXPIRES_IN
            }
        );


        // JWT를 쿠키에 저장
        res.cookie(
            COOKIE_NAME,
            token,
            COOKIE_OPTIONS
        );


        // 로그인 결과 반환
        return res.status(200).json({
            message: '로그인 성공',
            authenticated: true,
            token : token,

            role: staff.staffRole,
            staffId: staff.staffId,
            staffAdminType: staff.staffAdminType,

            user: {
                staffId: staff.staffId,
                staffName: staff.staffName,
                staffRole: staff.staffRole,
                baseNumber: staff.baseNumber,
                staffAdminType: staff.staffAdminType
            }
        });

    } catch (error) {

        console.error(error);

        return res.status(500).json({
            message: '서버 오류가 발생했습니다.'
        });
    }

});


// ========================================
// 2. 세션 확인
// GET /api/af3/auth/session
// ========================================

router.get('/session', authMiddleware, (req, res) => {

    const staff = req.user;

    return res.status(200).json({
        message: '로그인 상태입니다.',
        authenticated: true,

        role: staff.staffRole,

        user: {
            staffId: staff.staffId,
            staffName: staff.staffName,
            staffRole: staff.staffRole,
            baseNumber: staff.baseNumber,
            profileImage: staff.profileImage,
            personalColor: staff.personalColor,
            secondaryColor: staff.secondaryColor,
            staffAdminType: staff.staffAdminType
        }
    });

});


// ========================================
// 3. 비밀번호 변경
// PATCH /api/af3/auth/chpassword
// ========================================

router.patch(
    '/chpassword',
    checkOrigin,
    authMiddleware,
    passwordLimiter,

    async (req, res) => {

        const {
            currentPassword,
            newPassword
        } = req.body ?? {};

        // 인증 미들웨어에서 가져온 사용자 ID
        const staffId = req.user.staffId;


        // 입력값 검사
        if (
            typeof currentPassword !== 'string' ||
            typeof newPassword !== 'string' ||
            !currentPassword ||
            !newPassword.trim() ||
            currentPassword.length > 256 ||
            newPassword.length < 12 ||
            newPassword.length > 256 ||
            currentPassword === newPassword
        ) {
            return res.status(400).json({
                message: '새 비밀번호는 12자 이상이어야 하며 기존 비밀번호와 달라야 합니다.'
            });
        }

        try {

            // 현재 비밀번호 확인 및 변경
            const [result] = await db.execute(`
                UPDATE Staff

                SET
                    Staff_password = SHA2(?, 256),
                    Staff_token_version = Staff_token_version + 1

                WHERE Staff_id = ?

                AND Staff_password = SHA2(?, 256)

                AND Staff_token_version = ?
            `, [
                newPassword,
                staffId,
                currentPassword,
                req.user.tokenVersion
            ]);


            // 비밀번호 불일치 또는 계정 변경
            if (result.affectedRows === 0) {

                return res.status(409).json({
                    message: '현재 비밀번호가 일치하지 않거나 계정 정보가 변경되었습니다.'
                });

            }


            // 기존 로그인 쿠키 제거
            res.clearCookie(
                COOKIE_NAME,
                COOKIE_OPTIONS
            );


            return res.status(200).json({
                message: '비밀번호 변경 성공. 다시 로그인해주세요.',
                authenticated: false
            });

        } catch (error) {

            console.error(error);

            return res.status(500).json({
                message: '서버 오류가 발생했습니다.'
            });

        }
    }
);


// ========================================
// 4. 로그아웃
// POST /api/af3/auth/logout
// ========================================

router.post(
    '/logout',
    checkOrigin,
    authMiddleware,

    async (req, res) => {

        try {

            await db.execute(`
                UPDATE Staff
                SET Staff_token_version = Staff_token_version + 1
                WHERE Staff_id = ?
                AND Staff_token_version = ?
            `, [
                req.user.staffId,
                req.user.tokenVersion
            ]);

            // 쿠키 삭제
            res.clearCookie(
                COOKIE_NAME,
                COOKIE_OPTIONS
            );

            return res.status(200).json({
                message: '로그아웃 성공',
                authenticated: false
            });

        } catch (error) {

            console.error(error);

            return res.status(500).json({
                message: '로그아웃 처리 중 오류가 발생했습니다.'
            });

        }
    }
);


export default router;
