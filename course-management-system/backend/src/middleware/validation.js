import Joi from 'joi';
import { validationResult } from 'express-validator';

// Express-validator middleware for comprehensive evaluation routes
export const validateRequest = (req, res, next) => {
  const errors = validationResult(req);
  
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: '输入验证失败',
      errors: errors.array().map(error => ({
        field: error.path || error.param,
        message: error.msg,
        value: error.value
      }))
    });
  }
  
  next();
};

export const validate = (schema) => {
  return (req, res, next) => {
    const { error } = schema.validate(req.body);
    
    if (error) {
      const errorMessage = error.details.map(detail => detail.message).join(', ');
      return res.status(400).json({
        success: false,
        message: 'Validation error',
        errors: error.details.map(detail => ({
          field: detail.path.join('.'),
          message: detail.message
        }))
      });
    }

    next();
  };
};

export const validateQuery = (schema) => {
  return (req, res, next) => {
    const { error } = schema.validate(req.query);
    
    if (error) {
      const errorMessage = error.details.map(detail => detail.message).join(', ');
      return res.status(400).json({
        success: false,
        message: 'Query validation error',
        errors: error.details.map(detail => ({
          field: detail.path.join('.'),
          message: detail.message
        }))
      });
    }

    next();
  };
};

export const validateParams = (schema) => {
  return (req, res, next) => {
    const { error } = schema.validate(req.params);
    
    if (error) {
      const errorMessage = error.details.map(detail => detail.message).join(', ');
      return res.status(400).json({
        success: false,
        message: 'Parameter validation error',
        errors: error.details.map(detail => ({
          field: detail.path.join('.'),
          message: detail.message
        }))
      });
    }

    next();
  };
};

// Common validation schemas
export const schemas = {
  login: Joi.object({
    username: Joi.string().min(3).max(50).required(),
    password: Joi.string().min(6).required(),
    rememberMe: Joi.boolean().optional()
  }),

  register: Joi.object({
    username: Joi.string().min(3).max(50).required(),
    email: Joi.string().email().required(),
    password: Joi.string().min(6).required(),
    name: Joi.string().min(1).max(100).required(),
    role: Joi.string().valid('professor', 'student', 'secretary', 'leader').required(),
    department: Joi.string().max(100).optional()
  }),

  changePassword: Joi.object({
    oldPassword: Joi.string().required(),
    newPassword: Joi.string().min(6).required()
  }),

  course: Joi.object({
    code: Joi.string().min(3).max(20).required(),
    name: Joi.string().min(1).max(200).required(),
    description: Joi.string().optional(),
    credits: Joi.number().integer().min(1).max(10).required(),
    semester: Joi.string().max(20).required(),
    year: Joi.number().integer().min(2020).max(2030).required(),
    capacity: Joi.number().integer().min(1).max(200).optional(),
    type: Joi.string().valid('lecture', 'lab', 'seminar', 'workshop', 'rotation').optional(),
    prerequisites: Joi.array().items(Joi.string()).optional(),
    tags: Joi.array().items(Joi.string()).optional(),
    schedule: Joi.object().optional(),
    resources: Joi.object().optional(),
    startDate: Joi.date().optional(),
    endDate: Joi.date().optional()
  }),

  updateCourse: Joi.object({
    name: Joi.string().min(1).max(200).optional(),
    description: Joi.string().optional(),
    credits: Joi.number().integer().min(1).max(10).optional(),
    capacity: Joi.number().integer().min(1).max(200).optional(),
    type: Joi.string().valid('lecture', 'lab', 'seminar', 'workshop', 'rotation').optional(),
    status: Joi.string().valid('draft', 'published', 'active', 'completed', 'cancelled').optional(),
    prerequisites: Joi.array().items(Joi.string()).optional(),
    tags: Joi.array().items(Joi.string()).optional(),
    schedule: Joi.object().optional(),
    resources: Joi.object().optional(),
    startDate: Joi.date().optional(),
    endDate: Joi.date().optional()
  }),

  uuid: Joi.object({
    id: Joi.string().uuid().required()
  }),

  pagination: Joi.object({
    page: Joi.number().integer().min(1).optional(),
    limit: Joi.number().integer().min(1).max(100).optional(),
    sort: Joi.string().optional(),
    order: Joi.string().valid('ASC', 'DESC').optional()
  })
};

export default {
  validate,
  validateQuery,
  validateParams,
  validateRequest,
  schemas
};