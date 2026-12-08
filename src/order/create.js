import express from 'express';
import db from '../../db.js';

const router = express.Router();

router.post('/', async (req, res) => {

    const { eventNumber, eventName, ordersCost } = req.body;

    try {
        const [rows] = await db.execute(
            `SELECT getTableNumber('O', '') AS ordersNumber;`
        );

        const [result] = await db.execute(
            `INSERT INTO Orders(
                Orders_number
            ,	Event_number
            ,	Event_name
            ,	Orders_Cost
            )
            VALUES(
                ?
            ,	?
            ,	?
            ,	?
            );`, [rows[0].ordersNumber, eventNumber, eventName, ordersCost]
        );

        res.status(201).json({
            message: '상품 등록 성공',
            ordersNumber: rows[0].ordersNumber
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: '상품 등록 실패'
        });
    }
});

router.post('/content', async (req, res) => {

    const { ordersNumber, productNumber, productName, productCost, productCount } = req.body;

    try {
        const [rows] = await db.execute(
            `SELECT getTableNumber('C', ?) AS ordersContentNumber;`, [ordersNumber]
        );

        const [result] = await db.execute(
            `INSERT INTO Orders_Content(
                Orders_Content_number
            ,	Orders_number
            ,	Product_number
            ,	Product_name
            ,	Product_cost
            ,	Product_count
            ) VALUES(
                ?
            ,	?
            ,	?
            ,	?
            ,	?
            ,	?
            );`, [rows[0].ordersContentNumber, ordersNumber, productNumber, productName, productCost, productCount]
        );

        res.status(201).json({
            message: '상품 상세 등록 성공',
            ordersContentNumber: rows[0].ordersContentNumber
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: '상품 상세 등록 실패'
        });
    }
});

router.post('/content/item', async (req, res) => {

    const { ordersContentNumber, ordersNumber, productNumber, productName, productItemNumber, productItemName, productCost, productCount } = req.body;

    try {
        const [rows] = await db.execute(
            `SELECT getTableNumber('I', ?) AS ordersContentItemNumber;`, [ordersNumber]
        );

        const [result] = await db.execute(
            `INSERT INTO Orders_Content_Item(
                Orders_Content_Item_number
            ,	Orders_Content_number
            ,	Orders_number
            ,	Product_number
            ,	Product_name
            ,	Product_Item_Number
            ,	Product_Item_name
            ,	Product_cost
            ,	Product_count
            ) VALUES(
                ?
            ,	?
            ,	?
            ,	?
            ,	?
            ,	?
            ,	?
            ,	?
            ,	?
            );
            `, [rows[0].ordersContentItemNumber, ordersContentNumber, ordersNumber, productNumber, productName, productItemNumber, productItemName, productCost, productCount]
        );

        res.status(201).json({
            message: '상품 상세 등록 성공',
            ordersContentItemNumber: rows[0].ordersContentItemNumber
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: '상품 상세 등록 실패'
        });
    }
});

export default router;