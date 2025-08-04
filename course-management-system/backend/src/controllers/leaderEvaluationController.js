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

// 公平性监控
export const monitorFairness = asyncHandler(async (req, res) => {
  const { courseId, academicYear, semester, expertId } = req.query;

  // 构建查询条件
  const evaluationWhere = {};
  if (courseId) evaluationWhere.courseId = courseId;
  if (academicYear) evaluationWhere.academicYear = academicYear;
  if (semester) evaluationWhere.semester = semester;

  const scoreWhere = {};
  if (expertId) scoreWhere.expertId = expertId;

  // 1. 专家评分分布分析
  const expertScoreDistribution = await EvaluationScore.findAll({
    attributes: [
      'expertId',
      [EvaluationScore.sequelize.fn('AVG', EvaluationScore.sequelize.col('totalScore')), 'avgScore'],
      [EvaluationScore.sequelize.fn('STDDEV', EvaluationScore.sequelize.col('totalScore')), 'stdDev'],
      [EvaluationScore.sequelize.fn('COUNT', EvaluationScore.sequelize.col('EvaluationScore.id')), 'scoreCount']
    ],
    where: { 
      ...scoreWhere,
      totalScore: { [Op.ne]: null }
    },
    include: [
      {
        model: ComprehensiveEvaluation,
        as: 'evaluation',
        where: evaluationWhere,
        attributes: []
      },
      {
        model: User,
        as: 'expert',
        attributes: ['id', 'name', 'department']
      }
    ],
    group: ['expertId', 'expert.id', 'expert.name', 'expert.department'],
    raw: false
  });

  // 2. 成绩等级分布分析
  const gradeDistribution = await ComprehensiveEvaluation.findAll({
    attributes: [
      'finalGrade',
      [ComprehensiveEvaluation.sequelize.fn('COUNT', ComprehensiveEvaluation.sequelize.col('id')), 'count']
    ],
    where: { 
      ...evaluationWhere,
      finalGrade: { [Op.ne]: null }
    },
    group: ['finalGrade'],
    raw: true
  });

  // 3. 维度间相关性分析
  const dimensionCorrelation = await EvaluationScore.findAll({
    attributes: [
      'dimensionId',
      [EvaluationScore.sequelize.fn('AVG', EvaluationScore.sequelize.col('totalScore')), 'avgScore'],
      [EvaluationScore.sequelize.fn('COUNT', EvaluationScore.sequelize.col('EvaluationScore.id')), 'scoreCount']
    ],
    where: {
      totalScore: { [Op.ne]: null }
    },
    include: [
      {
        model: ComprehensiveEvaluation,
        as: 'evaluation',
        where: evaluationWhere,
        attributes: []
      },
      {
        model: EvaluationDimension,
        as: 'dimension',
        attributes: ['dimension', 'dimensionName']
      }
    ],
    group: ['dimensionId', 'dimension.id', 'dimension.dimension', 'dimension.dimensionName'],
    raw: false
  });

  // 4. 异常评分检测
  const outlierScores = await EvaluationScore.findAll({
    where: {
      totalScore: { [Op.ne]: null }
    },
    include: [
      {
        model: ComprehensiveEvaluation,
        as: 'evaluation',
        where: evaluationWhere,
        include: [
          {
            model: User,
            as: 'student',
            attributes: ['id', 'name', 'username']
          },
          {
            model: Course,
            as: 'course',
            attributes: ['id', 'name', 'code']
          }
        ]
      },
      {
        model: User,
        as: 'expert',
        attributes: ['id', 'name', 'department']
      },
      {
        model: EvaluationDimension,
        as: 'dimension',
        attributes: ['dimension', 'dimensionName']
      }
    ],
    order: [['totalScore', 'DESC']]
  });

  // 计算异常值（使用IQR方法）
  const scores = outlierScores.map(s => parseFloat(s.totalScore)).sort((a, b) => a - b);
  const q1 = scores[Math.floor(scores.length * 0.25)];
  const q3 = scores[Math.floor(scores.length * 0.75)];
  const iqr = q3 - q1;
  const lowerBound = q1 - 1.5 * iqr;
  const upperBound = q3 + 1.5 * iqr;

  const outliers = outlierScores.filter(score => {
    const s = parseFloat(score.totalScore);
    return s < lowerBound || s > upperBound;
  });

  // 5. 申诉趋势分析
  const appealTrends = await EvaluationAppeal.findAll({
    attributes: [
      'appealType',
      [EvaluationAppeal.sequelize.fn('COUNT', EvaluationAppeal.sequelize.col('EvaluationAppeal.id')), 'count']
    ],
    include: [
      {
        model: ComprehensiveEvaluation,
        as: 'evaluation',
        where: evaluationWhere,
        attributes: []
      }
    ],
    group: ['appealType'],
    raw: true
  });

  res.json({
    success: true,
    data: {
      expertScoreDistribution: expertScoreDistribution.map(item => ({
        expert: item.expert,
        avgScore: parseFloat(item.dataValues.avgScore || 0).toFixed(2),
        stdDev: parseFloat(item.dataValues.stdDev || 0).toFixed(2),
        scoreCount: parseInt(item.dataValues.scoreCount || 0)
      })),
      gradeDistribution,
      dimensionCorrelation: dimensionCorrelation.map(item => ({
        dimension: item.dimension,
        avgScore: parseFloat(item.dataValues.avgScore || 0).toFixed(2),
        scoreCount: parseInt(item.dataValues.scoreCount || 0)
      })),
      outliers: outliers.slice(0, 20), // 只返回前20个异常值
      appealTrends,
      fairnessMetrics: {
        totalScores: scores.length,
        avgScore: scores.length > 0 ? (scores.reduce((a, b) => a + b, 0) / scores.length).toFixed(2) : 0,
        q1: q1?.toFixed(2) || 0,
        median: scores[Math.floor(scores.length * 0.5)]?.toFixed(2) || 0,
        q3: q3?.toFixed(2) || 0,
        iqr: iqr?.toFixed(2) || 0,
        outlierCount: outliers.length,
        outlierPercentage: scores.length > 0 ? ((outliers.length / scores.length) * 100).toFixed(2) : 0
      }
    }
  });
});

