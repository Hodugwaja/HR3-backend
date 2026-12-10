import express from 'express';
import db from '../../db.js';

const router = express.Router();

router.get('/member', async (req, res) => {
    try{
        const [rows] = await db.execute(
            `SELECT 
                Staff_id						AS staffId
            ,	Staff_name						AS staffName
            ,	Staff_profile_image				AS staffProfileImage
            ,	Staff_description				AS staffDescription
            ,	getRow(Staff_admin_type)		AS staffAdminType
            ,   Staff_personal_color            AS staffPersonalColor
            ,   Staff_secondary_color           AS staffSecondaryColor
            ,   Staff_Base_Number               AS staffBaseNumber
            ,   Staff_main                      AS staffMain
            ,   Staff_status                    AS staffStatus
            ,   UPPER(Staff_last_name)          AS staffLastName
            ,   UPPER(Staff_first_name)         AS staffFirstName
            ,   '휴머의 릴레이창작단'              AS boothName 
            FROM Staff
            WHERE 1=1
            AND Staff_id != 'POSS'
            ORDER BY RAND();`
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

router.get('/status', async (req, res) => {
    try{
        const [rows] = await db.execute(
            `SELECT IF(count(*)>0, 1, 0)	AS mode FROM Orders WHERE 1=1 AND Orders_remittance = 0;`
        );

        if (rows.length === 0) {
            return res.status(404).json({
                message: '스태프가 없어용.'
            });
        }

        res.json(rows[0]);
    }catch(error){
        console.log(error);
        res.status(500).json({
            message : '서버 오류'
        })
    }
});

router.get('/account', async (req, res) => {
    try{
        const [rows] = await db.execute(
            `
            SELECT 
                CONCAT(SUBSTRING(Booth_account_number, 1, 4), '-', SUBSTRING(Booth_account_number, 5, 2), '-', SUBSTRING(Booth_account_number, 7, 7))		AS boothAccountNumber			
            ,	Booth_account_bank											AS boothAccountBank
            ,	CONCAT(SUBSTRING(Booth_account_depositor, 1, 2), '*')		AS boothAccountDepositer
            ,	Event_account_Image											AS boothAccountImage
            FROM Event 
            WHERE 1=1 
            AND Event_Number = 1
            `
        );

        if (rows.length === 0) {
            return res.status(404).json({
                message: '스태프가 없어용.'
            });
        }

        res.json(rows[0]);
    }catch(error){
        console.log(error);
        res.status(500).json({
            message : '서버 오류'
        })
    }
});

export default router;