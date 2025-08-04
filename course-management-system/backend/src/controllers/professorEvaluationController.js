import { 
  ComprehensiveEvaluation,
  EvaluationDimension,
  EvaluationMaterial,
  EvaluationScore,
  ExpertAssignment,
  Course,
  User
} from '../models/index.js';
import { asyncHandler } from '../middleware/errorHandler.js';
import { Op } from 'sequelize';

// 教授/专家获取分配给自己的评测任务
export const getAssignedEvaluations = asyncHandler(async (req, res) => {
  const {
    page = 1,
    limit = 10,
    status,
    courseId,
    studentId
  } = req.query;

  const offset = (page - 1) * limit;
  const where = { expertId: req.user.id };

  if (status) where.status = status;

  const { count, rows: assignments } = await ExpertAssignment.findAndCountAll({
    where,
    include: [
      {
        model: ComprehensiveEvaluation,
        as: 'evaluation',
        where: courseId ? { courseId } : {},
        include: [
          {
            model: Course,
            as: 'course',
            attributes: ['id', 'name', 'code']
          },
          {
            model: User,
            as: 'student',
            where: studentId ? { id: studentId } : {},
            attributes: ['id', 'name', 'username', 'email', 'department']
          },
          {
            model: EvaluationDimension,
            as: 'dimensions',
            include: [
              {
                model: EvaluationMaterial,
                as: 'materials',
                where: { status: 'submitted' },
                required: false
              }
            ]
          }
        ]
      }
    ],
    limit: parseInt(limit),
    offset: parseInt(offset),
    order: [['assignedAt', 'DESC']]
  });

  const totalPages = Math.ceil(count / limit);

  res.json({
    success: true,
    data: {
      assignments,
      pagination: {
        currentPage: parseInt(page),
        totalPages,
        totalItems: count,
        itemsPerPage: parseInt(limit)
      }
    }
  });
});

// 获取单个学生的详细评测信息
export const getStudentEvaluationDetail = asyncHandler(async (req, res) => {
  const { evaluationId, studentId } = req.params;

  // 验证专家权限
  const assignment = await ExpertAssignment.findOne({
    where: {
      evaluationId,
      expertId: req.user.id,
      studentId
    }
  });

  if (!assignment) {
    return res.status(403).json({
      success: false,
      message: '您没有权限查看此学生的评测信息'
    });
  }

  const evaluation = await ComprehensiveEvaluation.findByPk(evaluationId, {
    include: [
      {
        model: Course,
        as: 'course',
        attributes: ['id', 'name', 'code', 'description']
      },
      {
        model: User,
        as: 'student',
        attributes: ['id', 'name', 'username', 'email', 'department', 'avatar']
      },
      {
        model: EvaluationDimension,
        as: 'dimensions',
        where: {
          dimension: { [Op.in]: assignment.dimensions }
        },
        include: [
          {
            model: EvaluationMaterial,
            as: 'materials',
            where: { studentId },
            required: false,
            include: [
              {
                model: User,
                as: 'reviewer',
                attributes: ['id', 'name'],
                required: false
              }
            ]
          },
          {
            model: EvaluationScore,
            as: 'scores',
            where: { 
              expertId: req.user.id,
              studentId 
            },
            required: false
          }
        ]
      }
    ]
  });

  if (!evaluation) {
    return res.status(404).json({
      success: false,
      message: '评测记录不存在'
    });
  }

  res.json({
    success: true,
    data: { 
      evaluation,
      assignment
    }
  });
});