// 结果分析
export const analyzeOutcomes = asyncHandler(async (req, res) => {
  const { courseId, academicYear, semester, compareWith } = req.query;

  // 构建主查询条件
  const mainWhere = {};
  if (courseId) mainWhere.courseId = courseId;
  if (academicYear) mainWhere.academicYear = academicYear;
  if (semester) mainWhere.semester = semester;

  // 构建对比查询条件
  const compareWhere = {};
  if (compareWith) {
    const [compareYear, compareSemester] = compareWith.split('-');
    compareWhere.academicYear = compareYear;
    if (compareSemester) compareWhere.semester = compareSemester;
    if (courseId) compareWhere.courseId = courseId;
  }

  // 1. 当前期间统计
  const currentStats = await ComprehensiveEvaluation.findAll({
    attributes: [
      'finalGrade',
      [ComprehensiveEvaluation.sequelize.fn('COUNT', ComprehensiveEvaluation.sequelize.col('id')), 'count'],
      [ComprehensiveEvaluation.sequelize.fn('AVG', ComprehensiveEvaluation.sequelize.col('finalScore')), 'avgScore']
    ],
    where: { 
      ...mainWhere,
      status: 'completed',
      finalGrade: { [Op.ne]: null }
    },
    group: ['finalGrade'],
    raw: true
  });

  // 2. 对比期间统计（如果提供）
  let compareStats = [];
  if (compareWith) {
    compareStats = await ComprehensiveEvaluation.findAll({
      attributes: [
        'finalGrade',
        [ComprehensiveEvaluation.sequelize.fn('COUNT', ComprehensiveEvaluation.sequelize.col('id')), 'count'],
        [ComprehensiveEvaluation.sequelize.fn('AVG', ComprehensiveEvaluation.sequelize.col('finalScore')), 'avgScore']
      ],
      where: { 
        ...compareWhere,
        status: 'completed',
        finalGrade: { [Op.ne]: null }
      },
      group: ['finalGrade'],
      raw: true
    });
  }

  // 3. 维度表现分析
  const dimensionPerformance = await EvaluationDimension.findAll({
    attributes: [
      'dimension',
      'dimensionName',
      [EvaluationDimension.sequelize.fn('AVG', EvaluationDimension.sequelize.col('score')), 'avgScore'],
      [EvaluationDimension.sequelize.fn('COUNT', EvaluationDimension.sequelize.col('EvaluationDimension.id')), 'count']
    ],
    include: [
      {
        model: ComprehensiveEvaluation,
        as: 'evaluation',
        where: { 
          ...mainWhere,
          status: 'completed'
        },
        attributes: []
      }
    ],
    where: {
      score: { [Op.ne]: null }
    },
    group: ['dimension', 'dimensionName'],
    raw: true
  });

  // 4. 课程表现排名
  const coursePerformance = await ComprehensiveEvaluation.findAll({
    attributes: [
      [ComprehensiveEvaluation.sequelize.fn('AVG', ComprehensiveEvaluation.sequelize.col('finalScore')), 'avgScore'],
      [ComprehensiveEvaluation.sequelize.fn('COUNT', ComprehensiveEvaluation.sequelize.col('ComprehensiveEvaluation.id')), 'studentCount']
    ],
    where: { 
      ...mainWhere,
      status: 'completed',
      finalScore: { [Op.ne]: null }
    },
    include: [
      {
        model: Course,
        as: 'course',
        attributes: ['id', 'name', 'code', 'type'],
        include: [
          {
            model: User,
            as: 'professor',
            attributes: ['id', 'name', 'department']
          }
        ]
      }
    ],
    group: ['course.id', 'course.name', 'course.code', 'course.type', 'course.professor.id', 'course.professor.name', 'course.professor.department'],
    order: [[ComprehensiveEvaluation.sequelize.fn('AVG', ComprehensiveEvaluation.sequelize.col('finalScore')), 'DESC']],
    raw: false
  });

  // 5. 学生表现分析
  const studentPerformance = await ComprehensiveEvaluation.findAll({
    where: { 
      ...mainWhere,
      status: 'completed',
      finalScore: { [Op.ne]: null }
    },
    include: [
      {
        model: User,
        as: 'student',
        attributes: ['id', 'name', 'username', 'department']
      },
      {
        model: Course,
        as: 'course',
        attributes: ['id', 'name', 'code']
      }
    ],
    order: [['finalScore', 'DESC']],
    limit: 50 // 只返回前50名
  });

  // 6. 趋势分析（按月）
  const trendAnalysis = await ComprehensiveEvaluation.findAll({
    attributes: [
      [ComprehensiveEvaluation.sequelize.fn('DATE_TRUNC', 'month', ComprehensiveEvaluation.sequelize.col('completedAt')), 'month'],
      [ComprehensiveEvaluation.sequelize.fn('AVG', ComprehensiveEvaluation.sequelize.col('finalScore')), 'avgScore'],
      [ComprehensiveEvaluation.sequelize.fn('COUNT', ComprehensiveEvaluation.sequelize.col('id')), 'count']
    ],
    where: { 
      ...mainWhere,
      status: 'completed',
      finalScore: { [Op.ne]: null },
      completedAt: { [Op.ne]: null }
    },
    group: [ComprehensiveEvaluation.sequelize.fn('DATE_TRUNC', 'month', ComprehensiveEvaluation.sequelize.col('completedAt'))],
    order: [[ComprehensiveEvaluation.sequelize.fn('DATE_TRUNC', 'month', ComprehensiveEvaluation.sequelize.col('completedAt')), 'ASC']],
    raw: true
  });

  // 计算总体指标
  const totalEvaluations = await ComprehensiveEvaluation.count({
    where: { 
      ...mainWhere,
      status: 'completed'
    }
  });

  const avgFinalScore = await ComprehensiveEvaluation.findOne({
    attributes: [
      [ComprehensiveEvaluation.sequelize.fn('AVG', ComprehensiveEvaluation.sequelize.col('finalScore')), 'avgScore']
    ],
    where: { 
      ...mainWhere,
      status: 'completed',
      finalScore: { [Op.ne]: null }
    },
    raw: true
  });

  res.json({
    success: true,
    data: {
      summary: {
        totalEvaluations,
        avgFinalScore: parseFloat(avgFinalScore?.avgScore || 0).toFixed(2),
        period: { academicYear, semester, courseId }
      },
      currentStats: currentStats.map(stat => ({
        grade: stat.finalGrade,
        count: parseInt(stat.count),
        avgScore: parseFloat(stat.avgScore || 0).toFixed(2)
      })),
      compareStats: compareStats.map(stat => ({
        grade: stat.finalGrade,
        count: parseInt(stat.count),
        avgScore: parseFloat(stat.avgScore || 0).toFixed(2)
      })),
      dimensionPerformance: dimensionPerformance.map(dim => ({
        dimension: dim.dimension,
        dimensionName: dim.dimensionName,
        avgScore: parseFloat(dim.avgScore || 0).toFixed(2),
        count: parseInt(dim.count)
      })),
      coursePerformance: coursePerformance.slice(0, 20).map(course => ({
        course: course.course,
        avgScore: parseFloat(course.dataValues.avgScore || 0).toFixed(2),
        studentCount: parseInt(course.dataValues.studentCount)
      })),
      topStudents: studentPerformance.slice(0, 20),
      trendAnalysis: trendAnalysis.map(trend => ({
        month: trend.month,
        avgScore: parseFloat(trend.avgScore || 0).toFixed(2),
        count: parseInt(trend.count)
      }))
    }
  });
});

