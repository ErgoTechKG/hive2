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

// 配置评测方案
export const configureEvaluationScheme = asyncHandler(async (req, res) => {
  const { evaluationId } = req.params;
  const { dimensions, weights } = req.body;

  const evaluation = await ComprehensiveEvaluation.findByPk(evaluationId);

  if (!evaluation) {
    return res.status(404).json({
      success: false,
      message: '综合测评记录不存在'
    });
  }

  // 检查评测状态
  if (evaluation.status === 'completed') {
    return res.status(400).json({
      success: false,
      message: '已完成的评测不能修改方案'
    });
  }

  // 更新权重配置
  await evaluation.update({ weights });

  // 删除现有维度
  await EvaluationDimension.destroy({
    where: { evaluationId }
  });

  // 创建新的维度配置
  const dimensionPromises = dimensions.map((dim, index) => 
    EvaluationDimension.create({
      evaluationId,
      dimension: dim.dimension,
      dimensionName: dim.dimensionName,
      weight: dim.weight,
      criteria: dim.criteria,
      description: dim.description,
      required: dim.required !== false,
      sortOrder: index + 1
    })
  );

  await Promise.all(dimensionPromises);

  const updatedEvaluation = await ComprehensiveEvaluation.findByPk(evaluationId, {
    include: [
      {
        model: EvaluationDimension,
        as: 'dimensions'
      }
    ]
  });

  res.json({
    success: true,
    message: '评测方案配置成功',
    data: { evaluation: updatedEvaluation }
  });
});

// 管理专家小组
export const manageExpertPanel = asyncHandler(async (req, res) => {
  const { evaluationId } = req.params;
  const { assignments } = req.body; // [{ expertId, studentId, dimensions, role, weight }]

  const evaluation = await ComprehensiveEvaluation.findByPk(evaluationId);

  if (!evaluation) {
    return res.status(404).json({
      success: false,
      message: '综合测评记录不存在'
    });
  }

  // 删除现有分配
  await ExpertAssignment.destroy({
    where: { evaluationId }
  });

  // 创建新的专家分配
  const assignmentPromises = assignments.map(assignment => 
    ExpertAssignment.create({
      evaluationId,
      expertId: assignment.expertId,
      studentId: assignment.studentId,
      dimensions: assignment.dimensions,
      expertRole: assignment.role || 'primary',
      weight: assignment.weight || 1.0,
      assignedBy: req.user.id,
      assignedAt: new Date(),
      deadline: assignment.deadline,
      isPrimary: assignment.isPrimary || false,
      assignmentNotes: assignment.notes
    })
  );

  await Promise.all(assignmentPromises);

  // 获取更新后的分配信息
  const updatedAssignments = await ExpertAssignment.findAll({
    where: { evaluationId },
    include: [
      {
        model: User,
        as: 'expert',
        attributes: ['id', 'name', 'email', 'department']
      },
      {
        model: User,
        as: 'student',
        attributes: ['id', 'name', 'username']
      }
    ]
  });

  res.json({
    success: true,
    message: '专家小组分配成功',
    data: { assignments: updatedAssignments }
  });
});