// 提交评分
export const submitScore = asyncHandler(async (req, res) => {
  const { evaluationId, dimensionId, studentId } = req.params;
  const { scores, totalScore, grade, comments, suggestions } = req.body;

  // 验证专家权限
  const assignment = await ExpertAssignment.findOne({
    where: {
      evaluationId,
      expertId: req.user.id,
      studentId
    }
  });

  if (!assignment) {
    return res.status(403).json({
      success: false,
      message: '您没有权限为此学生评分'
    });
  }

  // 验证维度权限
  if (!assignment.dimensions.includes(dimensionId)) {
    return res.status(403).json({
      success: false,
      message: '您没有权限为此维度评分'
    });
  }

  // 检查是否已存在评分
  let evaluationScore = await EvaluationScore.findOne({
    where: {
      evaluationId,
      dimensionId,
      expertId: req.user.id,
      studentId
    }
  });

  const scoreData = {
    scores,
    totalScore,
    grade,
    comments,
    suggestions,
    status: 'submitted',
    scoredAt: new Date(),
    submittedAt: new Date()
  };

  if (evaluationScore) {
    // 更新现有评分
    await evaluationScore.update(scoreData);
  } else {
    // 创建新评分
    evaluationScore = await EvaluationScore.create({
      evaluationId,
      dimensionId,
      expertId: req.user.id,
      studentId,
      ...scoreData
    });
  }

  // 检查是否完成了所有维度的评分
  const allScores = await EvaluationScore.findAll({
    where: {
      evaluationId,
      expertId: req.user.id,
      studentId,
      status: 'submitted'
    }
  });

  const assignedDimensions = assignment.dimensions.length;
  const completedScores = allScores.length;

  // 如果完成了所有维度的评分，更新分配状态
  if (completedScores === assignedDimensions) {
    await assignment.update({
      status: 'completed',
      completedAt: new Date()
    });
  }

  res.json({
    success: true,
    message: '评分提交成功',
    data: { 
      score: evaluationScore,
      progress: {
        completed: completedScores,
        total: assignedDimensions,
        isComplete: completedScores === assignedDimensions
      }
    }
  });
});

// 获取评分标准和参考
export const getEvaluationCriteria = asyncHandler(async (req, res) => {
  const { dimensionId } = req.params;

  const dimension = await EvaluationDimension.findByPk(dimensionId);

  if (!dimension) {
    return res.status(404).json({
      success: false,
      message: '评测维度不存在'
    });
  }

  // 获取该维度的通用评分标准
  const criteria = {
    moral: {
      name: '思想品德',
      description: '评估学生的思想品德表现',
      rubric: {
        '优秀(90-100)': ['思想积极向上，品德高尚', '积极参与社会实践活动', '具有强烈的社会责任感'],
        '良好(80-89)': ['思想品德良好', '能够参与社会活动', '有一定的社会责任感'],
        '合格(60-79)': ['思想品德基本合格', '偶尔参与社会活动', '基本的道德素养'],
        '不合格(0-59)': ['思想品德有问题', '缺乏社会责任感', '道德素养不足']
      }
    },
    academic: {
      name: '学业表现',
      description: '评估学生的学术成就和学习能力',
      rubric: {
        '优秀(90-100)': ['学术成绩优异', '具有创新思维', '积极参与学术活动'],
        '良好(80-89)': ['学术成绩良好', '有一定学术能力', '参与学术活动'],
        '合格(60-79)': ['学术成绩合格', '基本学术能力', '偶尔参与学术活动'],
        '不合格(0-59)': ['学术成绩不合格', '学术能力不足', '缺乏学术参与']
      }
    },
    innovation: {
      name: '创新能力',
      description: '评估学生的创新思维和实践能力',
      rubric: {
        '优秀(90-100)': ['创新思维突出', '有重要创新成果', '积极参与创新项目'],
        '良好(80-89)': ['有创新意识', '有一定创新成果', '参与创新活动'],
        '合格(60-79)': ['基本创新意识', '偶有创新想法', '较少参与创新'],
        '不合格(0-59)': ['缺乏创新意识', '无创新成果', '不参与创新活动']
      }
    }
  };

  res.json({
    success: true,
    data: {
      dimension,
      criteria: criteria[dimension.dimension] || {
        name: dimension.dimensionName,
        description: dimension.description,
        criteria: dimension.criteria
      }
    }
  });
});