// 政策评估
export const evaluatePolicy = asyncHandler(async (req, res) => {
  const { policyType, startDate, endDate, courseId } = req.query;

  const dateWhere = {};
  if (startDate) dateWhere.createdAt = { [Op.gte]: new Date(startDate) };
  if (endDate) dateWhere.createdAt = { ...dateWhere.createdAt, [Op.lte]: new Date(endDate) };

  const evaluationWhere = { ...dateWhere };
  if (courseId) evaluationWhere.courseId = courseId;

  // 1. 政策实施效果分析
  const policyEffectiveness = {
    // 评测完成率
    completionRate: await ComprehensiveEvaluation.count({
      where: { 
        ...evaluationWhere,
        status: 'completed'
      }
    }) / Math.max(await ComprehensiveEvaluation.count({ where: evaluationWhere }), 1),

    // 平均处理时间
    avgProcessingTime: await ComprehensiveEvaluation.findOne({
      attributes: [
        [ComprehensiveEvaluation.sequelize.fn('AVG', 
          ComprehensiveEvaluation.sequelize.fn('EXTRACT', 
            ComprehensiveEvaluation.sequelize.literal('EPOCH FROM ("completedAt" - "createdAt")')
          )
        ), 'avgTime']
      ],
      where: { 
        ...evaluationWhere,
        status: 'completed',
        completedAt: { [Op.ne]: null }
      },
      raw: true
    }),

    // 申诉率
    appealRate: await EvaluationAppeal.count({
      include: [
        {
          model: ComprehensiveEvaluation,
          as: 'evaluation',
          where: evaluationWhere
        }
      ]
    }) / Math.max(await ComprehensiveEvaluation.count({ where: evaluationWhere }), 1)
  };

  // 2. 质量指标
  const qualityMetrics = {
    // 专家参与度
    expertParticipation: await ExpertAssignment.findAll({
      attributes: [
        'status',
        [ExpertAssignment.sequelize.fn('COUNT', ExpertAssignment.sequelize.col('ExpertAssignment.id')), 'count']
      ],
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
    }),

    // 材料审核质量
    materialQuality: await EvaluationMaterial.findAll({
      attributes: [
        'status',
        [EvaluationMaterial.sequelize.fn('COUNT', EvaluationMaterial.sequelize.col('EvaluationMaterial.id')), 'count']
      ],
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
    }),

    // 评分一致性
    scoringConsistency: await EvaluationScore.findAll({
      attributes: [
        'dimensionId',
        [EvaluationScore.sequelize.fn('STDDEV', EvaluationScore.sequelize.col('totalScore')), 'stdDev'],
        [EvaluationScore.sequelize.fn('COUNT', EvaluationScore.sequelize.col('EvaluationScore.id')), 'scoreCount']
      ],
      include: [
        {
          model: ComprehensiveEvaluation,
          as: 'evaluation',
          where: evaluationWhere,
          attributes: []
        },
        {
          model: EvaluationDimension,
          as: 'dimension',
          attributes: ['dimensionName']
        }
      ],
      where: {
        totalScore: { [Op.ne]: null }
      },
      group: ['dimensionId', 'dimension.id', 'dimension.dimensionName'],
      having: ComprehensiveEvaluation.sequelize.where(
        ComprehensiveEvaluation.sequelize.fn('COUNT', ComprehensiveEvaluation.sequelize.col('EvaluationScore.id')),
        Op.gt,
        1
      ),
      raw: false
    })
  };

  // 3. 资源利用效率
  const resourceEfficiency = {
    // 专家工作负载分布
    expertWorkload: await ExpertAssignment.findAll({
      attributes: [
        'expertId',
        [ExpertAssignment.sequelize.fn('COUNT', ExpertAssignment.sequelize.col('ExpertAssignment.id')), 'assignmentCount']
      ],
      include: [
        {
          model: ComprehensiveEvaluation,
          as: 'evaluation',
          where: evaluationWhere,
          attributes: []
        },
        {
          model: User,
          as: 'expert',
          attributes: ['id', 'name', 'department']
        }
      ],
      group: ['expertId', 'expert.id', 'expert.name', 'expert.department'],
      order: [[ComprehensiveEvaluation.sequelize.fn('COUNT', ComprehensiveEvaluation.sequelize.col('ExpertAssignment.id')), 'DESC']],
      raw: false
    }),

    // 时间分布分析
    timeDistribution: await ComprehensiveEvaluation.findAll({
      attributes: [
        [ComprehensiveEvaluation.sequelize.fn('EXTRACT', 'hour', ComprehensiveEvaluation.sequelize.col('completedAt')), 'hour'],
        [ComprehensiveEvaluation.sequelize.fn('COUNT', ComprehensiveEvaluation.sequelize.col('id')), 'count']
      ],
      where: { 
        ...evaluationWhere,
        status: 'completed',
        completedAt: { [Op.ne]: null }
      },
      group: [ComprehensiveEvaluation.sequelize.fn('EXTRACT', 'hour', ComprehensiveEvaluation.sequelize.col('completedAt'))],
      order: [[ComprehensiveEvaluation.sequelize.fn('EXTRACT', 'hour', ComprehensiveEvaluation.sequelize.col('completedAt')), 'ASC']],
      raw: true
    })
  };

  // 4. 改进建议
  const recommendations = [];

  // 基于完成率提出建议
  if (policyEffectiveness.completionRate < 0.8) {
    recommendations.push({
      category: '完成率改进',
      priority: 'high',
      suggestion: '评测完成率较低，建议优化流程并加强督促机制'
    });
  }

  // 基于申诉率提出建议
  if (policyEffectiveness.appealRate > 0.1) {
    recommendations.push({
      category: '质量改进',
      priority: 'medium',
      suggestion: '申诉率较高，建议加强评分标准培训和质量控制'
    });
  }

  // 基于处理时间提出建议
  const avgTimeInDays = policyEffectiveness.avgProcessingTime?.avgTime / (24 * 3600);
  if (avgTimeInDays > 30) {
    recommendations.push({
      category: '效率改进',
      priority: 'medium',
      suggestion: '平均处理时间较长，建议优化流程并增加人力资源'
    });
  }

  res.json({
    success: true,
    data: {
      policyEffectiveness: {
        completionRate: (policyEffectiveness.completionRate * 100).toFixed(2) + '%',
        avgProcessingTime: avgTimeInDays ? avgTimeInDays.toFixed(1) + '天' : 'N/A',
        appealRate: (policyEffectiveness.appealRate * 100).toFixed(2) + '%'
      },
      qualityMetrics: {
        expertParticipation: qualityMetrics.expertParticipation,
        materialQuality: qualityMetrics.materialQuality,
        scoringConsistency: qualityMetrics.scoringConsistency.map(item => ({
          dimension: item.dimension.dimensionName,
          stdDev: parseFloat(item.dataValues.stdDev || 0).toFixed(2),
          scoreCount: parseInt(item.dataValues.scoreCount)
        }))
      },
      resourceEfficiency: {
        expertWorkload: resourceEfficiency.expertWorkload.slice(0, 20).map(item => ({
          expert: item.expert,
          assignmentCount: parseInt(item.dataValues.assignmentCount)
        })),
        timeDistribution: resourceEfficiency.timeDistribution
      },
      recommendations
    }
  });
});

