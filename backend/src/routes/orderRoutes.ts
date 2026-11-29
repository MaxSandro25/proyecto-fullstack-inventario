import { Router } from 'express';
import { createOrder, getOrders, updateOrderStatus } from '../controllers/orderController';
import { verifyToken, isAdmin } from '../middleware/auth';

const router = Router();
router.post('/', verifyToken, createOrder);
router.get('/', verifyToken, getOrders);
router.put('/:id/status', verifyToken, isAdmin, updateOrderStatus);

export default router;
