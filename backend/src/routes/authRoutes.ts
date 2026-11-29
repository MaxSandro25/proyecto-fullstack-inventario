import { Router } from 'express';
import { register, login, getDashboardStats } from '../controllers/authController';
import { verifyToken, isAdmin } from '../middleware/auth';

const router = Router();
router.post('/register', register);
router.post('/login', login);
router.get('/stats', verifyToken, isAdmin, getDashboardStats);

export default router;
