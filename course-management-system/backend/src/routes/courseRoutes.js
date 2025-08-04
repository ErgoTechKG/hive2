import express from 'express';
import Joi from 'joi';
import {
  getCourses,
  getCourseById,
  createCourse,
  updateCourse,
  deleteCourse,
  enrollStudent,
  unenrollStudent,
  getCourseStats
} from '../controllers/courseController.js';
import { authenticate, authorize } from '../middleware/auth.js';
import { validate, validateQuery, validateParams, schemas } from '../middleware/validation.js';

const router = express.Router();

// All course routes require authentication
router.use(authenticate);

// Get course statistics
router.get('/stats', getCourseStats);

// Get all courses with pagination and filtering
router.get('/', 
  validateQuery(schemas.pagination.keys({
    type: Joi.string().valid('lecture', 'lab', 'seminar', 'workshop', 'rotation').optional(),
    status: Joi.string().valid('draft', 'published', 'active', 'completed', 'cancelled').optional(),
    semester: Joi.string().optional(),
    year: Joi.number().integer().min(2020).max(2030).optional(),
    professorId: Joi.string().uuid().optional(),
    search: Joi.string().optional()
  })),
  getCourses
);

// Get course by ID
router.get('/:id', 
  validateParams(schemas.uuid),
  getCourseById
);

// Create new course (professors, secretaries, and leaders only)
router.post('/', 
  authorize(['professor', 'secretary', 'leader'], ['course.create', 'course.manage']),
  validate(schemas.course),
  createCourse
);

// Update course
router.put('/:id', 
  validateParams(schemas.uuid),
  authorize(['professor', 'secretary', 'leader'], ['course.edit', 'course.manage']),
  validate(schemas.updateCourse),
  updateCourse
);

// Delete course (professors own courses, secretaries, and leaders)
router.delete('/:id', 
  validateParams(schemas.uuid),
  authorize(['professor', 'secretary', 'leader'], ['course.delete', 'course.manage']),
  deleteCourse
);

// Course enrollment endpoints
router.post('/:id/enroll', 
  validateParams(schemas.uuid),
  validate(Joi.object({
    studentId: Joi.string().uuid().optional()
  })),
  enrollStudent
);

router.delete('/:id/enroll/:studentId?', 
  validateParams(schemas.uuid.keys({
    studentId: Joi.string().uuid().optional()
  })),
  unenrollStudent
);

export default router;