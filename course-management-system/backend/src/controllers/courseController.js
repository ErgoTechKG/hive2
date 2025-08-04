import { Course, User, CourseEnrollment } from '../models/index.js';
import { asyncHandler } from '../middleware/errorHandler.js';
import { Op } from 'sequelize';

// Get all courses with pagination and filtering
export const getCourses = asyncHandler(async (req, res) => {
  const { 
    page = 1, 
    limit = 10, 
    type, 
    status = 'published',
    semester,
    year,
    professorId,
    search,
    sort = 'createdAt',
    order = 'DESC'
  } = req.query;

  const offset = (page - 1) * limit;

  // Build where clause
  const where = {};

  if (type) {
    where.type = type;
  }

  if (status) {
    where.status = status;
  }

  if (semester) {
    where.semester = semester;
  }

  if (year) {
    where.year = parseInt(year);
  }

  if (professorId) {
    where.professorId = professorId;
  }

  if (search) {
    where[Op.or] = [
      { name: { [Op.iLike]: `%${search}%` } },
      { code: { [Op.iLike]: `%${search}%` } },
      { description: { [Op.iLike]: `%${search}%` } }
    ];
  }

  const { count, rows: courses } = await Course.findAndCountAll({
    where,
    include: [
      {
        model: User,
        as: 'professor',
        attributes: ['id', 'name', 'username', 'email']
      }
    ],
    limit: parseInt(limit),
    offset: parseInt(offset),
    order: [[sort, order.toUpperCase()]]
  });

  const totalPages = Math.ceil(count / limit);

  res.json({
    success: true,
    data: {
      courses,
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

// Get course by ID
export const getCourseById = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const course = await Course.findByPk(id, {
    include: [
      {
        model: User,
        as: 'professor',
        attributes: ['id', 'name', 'username', 'email', 'department']
      },
      {
        model: CourseEnrollment,
        as: 'enrollments',
        include: [
          {
            model: User,
            as: 'student',
            attributes: ['id', 'name', 'username', 'email']
          }
        ]
      }
    ]
  });

  if (!course) {
    return res.status(404).json({
      success: false,
      message: '课程不存在'
    });
  }

  res.json({
    success: true,
    data: { course }
  });
});

// Create new course
export const createCourse = asyncHandler(async (req, res) => {
  const courseData = {
    ...req.body,
    professorId: req.user.role === 'professor' ? req.user.id : req.body.professorId
  };

  // Check if course code already exists
  const existingCourse = await Course.findOne({
    where: { code: courseData.code }
  });

  if (existingCourse) {
    return res.status(409).json({
      success: false,
      message: '课程代码已存在'
    });
  }

  // Validate professor exists
  if (courseData.professorId !== req.user.id) {
    const professor = await User.findOne({
      where: { 
        id: courseData.professorId, 
        role: 'professor',
        isActive: true 
      }
    });

    if (!professor) {
      return res.status(400).json({
        success: false,
        message: '指定的教授不存在'
      });
    }
  }

  const course = await Course.create(courseData);

  // Fetch the complete course with professor info
  const completeCourse = await Course.findByPk(course.id, {
    include: [
      {
        model: User,
        as: 'professor',
        attributes: ['id', 'name', 'username', 'email', 'department']
      }
    ]
  });

  res.status(201).json({
    success: true,
    message: '课程创建成功',
    data: { course: completeCourse }
  });
});

// Update course
export const updateCourse = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const updateData = req.body;

  const course = await Course.findByPk(id);

  if (!course) {
    return res.status(404).json({
      success: false,
      message: '课程不存在'
    });
  }

  // Check authorization - only course professor, secretary, or leader can update
  if (req.user.role === 'professor' && course.professorId !== req.user.id) {
    return res.status(403).json({
      success: false,
      message: '只有课程教授可以修改该课程'
    });
  }

  // Check if code conflicts with other courses
  if (updateData.code && updateData.code !== course.code) {
    const conflictCourse = await Course.findOne({
      where: { 
        code: updateData.code,
        id: { [Op.ne]: id }
      }
    });

    if (conflictCourse) {
      return res.status(409).json({
        success: false,
        message: '课程代码已被其他课程使用'
      });
    }
  }

  await course.update(updateData);

  // Fetch updated course with professor info
  const updatedCourse = await Course.findByPk(id, {
    include: [
      {
        model: User,
        as: 'professor',
        attributes: ['id', 'name', 'username', 'email', 'department']
      }
    ]
  });

  res.json({
    success: true,
    message: '课程信息更新成功',
    data: { course: updatedCourse }
  });
});

// Delete course
export const deleteCourse = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const course = await Course.findByPk(id, {
    include: [
      {
        model: CourseEnrollment,
        as: 'enrollments'
      }
    ]
  });

  if (!course) {
    return res.status(404).json({
      success: false,
      message: '课程不存在'
    });
  }

  // Check authorization
  const canDelete = req.user.role === 'leader' || req.user.role === 'secretary' ||
                   (req.user.role === 'professor' && course.professorId === req.user.id);

  if (!canDelete) {
    return res.status(403).json({
      success: false,
      message: '没有权限删除该课程'
    });
  }

  // Check if course has enrollments
  if (course.enrollments && course.enrollments.length > 0) {
    return res.status(400).json({
      success: false,
      message: '课程有学生注册，无法删除'
    });
  }

  await course.destroy();

  res.json({
    success: true,
    message: '课程删除成功'
  });
});

