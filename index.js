import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';

import authRouter from './routes/af3/auth.js';
import { FRONTEND_ORIGINS } from './config/auth.js';

const app = express();
const port = Number(process.env.PORT || 1212);

// Nginx 프록시 신뢰 설정
app.set('trust proxy', 'loopback');

app.use(cors({
    origin: FRONTEND_ORIGINS,
    credentials: true
}));
// 미들웨어를 등록하는 함수
app.use(express.json()); // JSON 파싱
app.use(cookieParser());

dotenv.config();

// 각각 라우터
import staffRouter from './src/staff/staff.js';
import authRouter from './src/staff/auth.js';
import productRouter from './src/product/products.js';
import orderRouter from './src/order/order.js';
import ordersRouter from './src/order/orders.js';
import createOrderRouter from './src/order/create.js';
import posRouter from './src/pos/pos.js';

app.use('/api/af3/auth/', authRouter); //로그인, Staff관리 등 담당
app.use('/api/af3/staff/', staffRouter); // 스태프 인원 가져오기 담당
app.use('/api/af3/product/', productRouter); // 물품 담당
app.use('/api/af3/order/', orderRouter);
app.use('/api/af3/orders/', ordersRouter);
app.use('/api/af3/order/create', createOrderRouter); // 거래 물품 생성 관련
app.use('/api/af3/pos', posRouter); // 포스기 관련 

if (!process.env.JWT_SECRET ||
    process.env.JWT_SECRET.length < 32) {
    throw new Error('JWT_SECRET 설정이 필요합니다.');
}

app.get('/', (req, res) => {
    res.send(`공군부스3 백엔드 쪽임`);
})

app.listen(port, '127.0.0.1', () => {
    console.log(`서버 실행 완료\n포트번호 : ${port}`);
});

app.get('/api/health', (req, res) => {
    res.json({
        status: 'OK',
        message: 'HR3 Backend Server Online'
    });
});