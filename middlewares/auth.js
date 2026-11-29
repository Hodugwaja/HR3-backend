import jwt from 'jsonwebtoken';
import db from '../db.js';

export default async function authMiddleware(req, res, next) {

    const authHeader = req.headers.authorization;

    if (!authHeader?.startsWith('Bearer ')) {
        return res.status(401).json({
            message: '로그인이 필요합니다.'
        });
    }

    const token = authHeader.slice(7);

    let decoded;

    try {
        decoded = jwt.verify(
            token,
            process.env.JWT_SECRET,
            { algorithms: ['HS256'] }
        );
    } catch {
        return res.status(401).json({
            message: '유효하지 않거나 만료된 토큰입니다.'
        });
    }

    try {
        const [rows] = await db.execute(
            `SELECT 
                Staff_id													AS staffId
            ,	Staff_name													AS staffName
            ,	showEmail(Staff_email, Staff_email_show)					AS staffEmail
            ,	showPhone(Staff_phone_number, Staff_phone_number_show)		AS staffPhoneNumber
            ,	DATE_FORMAT(Staff_sign_date, '%Y-%m-%d')					AS staffSignDate
            ,	Staff_profile_image											AS staffProfileImage
            ,	Staff_description											AS staffDescription
            ,	getRow(Staff_admin_type)									AS staffAdminType
            FROM Staff 
            WHERE Staff_Id = ?`,
            [decoded.id]
        );

        const user = rows[0];
        req.user = user;

        next();

    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: '서버 오류'
        });
    }
}