// 获取专家评分统计
export const getExpertScoreStats = asyncHandler(async (req, res) => {
  const { courseId, academicYear, semester } = req.query;

  // 构建查询条件
  const whereClause = { expertId: req.user.id };
  const evaluationWhere = {};
  
  if (courseId) evaluationWhere.courseId = courseId;
  if (academicYear) evaluationWhere.academicYear = academicYear;
  if (semester) evaluationWhere.semester = semester;

  // 获取评分统计
  const scoreStats = await EvaluationScore.findAll({
    attributes: [
      'grade',
      [EvaluationScore.sequelize.fn('COUNT', EvaluationScore.sequelize.col('EvaluationScore.id')), 'count']
    ],
    where: whereClause,
    include: [
      {
        model: ComprehensiveEvaluation,
        as: 'evaluation',
        where: evaluationWhere,
        attributes: []
      }
    ],
    group: ['grade'],
    raw: true
  });

  // 获取分配任务统计
  const assignmentStats = await ExpertAssignment.findAll({
    attributes: [
      'status',
      [ExpertAssignment.sequelize.fn('COUNT', ExpertAssignment.sequelize.col('ExpertAssignment.id')), 'count']
    ],
    where: { expertId: req.user.id },
    include: [
      {
        model: ComprehensiveEvaluation,
        as: 'evaluation',
        where: evaluationWhere,
        attributes: []
      }
    ],
    group: ['status'],
    raw: true
  });

  // 计算平均分
  const avgScore = await EvaluationScore.findOne({
    attributes: [
      [EvaluationScore.sequelize.fn('AVG', EvaluationScore.sequelize.col('totalScore')), 'avgScore']
    ],
    where: { 
      ...whereClause,
      totalScore: { [Op.ne]: null }
    },
    include: [
      {
        model: ComprehensiveEvaluation,
        as: 'evaluation',
        where: evaluationWhere,
        attributes: []
      }
    ],
    raw: true
  });

  res.json({
    success: true,
    data: {
      scoreStats,
      assignmentStats,
      averageScore: parseFloat(avgScore?.avgScore || 0).toFixed(2)
    }
  });
});

// 批量评分
export const batchSubmitScores = asyncHandler(async (req, res) => {
  const { scores } = req.body; // scores: [{ evaluationId, dimensionId, studentId, ...scoreData }]

  if (!Array.isArray(scores) || scores.length === 0) {
    return res.status(400).json({
      success: false,
      message: '评分数据不能为空'
    });
  }

  const results = [];
  const errors = [];

  for (const scoreData of scores) {
    try {
      const { evaluationId, dimensionId, studentId, ...data } = scoreData;

      // 验证专家权限
      const assignment = await ExpertAssignment.findOne({
        where: {
          evaluationId,
          expertId: req.user.id,
          studentId
        }
      });

      if (!assignment || !assignment.dimensions.includes(dimensionId)) {
        errors.push({
          evaluationId,
          dimensionId,
          studentId,
          error: '没有权限评分'
        });
        continue;
      }

      // 创建或更新评分
      const [evaluationScore, created] = await EvaluationScore.upsert({
        evaluationId,
        dimensionId,
        expertId: req.user.id,
        studentId,
        ...data,
        status: 'submitted',
        scoredAt: new Date(),
        submittedAt: new Date()
      });

      results.push({
        evaluationId,
        dimensionId,
        studentId,
        scoreId: evaluationScore.id,
        created
      });

    } catch (error) {
      errors.push({
        evaluationId: scoreData.evaluationId,
        dimensionId: scoreData.dimensionId,
        studentId: scoreData.studentId,
        error: error.message
      });
    }
  }

  res.json({
    success: true,
    message: `批量评分完成，成功${results.length}条，失败${errors.length}条`,
    data: {
      success: results,
      errors
    }
  });
});

export default {
  getAssignedEvaluations,
  getStudentEvaluationDetail,
  submitScore,
  getEvaluationCriteria,
  getExpertScoreStats,
  batchSubmitScores
};