// 系统健康度检查
export const systemHealthCheck = asyncHandler(async (req, res) => {
  const now = new Date();
  const oneWeekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
  const oneMonthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

  // 1. 系统活跃度指标
  const activityMetrics = {
    newEvaluations: await ComprehensiveEvaluation.count({
      where: {
        createdAt: { [Op.gte]: oneWeekAgo }
      }
    }),
    completedEvaluations: await ComprehensiveEvaluation.count({
      where: {
        status: 'completed',
        completedAt: { [Op.gte]: oneWeekAgo }
      }
    }),
    activeExperts: await ExpertAssignment.count({
      distinct: true,
      col: 'expertId',
      where: {
        status: ['accepted', 'in_progress'],
        assignedAt: { [Op.gte]: oneWeekAgo }
      }
    }),
    newAppeals: await EvaluationAppeal.count({
      where: {
        createdAt: { [Op.gte]: oneWeekAgo }
      }
    })
  };

  // 2. 性能指标
  const performanceMetrics = {
    avgEvaluationTime: await ComprehensiveEvaluation.findOne({
      attributes: [
        [ComprehensiveEvaluation.sequelize.fn('AVG', 
          ComprehensiveEvaluation.sequelize.fn('EXTRACT', 
            ComprehensiveEvaluation.sequelize.literal('EPOCH FROM ("completedAt" - "createdAt")')
          )
        ), 'avgTime']
      ],
      where: {
        status: 'completed',
        completedAt: { [Op.gte]: oneMonthAgo }
      },
      raw: true
    }),
    expertResponseTime: await ExpertAssignment.findOne({
      attributes: [
        [ExpertAssignment.sequelize.fn('AVG', 
          ExpertAssignment.sequelize.fn('EXTRACT', 
            ExpertAssignment.sequelize.literal('EPOCH FROM ("acceptedAt" - "assignedAt")')
          )
        ), 'avgTime']
      ],
      where: {
        status: ['accepted', 'completed'],
        assignedAt: { [Op.gte]: oneMonthAgo },
        acceptedAt: { [Op.ne]: null }
      },
      raw: true
    })
  };

  // 3. 数据质量指标
  const dataQualityMetrics = {
    incompleteEvaluations: await ComprehensiveEvaluation.count({
      where: {
        status: 'draft',
        createdAt: { [Op.lte]: oneWeekAgo }
      }
    }),
    unassignedExperts: await ComprehensiveEvaluation.count({
      include: [
        {
          model: ExpertAssignment,
          as: 'expertAssignments',
          required: false
        }
      ],
      where: {
        status: ['submitted', 'under_review'],
        '$expertAssignments.id$': null
      }
    }),
    pendingAppeals: await EvaluationAppeal.count({
      where: {
        status: 'pending',
        createdAt: { [Op.lte]: new Date(now.getTime() - 3 * 24 * 60 * 60 * 1000) }
      }
    })
  };

  // 4. 错误和异常
  const errorMetrics = {
    failedEvaluations: await ComprehensiveEvaluation.count({
      where: {
        status: 'draft',
        createdAt: { [Op.lte]: new Date(now.getTime() - 14 * 24 * 60 * 60 * 1000) }
      }
    }),
    rejectedMaterials: await EvaluationMaterial.count({
      where: {
        status: 'rejected',
        reviewedAt: { [Op.gte]: oneWeekAgo }
      }
    }),
    declinedAssignments: await ExpertAssignment.count({
      where: {
        status: 'declined',
        assignedAt: { [Op.gte]: oneWeekAgo }
      }
    })
  };

  // 5. 系统健康度评分
  let healthScore = 100;
  const issues = [];

  // 活跃度检查
  if (activityMetrics.newEvaluations < 5) {
    healthScore -= 10;
    issues.push('系统活跃度较低，新评测数量不足');
  }

  // 性能检查
  const avgEvalDays = performanceMetrics.avgEvaluationTime?.avgTime / (24 * 3600);
  if (avgEvalDays > 30) {
    healthScore -= 15;
    issues.push('评测处理时间过长');
  }

  // 数据质量检查
  if (dataQualityMetrics.incompleteEvaluations > 10) {
    healthScore -= 20;
    issues.push('存在大量未完成的评测');
  }

  if (dataQualityMetrics.unassignedExperts > 5) {
    healthScore -= 15;
    issues.push('存在未分配专家的评测');
  }

  if (dataQualityMetrics.pendingAppeals > 0) {
    healthScore -= 10;
    issues.push('存在超期未处理的申诉');
  }

  // 错误检查
  if (errorMetrics.failedEvaluations > 5) {
    healthScore -= 20;
    issues.push('存在大量失败的评测');
  }

  // 确定健康等级
  let healthLevel;
  if (healthScore >= 90) healthLevel = '优秀';
  else if (healthScore >= 80) healthLevel = '良好';
  else if (healthScore >= 70) healthLevel = '一般';
  else if (healthScore >= 60) healthLevel = '需要关注';
  else healthLevel = '需要立即处理';

  res.json({
    success: true,
    data: {
      healthScore,
      healthLevel,
      issues,
      activityMetrics,
      performanceMetrics: {
        avgEvaluationTime: avgEvalDays ? `${avgEvalDays.toFixed(1)}天` : 'N/A',
        expertResponseTime: performanceMetrics.expertResponseTime?.avgTime 
          ? `${(performanceMetrics.expertResponseTime.avgTime / 3600).toFixed(1)}小时` 
          : 'N/A'
      },
      dataQualityMetrics,
      errorMetrics,
      checkTime: now.toISOString()
    }
  });
});

export default {
  monitorFairness,
  analyzeOutcomes,
  evaluatePolicy,
  systemHealthCheck
};