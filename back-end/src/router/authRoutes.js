import express from 'express';
import { getProfile, login, register } from '../controller/authController.js';
import { authenticate } from '../middlware/auth.js';

const router = express.Router();

router.post('/login', login);
router.post('/signup', register);
router.get('/profile', authenticate, getProfile);
export default router;