// 收集和审核材料
export const reviewMaterials = asyncHandler(async (req, res) => {
  const {
    page = 1,
    limit = 10,
    status,
    evaluationId,
    studentId,
    dimensionId,
    materialType
  } = req.query;

  const offset = (page - 1) * limit;
  const where = {};

  if (status) where.status = status;
  if (evaluationId) where.evaluationId = evaluationId;
  if (studentId) where.studentId = studentId;
  if (dimensionId) where.dimensionId = dimensionId;
  if (materialType) where.materialType = materialType;

  const { count, rows: materials } = await EvaluationMaterial.findAndCountAll({
    where,
    include: [
      {
        model: ComprehensiveEvaluation,
        as: 'evaluation',
        include: [
          {
            model: Course,
            as: 'course',
            attributes: ['id', 'name', 'code']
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
        as: 'dimension',
        attributes: ['id', 'dimensionName', 'dimension']
      },
      {
        model: User,
        as: 'reviewer',
        attributes: ['id', 'name'],
        required: false
      }
    ],
    limit: parseInt(limit),
    offset: parseInt(offset),
    order: [['submittedAt', 'DESC']]
  });

  const totalPages = Math.ceil(count / limit);

  res.json({
    success: true,
    data: {
      materials,
      pagination: {
        currentPage: parseInt(page),
        totalPages,
        totalItems: count,
        itemsPerPage: parseInt(limit)
      }
    }
  });
});

// 审核单个材料
export const reviewMaterial = asyncHandler(async (req, res) => {
  const { materialId } = req.params;
  const { status, comments } = req.body;

  const material = await EvaluationMaterial.findByPk(materialId);

  if (!material) {
    return res.status(404).json({
      success: false,
      message: '材料不存在'
    });
  }

  await material.update({
    status,
    reviewComments: comments,
    reviewedBy: req.user.id,
    reviewedAt: new Date()
  });

  const updatedMaterial = await EvaluationMaterial.findByPk(materialId, {
    include: [
      {
        model: User,
        as: 'student',
        attributes: ['id', 'name']
      },
      {
        model: User,
        as: 'reviewer',
        attributes: ['id', 'name']
      },
      {
        model: EvaluationDimension,
        as: 'dimension',
        attributes: ['dimensionName']
      }
    ]
  });

  res.json({
    success: true,
    message: '材料审核完成',
    data: { material: updatedMaterial }
  });
});

// 批量审核材料
export const batchReviewMaterials = asyncHandler(async (req, res) => {
  const { materials } = req.body; // [{ materialId, status, comments }]

  if (!Array.isArray(materials) || materials.length === 0) {
    return res.status(400).json({
      success: false,
      message: '审核数据不能为空'
    });
  }

  const results = [];
  const errors = [];

  for (const materialData of materials) {
    try {
      const { materialId, status, comments } = materialData;

      const material = await EvaluationMaterial.findByPk(materialId);

      if (!material) {
        errors.push({
          materialId,
          error: '材料不存在'
        });
        continue;
      }

      await material.update({
        status,
        reviewComments: comments,
        reviewedBy: req.user.id,
        reviewedAt: new Date()
      });

      results.push({
        materialId,
        status: 'success'
      });

    } catch (error) {
      errors.push({
        materialId: materialData.materialId,
        error: error.message
      });
    }
  }

  res.json({
    success: true,
    message: `批量审核完成，成功${results.length}条，失败${errors.length}条`,
    data: {
      success: results,
      errors
    }
  });
});

// 计算和发布结果
export const calculateAndPublishResults = asyncHandler(async (req, res) => {
  const { evaluationId } = req.params;

  const evaluation = await ComprehensiveEvaluation.findByPk(evaluationId, {
    include: [
      {
        model: EvaluationDimension,
        as: 'dimensions',
        include: [
          {
            model: EvaluationScore,
            as: 'scores',
            where: { status: 'submitted', isValid: true },
            required: false,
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
        model: Course,
        as: 'course',
        attributes: ['id', 'name', 'code']
      },
      {
        model: User,
        as: 'student',
        attributes: ['id', 'name', 'username']
      }
    ]
  });

  if (!evaluation) {
    return res.status(404).json({
      success: false,
      message: '综合测评记录不存在'
    });
  }

  if (evaluation.status === 'completed') {
    return res.status(400).json({
      success: false,
      message: '评测结果已发布'
    });
  }

  // 计算各维度加权平均分
  let totalScore = 0;
  let totalWeight = 0;
  const dimensionResults = [];

  for (const dimension of evaluation.dimensions) {
    if (dimension.scores && dimension.scores.length > 0) {
      // 计算该维度的加权平均分
      let dimensionScore = 0;
      let expertWeight = 0;

      for (const score of dimension.scores) {
        // 获取专家权重
        const assignment = await ExpertAssignment.findOne({
          where: {
            evaluationId,
            expertId: score.expertId,
            studentId: evaluation.studentId
          }
        });
        
        const weight = assignment ? assignment.weight : 1.0;
        dimensionScore += parseFloat(score.totalScore) * weight;
        expertWeight += weight;
      }

      if (expertWeight > 0) {
        const avgDimensionScore = dimensionScore / expertWeight;
        totalScore += avgDimensionScore * dimension.weight;
        totalWeight += dimension.weight;

        dimensionResults.push({
          dimension: dimension.dimension,
          dimensionName: dimension.dimensionName,
          score: Math.round(avgDimensionScore * 100) / 100,
          weight: dimension.weight,
          expertCount: dimension.scores.length
        });

        // 更新维度得分
        await dimension.update({ score: avgDimensionScore });
      }
    }
  }

  if (totalWeight === 0) {
    return res.status(400).json({
      success: false,
      message: '暂无有效评分，无法计算最终成绩'
    });
  }

  // 计算最终成绩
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
    message: '结果计算并发布成功',
    data: {
      finalScore,
      finalGrade,
      dimensionResults,
      evaluation: {
        id: evaluation.id,
        course: evaluation.course,
        student: evaluation.student,
        academicYear: evaluation.academicYear,
        semester: evaluation.semester
      }
    }
  });
});

// 处理申诉
export const handleAppeal = asyncHandler(async (req, res) => {
  const { appealId } = req.params;
  const { status, resolution, requiresRescoring } = req.body;

  const appeal = await EvaluationAppeal.findByPk(appealId, {
    include: [
      {
        model: ComprehensiveEvaluation,
        as: 'evaluation'
      },
      {
        model: User,
        as: 'student',
        attributes: ['id', 'name', 'email']
      }
    ]
  });

  if (!appeal) {
    return res.status(404).json({
      success: false,
      message: '申诉记录不存在'
    });
  }

  // 更新申诉状态
  await appeal.update({
    status,
    resolution,
    requiresRescoring: requiresRescoring || false,
    handledBy: req.user.id,
    handledAt: new Date()
  });

  // 如果申诉被接受且需要重新评分
  if (status === 'accepted' && requiresRescoring) {
    await appeal.evaluation.update({
      status: 'under_review',
      finalScore: null,
      finalGrade: null,
      completedAt: null
    });

    // 可以考虑重置相关评分状态
    await EvaluationScore.update(
      { status: 'draft', isValid: false },
      {
        where: {
          evaluationId: appeal.evaluationId,
          studentId: appeal.studentId
        }
      }
    );
  } else if (status === 'resolved') {
    // 申诉处理完成，恢复评测完成状态
    await appeal.evaluation.update({ status: 'completed' });
  }

  const updatedAppeal = await EvaluationAppeal.findByPk(appealId, {
    include: [
      {
        model: User,
        as: 'student',
        attributes: ['id', 'name']
      },
      {
        model: User,
        as: 'handler',
        attributes: ['id', 'name']
      }
    ]
  });

  res.json({
    success: true,
    message: '申诉处理完成',
    data: { appeal: updatedAppeal }
  });
});

// 获取评测统计数据
export const getEvaluationStatistics = asyncHandler(async (req, res) => {
  const { courseId, academicYear, semester } = req.query;

  const where = {};
  if (courseId) where.courseId = courseId;
  if (academicYear) where.academicYear = academicYear;
  if (semester) where.semester = semester;

  // 评测状态统计
  const statusStats = await ComprehensiveEvaluation.findAll({
    attributes: [
      'status',
      [ComprehensiveEvaluation.sequelize.fn('COUNT', ComprehensiveEvaluation.sequelize.col('id')), 'count']
    ],
    where,
    group: ['status'],
    raw: true
  });

  // 成绩等级统计
  const gradeStats = await ComprehensiveEvaluation.findAll({
    attributes: [
      'finalGrade',
      [ComprehensiveEvaluation.sequelize.fn('COUNT', ComprehensiveEvaluation.sequelize.col('id')), 'count']
    ],
    where: { ...where, finalGrade: { [Op.ne]: null } },
    group: ['finalGrade'],
    raw: true
  });

  // 材料审核统计
  const materialStats = await EvaluationMaterial.findAll({
    attributes: [
      'status',
      [EvaluationMaterial.sequelize.fn('COUNT', EvaluationMaterial.sequelize.col('EvaluationMaterial.id')), 'count']
    ],
    include: [
      {
        model: ComprehensiveEvaluation,
        as: 'evaluation',
        where,
        attributes: []
      }
    ],
    group: ['status'],
    raw: true
  });

  // 申诉统计
  const appealStats = await EvaluationAppeal.findAll({
    attributes: [
      'status',
      [EvaluationAppeal.sequelize.fn('COUNT', EvaluationAppeal.sequelize.col('EvaluationAppeal.id')), 'count']
    ],
    include: [
      {
        model: ComprehensiveEvaluation,
        as: 'evaluation',
        where,
        attributes: []
      }
    ],
    group: ['status'],
    raw: true
  });

  // 专家分配统计
  const expertStats = await ExpertAssignment.findAll({
    attributes: [
      'status',
      [ExpertAssignment.sequelize.fn('COUNT', ExpertAssignment.sequelize.col('ExpertAssignment.id')), 'count']
    ],
    include: [
      {
        model: ComprehensiveEvaluation,
        as: 'evaluation',
        where,
        attributes: []
      }
    ],
    group: ['status'],
    raw: true
  });

  res.json({
    success: true,
    data: {
      statusStats,
      gradeStats,
      materialStats,
      appealStats,
      expertStats
    }
  });
});

// 获取专家池
export const getExpertPool = asyncHandler(async (req, res) => {
  const { department, role = 'professor' } = req.query;

  const where = { 
    role,
    isActive: true 
  };

  if (department) where.department = department;

  const experts = await User.findAll({
    where,
    attributes: ['id', 'name', 'username', 'email', 'department'],
    include: [
      {
        model: ExpertAssignment,
        as: 'expertAssignments',
        required: false,
        where: {
          status: ['assigned', 'accepted', 'in_progress']
        },
        attributes: ['id', 'status']
      }
    ]
  });

  // 计算每个专家的工作负载
  const expertsWithLoad = experts.map(expert => ({
    ...expert.toJSON(),
    currentLoad: expert.expertAssignments.length,
    availability: expert.expertAssignments.length < 5 ? 'available' : 'busy'
  }));

  res.json({
    success: true,
    data: { experts: expertsWithLoad }
  });
});

export default {
  configureEvaluationScheme,
  manageExpertPanel,
  reviewMaterials,
  reviewMaterial,
  batchReviewMaterials,
  calculateAndPublishResults,
  handleAppeal,
  getEvaluationStatistics,
  getExpertPool
};