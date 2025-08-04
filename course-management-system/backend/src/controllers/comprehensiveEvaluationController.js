import { 
  ComprehensiveEvaluation,
  EvaluationDimension,
  EvaluationMaterial,
  EvaluationScore,
  EvaluationAppeal,
  ExpertAssignment,
  Course,
  User
} from '../models/index.js';
import { asyncHandler } from '../middleware/errorHandler.js';
import { Op } from 'sequelize';

// 创建综合测评
export const createComprehensiveEvaluation = asyncHandler(async (req, res) => {
  const { courseId, studentId, academicYear, semester, weights } = req.body;

  // 检查权限
  if (req.user.role !== 'secretary' && req.user.role !== 'leader') {
    return res.status(403).json({
      success: false,
      message: '只有教务秘书或领导可以创建综合测评'
    });
  }

  // 检查课程是否存在
  const course = await Course.findByPk(courseId);
  if (!course) {
    return res.status(404).json({
      success: false,
      message: '课程不存在'
    });
  }

  // 检查学生是否存在
  const student = await User.findOne({
    where: { id: studentId, role: 'student', isActive: true }
  });
  if (!student) {
    return res.status(404).json({
      success: false,
      message: '学生不存在'
    });
  }

  // 检查是否已存在相同的综合测评
  const existingEvaluation = await ComprehensiveEvaluation.findOne({
    where: {
      courseId,
      studentId,
      academicYear,
      semester
    }
  });

  if (existingEvaluation) {
    return res.status(409).json({
      success: false,
      message: '该学生在此学期已存在综合测评记录'
    });
  }

  // 创建综合测评
  const evaluation = await ComprehensiveEvaluation.create({
    courseId,
    studentId,
    academicYear,
    semester,
    weights: weights || {
      moral: 0.3,
      academic: 0.5,
      innovation: 0.2
    }
  });

  // 创建默认评测维度
  const defaultDimensions = [
    {
      evaluationId: evaluation.id,
      dimension: 'moral',
      dimensionName: '思想品德',
      weight: weights?.moral || 0.3,
      sortOrder: 1,
      required: true
    },
    {
      evaluationId: evaluation.id,
      dimension: 'academic',
      dimensionName: '学业表现',
      weight: weights?.academic || 0.5,
      sortOrder: 2,
      required: true
    },
    {
      evaluationId: evaluation.id,
      dimension: 'innovation',
      dimensionName: '创新能力',
      weight: weights?.innovation || 0.2,
      sortOrder: 3,
      required: true
    }
  ];

  await EvaluationDimension.bulkCreate(defaultDimensions);

  // 获取完整的评测信息
  const completeEvaluation = await ComprehensiveEvaluation.findByPk(evaluation.id, {
    include: [
      {
        model: Course,
        as: 'course',
        attributes: ['id', 'name', 'code']
      },
      {
        model: User,
        as: 'student',
        attributes: ['id', 'name', 'username', 'email']
      },
      {
        model: EvaluationDimension,
        as: 'dimensions'
      }
    ]
  });

  res.status(201).json({
    success: true,
    message: '综合测评创建成功',
    data: { evaluation: completeEvaluation }
  });
});

