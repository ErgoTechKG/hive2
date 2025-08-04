import express from 'express';
import Joi from 'joi';
import {
  getUsers,
  getUserById,
  createUser,
  updateUser,
  deactivateUser,
  reactivateUser,
  getUserStats
} from '../controllers/userController.js';
import { authenticate, authorize } from '../middleware/auth.js';
import { validate, validateQuery, validateParams, schemas } from '../middleware/validation.js';

const router = express.Router();

// All user routes require authentication
router.use(authenticate);

// Get user statistics (admin only)
router.get('/stats', 
  authorize(['secretary', 'leader'], ['user.manage', 'system.admin']), 
  getUserStats
);

// Get all users with pagination and filtering
router.get('/', 
  authorize(['secretary', 'leader'], ['user.view', 'user.manage']),
  validateQuery(schemas.pagination.keys({
    role: schemas.register.extract('role').optional(),
    department: schemas.register.extract('department').optional(),
    search: Joi.string().optional()
  })),
  getUsers
);

// Get user by ID
router.get('/:id', 
  validateParams(schemas.uuid),
  getUserById
);

// Create new user (admin only)
router.post('/', 
  authorize(['secretary', 'leader'], ['user.manage', 'system.admin']),
  validate(schemas.register),
  createUser
);

// Update user
router.put('/:id', 
  validateParams(schemas.uuid),
  validate(schemas.register.keys({
    username: schemas.register.extract('username').optional(),
    email: schemas.register.extract('email').optional(),
    password: schemas.register.extract('password').optional(),
    name: schemas.register.extract('name').optional(),
    role: schemas.register.extract('role').optional(),
    department: schemas.register.extract('department').optional()
  })),
  updateUser
);

// Deactivate user (admin only)
router.delete('/:id', 
  authorize(['secretary', 'leader'], ['user.manage', 'system.admin']),
  validateParams(schemas.uuid),
  deactivateUser
);

// Reactivate user (admin only)
router.patch('/:id/reactivate', 
  authorize(['secretary', 'leader'], ['user.manage', 'system.admin']),
  validateParams(schemas.uuid),
  reactivateUser
);

export default router;