// Enroll student in course
export const enrollStudent = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { studentId } = req.body;

  const course = await Course.findByPk(id);

  if (!course) {
    return res.status(404).json({
      success: false,
      message: '课程不存在'
    });
  }

  // Check if course is available for enrollment
  if (course.status !== 'published' && course.status !== 'active') {
    return res.status(400).json({
      success: false,
      message: '课程当前不接受注册'
    });
  }

  // Check capacity
  if (course.enrolled >= course.capacity) {
    return res.status(400).json({
      success: false,
      message: '课程已满员'
    });
  }

  // Verify student exists
  const student = await User.findOne({
    where: { 
      id: studentId || req.user.id, 
      role: 'student',
      isActive: true 
    }
  });

  if (!student) {
    return res.status(400).json({
      success: false,
      message: '学生不存在'
    });
  }

  // Check if already enrolled
  const existingEnrollment = await CourseEnrollment.findOne({
    where: {
      courseId: id,
      studentId: student.id
    }
  });

  if (existingEnrollment) {
    return res.status(409).json({
      success: false,
      message: '学生已注册该课程'
    });
  }

  // Create enrollment
  const enrollment = await CourseEnrollment.create({
    courseId: id,
    studentId: student.id
  });

  // Update course enrolled count
  await course.increment('enrolled');

  res.status(201).json({
    success: true,
    message: '课程注册成功',
    data: { enrollment }
  });
});

// Unenroll student from course
export const unenrollStudent = asyncHandler(async (req, res) => {
  const { id, studentId } = req.params;

  const enrollment = await CourseEnrollment.findOne({
    where: {
      courseId: id,
      studentId: studentId || req.user.id
    },
    include: [
      {
        model: Course,
        as: 'course'
      }
    ]
  });

  if (!enrollment) {
    return res.status(404).json({
      success: false,
      message: '注册记录不存在'
    });
  }

  await enrollment.destroy();

  // Update course enrolled count
  await Course.decrement('enrolled', { where: { id } });

  res.json({
    success: true,
    message: '课程退选成功'
  });
});

// Get course statistics
export const getCourseStats = asyncHandler(async (req, res) => {
  const typeStats = await Course.findAll({
    attributes: [
      'type',
      [Course.sequelize.fn('COUNT', Course.sequelize.col('id')), 'count']
    ],
    group: ['type'],
    raw: true
  });

  const statusStats = await Course.findAll({
    attributes: [
      'status',
      [Course.sequelize.fn('COUNT', Course.sequelize.col('id')), 'count']
    ],
    group: ['status'],
    raw: true
  });

  const totalCourses = await Course.count();
  const totalEnrollments = await CourseEnrollment.count();

  res.json({
    success: true,
    data: {
      typeStats,
      statusStats,
      totalCourses,
      totalEnrollments
    }
  });
});

export default {
  getCourses,
  getCourseById,
  createCourse,
  updateCourse,
  deleteCourse,
  enrollStudent,
  unenrollStudent,
  getCourseStats
};