// 获取综合测评列表
export const getComprehensiveEvaluations = asyncHandler(async (req, res) => {
  const {
    page = 1,
    limit = 10,
    courseId,
    studentId,
    status,
    academicYear,
    semester,
    search
  } = req.query;

  const offset = (page - 1) * limit;
  const where = {};

  // 根据用户角色过滤数据
  if (req.user.role === 'student') {
    where.studentId = req.user.id;
  } else if (req.user.role === 'professor') {
    // 教授只能查看自己课程的评测
    const professorCourses = await Course.findAll({
      where: { professorId: req.user.id },
      attributes: ['id']
    });
    const courseIds = professorCourses.map(c => c.id);
    where.courseId = { [Op.in]: courseIds };
  }

  if (courseId) where.courseId = courseId;
  if (studentId && req.user.role !== 'student') where.studentId = studentId;
  if (status) where.status = status;
  if (academicYear) where.academicYear = academicYear;
  if (semester) where.semester = semester;

  if (search) {
    // 通过学生姓名或课程名称搜索
    where[Op.or] = [
      { '$student.name$': { [Op.iLike]: `%${search}%` } },
      { '$course.name$': { [Op.iLike]: `%${search}%` } }
    ];
  }

  const { count, rows: evaluations } = await ComprehensiveEvaluation.findAndCountAll({
    where,
    include: [
      {
        model: Course,
        as: 'course',
        attributes: ['id', 'name', 'code'],
        include: [
          {
            model: User,
            as: 'professor',
            attributes: ['id', 'name']
          }
        ]
      },
      {
        model: User,
        as: 'student',
        attributes: ['id', 'name', 'username', 'email']
      },
      {
        model: EvaluationDimension,
        as: 'dimensions'
      }
    ],
    limit: parseInt(limit),
    offset: parseInt(offset),
    order: [['createdAt', 'DESC']]
  });

  const totalPages = Math.ceil(count / limit);

  res.json({
    success: true,
    data: {
      evaluations,
      pagination: {
        currentPage: parseInt(page),
        totalPages,
        totalItems: count,
        itemsPerPage: parseInt(limit)
      }
    }
  });
});

// 获取单个综合测评详情
export const getComprehensiveEvaluationById = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const evaluation = await ComprehensiveEvaluation.findByPk(id, {
    include: [
      {
        model: Course,
        as: 'course',
        include: [
          {
            model: User,
            as: 'professor',
            attributes: ['id', 'name', 'email']
          }
        ]
      },
      {
        model: User,
        as: 'student',
        attributes: ['id', 'name', 'username', 'email', 'department']
      },
      {
        model: EvaluationDimension,
        as: 'dimensions',
        include: [
          {
            model: EvaluationMaterial,
            as: 'materials'
          },
          {
            model: EvaluationScore,
            as: 'scores',
            include: [
              {
                model: User,
                as: 'expert',
                attributes: ['id', 'name']
              }
            ]
          }
        ]
      },
      {
        model: EvaluationAppeal,
        as: 'appeals'
      },
      {
        model: ExpertAssignment,
        as: 'expertAssignments',
        include: [
          {
            model: User,
            as: 'expert',
            attributes: ['id', 'name', 'email']
          }
        ]
      }
    ]
  });

  if (!evaluation) {
    return res.status(404).json({
      success: false,
      message: '综合测评记录不存在'
    });
  }

  // 权限检查
  const canView = 
    req.user.role === 'leader' ||
    req.user.role === 'secretary' ||
    (req.user.role === 'professor' && evaluation.course.professorId === req.user.id) ||
    (req.user.role === 'student' && evaluation.studentId === req.user.id) ||
    // 专家可以查看分配给自己的评测
    await ExpertAssignment.findOne({
      where: { evaluationId: id, expertId: req.user.id }
    });

  if (!canView) {
    return res.status(403).json({
      success: false,
      message: '没有权限查看此综合测评'
    });
  }

  res.json({
    success: true,
    data: { evaluation }
  });
});

// 更新综合测评
export const updateComprehensiveEvaluation = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const updateData = req.body;

  const evaluation = await ComprehensiveEvaluation.findByPk(id);

  if (!evaluation) {
    return res.status(404).json({
      success: false,
      message: '综合测评记录不存在'
    });
  }

  // 权限检查
  if (req.user.role !== 'secretary' && req.user.role !== 'leader') {
    return res.status(403).json({
      success: false,
      message: '只有教务秘书或领导可以修改综合测评'
    });
  }

  // 不允许修改已完成的评测
  if (evaluation.status === 'completed') {
    return res.status(400).json({
      success: false,
      message: '已完成的综合测评不能修改'
    });
  }

  await evaluation.update(updateData);

  const updatedEvaluation = await ComprehensiveEvaluation.findByPk(id, {
    include: [
      {
        model: Course,
        as: 'course'
      },
      {
        model: User,
        as: 'student',
        attributes: ['id', 'name', 'username', 'email']
      },
      {
        model: EvaluationDimension,
        as: 'dimensions'
      }
    ]
  });

  res.json({
    success: true,
    message: '综合测评更新成功',
    data: { evaluation: updatedEvaluation }
  });
});

