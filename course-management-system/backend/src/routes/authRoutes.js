import express from 'express';
import { login, logout, getCurrentUser, refreshToken, changePassword } from '../controllers/authController.js';
import { authenticate } from '../middleware/auth.js';
import { validate, schemas } from '../middleware/validation.js';

const router = express.Router();

// Public routes
router.post('/login', validate(schemas.login), login);
router.post('/refresh', refreshToken);

// Protected routes
router.use(authenticate);
router.post('/logout', logout);
router.get('/me', getCurrentUser);
router.post('/password', validate(schemas.changePassword), changePassword);

export default router;