import { User } from '../models/index.js';
import { generateAccessToken, generateRefreshToken, verifyRefreshToken } from '../utils/jwt.js';
import { asyncHandler } from '../middleware/errorHandler.js';

// Login user
export const login = asyncHandler(async (req, res) => {
  const { username, password, rememberMe = false } = req.body;

  // Find user by username
  const user = await User.findOne({ 
    where: { username },
    attributes: { include: ['password'] }
  });

  if (!user) {
    return res.status(401).json({
      success: false,
      message: '用户名或密码错误'
    });
  }

  // Check if user is active
  if (!user.isActive) {
    return res.status(401).json({
      success: false,
      message: '账户已被禁用'
    });
  }

  // Validate password
  const isValidPassword = await user.validatePassword(password);
  if (!isValidPassword) {
    return res.status(401).json({
      success: false,
      message: '用户名或密码错误'
    });
  }

  // Generate tokens
  const payload = {
    id: user.id,
    username: user.username,
    role: user.role
  };

  const accessToken = generateAccessToken(payload);
  const refreshToken = generateRefreshToken(payload);

  // Update user's last login and refresh token
  await user.update({
    lastLogin: new Date(),
    refreshToken: rememberMe ? refreshToken : null
  });

  // Remove sensitive information
  const userResponse = user.toJSON();

  res.json({
    success: true,
    message: '登录成功',
    data: {
      user: userResponse,
      token: accessToken,
      ...(rememberMe && { refreshToken })
    }
  });
});

// Logout user
export const logout = asyncHandler(async (req, res) => {
  const userId = req.user.id;

  // Clear refresh token
  await User.update(
    { refreshToken: null },
    { where: { id: userId } }
  );

  res.json({
    success: true,
    message: '已退出登录'
  });
});

// Get current user
export const getCurrentUser = asyncHandler(async (req, res) => {
  const user = await User.findByPk(req.user.id, {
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

// Refresh access token
export const refreshToken = asyncHandler(async (req, res) => {
  const { refreshToken } = req.body;

  if (!refreshToken) {
    return res.status(401).json({
      success: false,
      message: 'Refresh token is required'
    });
  }

  try {
    // Verify refresh token
    const decoded = verifyRefreshToken(refreshToken);

    // Find user and verify refresh token matches
    const user = await User.findOne({
      where: {
        id: decoded.id,
        refreshToken,
        isActive: true
      }
    });

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid refresh token'
      });
    }

    // Generate new access token
    const payload = {
      id: user.id,
      username: user.username,
      role: user.role
    };

    const newAccessToken = generateAccessToken(payload);

    res.json({
      success: true,
      data: {
        token: newAccessToken
      }
    });
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: 'Invalid or expired refresh token'
    });
  }
});

// Change password
export const changePassword = asyncHandler(async (req, res) => {
  const { oldPassword, newPassword } = req.body;
  const userId = req.user.id;

  // Find user with password
  const user = await User.findByPk(userId, {
    attributes: { include: ['password'] }
  });

  if (!user) {
    return res.status(404).json({
      success: false,
      message: '用户不存在'
    });
  }

  // Validate old password
  const isValidPassword = await user.validatePassword(oldPassword);
  if (!isValidPassword) {
    return res.status(400).json({
      success: false,
      message: '当前密码错误'
    });
  }

  // Update password
  await user.update({ password: newPassword });

  res.json({
    success: true,
    message: '密码修改成功'
  });
});

export default {
  login,
  logout,
  getCurrentUser,
  refreshToken,
  changePassword
};