// 计算最终成绩
export const calculateFinalScore = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const evaluation = await ComprehensiveEvaluation.findByPk(id, {
    include: [
      {
        model: EvaluationDimension,
        as: 'dimensions',
        include: [
          {
            model: EvaluationScore,
            as: 'scores',
            where: { status: 'finalized', isValid: true },
            required: false
          }
        ]
      }
    ]
  });

  if (!evaluation) {
    return res.status(404).json({
      success: false,
      message: '综合测评记录不存在'
    });
  }

  // 权限检查
  if (req.user.role !== 'secretary' && req.user.role !== 'leader') {
    return res.status(403).json({
      success: false,
      message: '只有教务秘书或领导可以计算最终成绩'
    });
  }

  let totalScore = 0;
  let totalWeight = 0;

  // 计算各维度加权平均分
  for (const dimension of evaluation.dimensions) {
    if (dimension.scores && dimension.scores.length > 0) {
      // 计算该维度的平均分
      const validScores = dimension.scores.filter(score => score.totalScore !== null);
      if (validScores.length > 0) {
        const avgScore = validScores.reduce((sum, score) => sum + parseFloat(score.totalScore), 0) / validScores.length;
        totalScore += avgScore * dimension.weight;
        totalWeight += dimension.weight;
      }
    }
  }

  if (totalWeight === 0) {
    return res.status(400).json({
      success: false,
      message: '暂无有效评分，无法计算最终成绩'
    });
  }

  const finalScore = Math.round((totalScore / totalWeight) * 100) / 100;

  // 确定等级
  let finalGrade;
  if (finalScore >= 90) finalGrade = '优秀';
  else if (finalScore >= 80) finalGrade = '良好';
  else if (finalScore >= 60) finalGrade = '合格';
  else finalGrade = '不合格';

  // 更新评测记录
  await evaluation.update({
    finalScore,
    finalGrade,
    status: 'completed',
    completedAt: new Date()
  });

  res.json({
    success: true,
    message: '最终成绩计算完成',
    data: {
      finalScore,
      finalGrade,
      evaluation: await ComprehensiveEvaluation.findByPk(id, {
        include: [
          {
            model: Course,
            as: 'course'
          },
          {
            model: User,
            as: 'student',
            attributes: ['id', 'name']
          }
        ]
      })
    }
  });
});

// 获取统计数据
export const getComprehensiveEvaluationStats = asyncHandler(async (req, res) => {
  const { courseId, academicYear, semester } = req.query;

  const where = {};
  if (courseId) where.courseId = courseId;
  if (academicYear) where.academicYear = academicYear;
  if (semester) where.semester = semester;

  // 状态统计
  const statusStats = await ComprehensiveEvaluation.findAll({
    attributes: [
      'status',
      [ComprehensiveEvaluation.sequelize.fn('COUNT', ComprehensiveEvaluation.sequelize.col('id')), 'count']
    ],
    where,
    group: ['status'],
    raw: true
  });

  // 等级统计
  const gradeStats = await ComprehensiveEvaluation.findAll({
    attributes: [
      'finalGrade',
      [ComprehensiveEvaluation.sequelize.fn('COUNT', ComprehensiveEvaluation.sequelize.col('id')), 'count']
    ],
    where: { ...where, finalGrade: { [Op.ne]: null } },
    group: ['finalGrade'],
    raw: true
  });

  // 分数分布
  const scoreDistribution = await ComprehensiveEvaluation.findAll({
    attributes: ['finalScore'],
    where: { ...where, finalScore: { [Op.ne]: null } },
    raw: true
  });

  const totalEvaluations = await ComprehensiveEvaluation.count({ where });

  res.json({
    success: true,
    data: {
      statusStats,
      gradeStats,
      scoreDistribution,
      totalEvaluations
    }
  });
});

export default {
  createComprehensiveEvaluation,
  getComprehensiveEvaluations,
  getComprehensiveEvaluationById,
  updateComprehensiveEvaluation,
  calculateFinalScore,
  getComprehensiveEvaluationStats
};