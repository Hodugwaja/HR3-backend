import express from 'express';
import db from '../../db.js';

const router = express.Router();

router.get('/', async (req, res) => {

    const { ordersNumber } = req.query

    try{
        const [rows] = await db.execute(
            `SELECT 
                Orders_number								AS ordersNumber
            ,	Event_number								AS eventNumber
            ,	Event_name									AS eventName
            ,	Orders_Cost									AS ordersCost
            ,	Orders_remittance							AS ordersRemiitance
            ,	DATE_FORMAT(Orders_date, '%Y-%m-%d')		AS ordersDate
            ,	Orders_Purchase_Type						AS ordersPurchaseType
            FROM Orders
            WHERE 1=1
            AND Orders_number = ?;`, [ordersNumber]
        );

        if (rows.length === 0) {
            return res.status(404).json({
                message: '조회한 내역이 없습니다'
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

router.get('/content', async (req, res) => {

    const { ordersNumber } = req.query

    try{
        const [rows] = await db.execute(
            `SELECT 
                Orders_Content_number	AS ordersContentNumber
            ,	Orders_number			AS ordersNumber
            ,	Product_number			AS productNumber
            ,	Product_name			AS productName
            ,	Product_cost			AS productCost
            ,	Product_count			AS productCount
            FROM Orders_Content
            WHERE 1=1
            AND Orders_Number = ?;`, [ordersNumber]
        );

        if (rows.length === 0) {
            return res.status(404).json({
                message: '조회한 내역이 없습니다'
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

router.get('/content/item', async (req, res) => {

    const { ordersNumber } = req.query

    try{
        const [rows] = await db.execute(
            `SELECT 
                Orders_Content_Item_number		AS ordersContentItemNumber
            ,	Orders_Content_number			AS ordersContentNumber
            ,	Orders_number					AS ordersNumber
            ,	Product_number					AS productNumber
            ,	Product_name					AS productName
            ,	Product_Item_Number				AS productItemNumber
            ,	Product_Item_name				AS productItemName
            ,	Product_cost					AS productCost
            ,	Product_count					AS productCount
            FROM Orders_Content_Item
            WHERE 1=1
            AND Orders_number = ?;`, [ordersNumber]
        );

        if (rows.length === 0) {
            return res.status(404).json({
                message: '조회한 내역이 없습니다'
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

// 결제 내역 완료 여부 확인
router.get('/check', async (req, res) => {
    try{
        const [rows] = await db.execute(
            `SELECT 
                COUNT(*) notFinished 
            FROM Orders 
            WHERE 1=1 
            AND Orders_remittance = 0;`
        );

        res.json(rows[0].notFinished);

    }catch(error){
        console.log(error);
        res.status(500).json({
            message : '서버 오류'
        })
    }
});

// 결제 수단 변경
router.patch('/update', async (req, res) => {
    const {orderId, purchaseType} = req.body ?? {};

    try {
        const [result] = await db.execute(
            `
            UPDATE Orders
            SET
                Orders_Purchase_Type = ?
            WHERE 1=1
            AND Order_Number = ?;`, [purchaseType, orderId]
        );

        res.json({
            message: '결제 완료'
        });

    }catch(error){
        console.error(error);

        res.status(500).json({
            message: '서버 오류가 발생했습니다.'
        });
    }
});

// 결제 완료 처리
router.patch('/confirm', async (req, res) => {
    const { orderId } = req.query;

    try {
        const [result] = await db.execute(
            `UPDATE Orders
            SET 
                Orders_remittance = 1
            WHERE 1=1
            AND Order_number = ?`, [orderId]
        );

        res.json({
            message: '결제 완료'
        });

    }catch(error){
        console.error(error);

        res.status(500).json({
            message: '서버 오류가 발생했습니다.'
        });
    }
});

// 결제 내역 삭제
router.delete('/delete', async (req, res) => {
    const { orderId } = req.query;

    try {
        await db.execute(
            'DELETE FROM Orders_Content_Item WHERE Order_Number = ?',
            [orderId]
        );

        await db.execute(
            'DELETE FROM Orders_Content WHERE Order_Number = ?',
            [orderId]
        );

        await db.execute(
            'DELETE FROM Orders WHERE Order_Number = ?',
            [orderId]
        );

        res.json({
            message: '주문내역 삭제 성공'
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: '주문 삭제 실패'
        });
    }
});
export default router;