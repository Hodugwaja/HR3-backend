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
            ,   Orders_Confrim                              AS ordersConfrim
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


// 결제 수단 변경
router.patch('/confirm', async (req, res) => {
    const {orderId, confirmType} = req.body ?? {};

    try {
        const [result] = await db.execute(
            `
            UPDATE Orders
            SET
                Orders_Confrim = ?
            WHERE 1=1
            AND Orders_number = ?;`, [confirmType, orderId]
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
router.patch('/remittance', async (req, res) => {
    const { orderId } = req.query;

    try {
        const [result] = await db.execute(
            `UPDATE Orders
            SET 
                Orders_remittance = 1
            WHERE 1=1
            AND Orders_number = ?`, [orderId]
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

// 재고 업데이트 처리
router.patch('/inventory', async (req, res) => {
    try {
        const [result] = await db.execute(
            `UPDATE Product_Item p
            JOIN(
                SELECT 
                    Product_Item_Number		AS productItemNumber
                ,	Product_Item_name		AS productItemName
                ,	SUM(Product_cost)		AS productItemCost
                ,	SUM(Product_count)		AS productItemCount
                FROM Orders_Content_Item Oci
                LEFT JOIN Orders O ON Oci.Orders_number = O.Orders_number
                WHERE 1=1
                AND O.Orders_confrim = 1
                AND O.Orders_remittance = 1
                GROUP BY Product_Item_Number
            )ori ON ori.productItemNumber = p.Product_Item_number
            SET 
                p.Product_Item_Left	= p.Product_Item_Count - ori.productItemCount;`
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
            'DELETE FROM Orders_Content_Item WHERE Orders_number = ?',
            [orderId]
        );

        await db.execute(
            'DELETE FROM Orders_Content WHERE Orders_number = ?',
            [orderId]
        );

        await db.execute(
            'DELETE FROM Orders WHERE Orders_number = ?',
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