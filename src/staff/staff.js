import express from 'express';
import db from '../../db.js';

const router = express.Router();

// 스태프 조회
router.get('/read', async (req, res) => {
    try{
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
            ,   Staff_personal_color                                        AS staffPersonalColor
            ,   Staff_secondary_color                                       AS staffSecondaryColor
            ,   Staff_Base_Number                                           AS staffBaseNumber
            ,   Staff_main                                                  AS staffMain
            ,   Staff_status                                                AS staffStatus
            FROM Staff
            WHERE 1=1
            AND Staff_id != 'POSS'
            ORDER BY Staff_name ASC;`
        );

        if (rows.length === 0) {
            return res.status(404).json({
                message: '스태프가 없어용.'
            });
        }

        res.json(rows);
    }catch(error){
        console.log(error);
        res.status(500).json({
            message : '서버 오류'
        })
    }
});

// 스태프 SNS 조회
router.get('/read/sns', async (req, res) => {

    const { staffId } = req.query

    try{
        const [rows] = await db.execute(
            `SELECT
                Staff_id								AS staffId
            ,	SNS_name								AS SNSname
            ,	snsFullName(SNS_name)					AS SNSFullname
            ,	SNS_number								AS SNSNumber
            ,	SNS_link								AS SNSLink
            ,	snsFullLink(SNS_Name, SNS_link)			AS SNSFullLink
            ,	SNS_show								AS SNSShow
            FROM Staff_SNS 
            WHERE 1=1
            AND Staff_id = ?
            ORDER BY SNS_Number;`, [staffId]
        );

        if (rows.length === 0) {
            return res.status(404).json({
                message: '스태프 SNS가 없어용.'
            });
        }

        res.json(rows);
    }catch(error){
        console.log(error);
        res.status(500).json({
            message : '서버 오류'
        })
    }
});


// 결제 수단 변경
router.patch('/update', async (req, res) => {
    const {staffId, staffStatus} = req.body ?? {};

    try {
        const [result] = await db.execute(
            `
            UPDATE Staff
            SET
                Staff_status = ?
            WHERE 1=1
            AND Staff_id = ?;`, [staffStatus, staffId]
        );

        res.json({
            message: '현황 수정 완료 완료'
        });

    }catch(error){
        console.error(error);

        res.status(500).json({
            message: '서버 오류가 발생했습니다.'
        });
    }
});


export default router;