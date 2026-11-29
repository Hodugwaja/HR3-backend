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

export default router;