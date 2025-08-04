import { User } from '../models/index.js';
import { asyncHandler } from '../middleware/errorHandler.js';
import { Op } from 'sequelize';

// Get all users with pagination and filtering
export const getUsers = asyncHandler(async (req, res) => {
  const { 
    page = 1, 
    limit = 10, 
    role, 
    department, 
    search,
    sort = 'createdAt',
    order = 'DESC'
  } = req.query;

  const offset = (page - 1) * limit;

  // Build where clause
  const where = { isActive: true };

  if (role) {
    where.role = role;
  }

  if (department) {
    where.department = department;
  }

  if (search) {
    where[Op.or] = [
      { name: { [Op.iLike]: `%${search}%` } },
      { username: { [Op.iLike]: `%${search}%` } },
      { email: { [Op.iLike]: `%${search}%` } }
    ];
  }

  const { count, rows: users } = await User.findAndCountAll({
    where,
    attributes: { exclude: ['password', 'refreshToken'] },
    limit: parseInt(limit),
    offset: parseInt(offset),
    order: [[sort, order.toUpperCase()]]
  });

  const totalPages = Math.ceil(count / limit);

  res.json({
    success: true,
    data: {
      users,
      pagination: {
        currentPage: parseInt(page),
        totalPages,
        totalItems: count,
        itemsPerPage: parseInt(limit),
        hasNextPage: page < totalPages,
        hasPrevPage: page > 1
      }
    }
  });
});

// Get user by ID
export const getUserById = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const user = await User.findByPk(id, {
    attributes: { exclude: ['password', 'refreshToken'] }
  });

  if (!user) {
    return res.status(404).json({
      success: false,
      message: '用户不存在'
    });
  }

  res.json({
    success: true,
    data: { user }
  });
});

// Create new user (admin only)
export const createUser = asyncHandler(async (req, res) => {
  const userData = req.body;

  // Check if username or email already exists
  const existingUser = await User.findOne({
    where: {
      [Op.or]: [
        { username: userData.username },
        { email: userData.email }
      ]
    }
  });

  if (existingUser) {
    return res.status(409).json({
      success: false,
      message: '用户名或邮箱已存在'
    });
  }

  // Set default permissions based on role
  const rolePermissions = {
    professor: ['course.create', 'course.edit', 'student.view', 'grade.edit'],
    student: ['course.view', 'assignment.submit', 'grade.view'],
    secretary: ['course.manage', 'data.export', 'user.manage', 'system.admin'],
    leader: ['all']
  };

  userData.permissions = rolePermissions[userData.role] || [];

  const user = await User.create(userData);

  res.status(201).json({
    success: true,
    message: '用户创建成功',
    data: { user }
  });
});

// Update user
export const updateUser = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const updateData = req.body;

  // Remove sensitive fields that shouldn't be updated via this endpoint
  delete updateData.password;
  delete updateData.refreshToken;
  delete updateData.id;

  const user = await User.findByPk(id);

  if (!user) {
    return res.status(404).json({
      success: false,
      message: '用户不存在'
    });
  }

  // Check if username or email conflicts with other users
  if (updateData.username || updateData.email) {
    const conflictWhere = {
      id: { [Op.ne]: id }
    };

    if (updateData.username) {
      conflictWhere.username = updateData.username;
    }

    if (updateData.email) {
      conflictWhere.email = updateData.email;
    }

    const conflictUser = await User.findOne({ where: conflictWhere });
    if (conflictUser) {
      return res.status(409).json({
        success: false,
        message: '用户名或邮箱已被其他用户使用'
      });
    }
  }

  await user.update(updateData);

  res.json({
    success: true,
    message: '用户信息更新成功',
    data: { user }
  });
});

// Deactivate user (soft delete)
export const deactivateUser = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const user = await User.findByPk(id);

  if (!user) {
    return res.status(404).json({
      success: false,
      message: '用户不存在'
    });
  }

  await user.update({ isActive: false, refreshToken: null });

  res.json({
    success: true,
    message: '用户已禁用'
  });
});

// Reactivate user
export const reactivateUser = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const user = await User.findByPk(id);

  if (!user) {
    return res.status(404).json({
      success: false,
      message: '用户不存在'
    });
  }

  await user.update({ isActive: true });

  res.json({
    success: true,
    message: '用户已启用'
  });
});

// Get user statistics
export const getUserStats = asyncHandler(async (req, res) => {
  const stats = await User.findAll({
    attributes: [
      'role',
      [User.sequelize.fn('COUNT', User.sequelize.col('id')), 'count']
    ],
    where: { isActive: true },
    group: ['role'],
    raw: true
  });

  const totalUsers = await User.count({ where: { isActive: true } });
  const totalInactive = await User.count({ where: { isActive: false } });

  res.json({
    success: true,
    data: {
      roleStats: stats,
      totalUsers,
      totalInactive
    }
  });
});

export default {
  getUsers,
  getUserById,
  createUser,
  updateUser,
  deactivateUser,
  reactivateUser,
  getUserStats
};