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

// 学生获取自己的综合测评列表
export const getMyEvaluations = asyncHandler(async (req, res) => {
  const {
    page = 1,
    limit = 10,
    status,
    courseId,
    academicYear,
    semester
  } = req.query;

  const offset = (page - 1) * limit;
  const where = { studentId: req.user.id };

  if (status) where.status = status;
  if (courseId) where.courseId = courseId;
  if (academicYear) where.academicYear = academicYear;
  if (semester) where.semester = semester;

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
        model: EvaluationDimension,
        as: 'dimensions',
        include: [
          {
            model: EvaluationMaterial,
            as: 'materials',
            where: { studentId: req.user.id },
            required: false
          }
        ]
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

// 获取单个评测详情
export const getMyEvaluationDetail = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const evaluation = await ComprehensiveEvaluation.findOne({
    where: { 
      id,
      studentId: req.user.id 
    },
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
        model: EvaluationDimension,
        as: 'dimensions',
        include: [
          {
            model: EvaluationMaterial,
            as: 'materials',
            where: { studentId: req.user.id },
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
            where: { studentId: req.user.id },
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
        model: EvaluationAppeal,
        as: 'appeals',
        where: { studentId: req.user.id },
        required: false,
        include: [
          {
            model: User,
            as: 'handler',
            attributes: ['id', 'name'],
            required: false
          }
        ]
      },
      {
        model: ExpertAssignment,
        as: 'expertAssignments',
        include: [
          {
            model: User,
            as: 'expert',
            attributes: ['id', 'name', 'email', 'department']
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

  res.json({
    success: true,
    data: { evaluation }
  });
});

// 提交材料
export const submitMaterial = asyncHandler(async (req, res) => {
  const { evaluationId, dimensionId } = req.params;
  const { materialType, title, description, files, content } = req.body;

  // 验证评测记录权限
  const evaluation = await ComprehensiveEvaluation.findOne({
    where: { 
      id: evaluationId,
      studentId: req.user.id 
    }
  });

  if (!evaluation) {
    return res.status(404).json({
      success: false,
      message: '评测记录不存在或无权限访问'
    });
  }

  // 检查评测状态
  if (evaluation.status === 'completed') {
    return res.status(400).json({
      success: false,
      message: '评测已完成，不能再提交材料'
    });
  }

  // 验证维度
  const dimension = await EvaluationDimension.findOne({
    where: {
      id: dimensionId,
      evaluationId
    }
  });

  if (!dimension) {
    return res.status(404).json({
      success: false,
      message: '评测维度不存在'
    });
  }

  // 创建材料记录
  const material = await EvaluationMaterial.create({
    evaluationId,
    dimensionId,
    studentId: req.user.id,
    materialType,
    title,
    description,
    files: files || [],
    content,
    status: 'submitted',
    submittedAt: new Date()
  });

  // 更新评测状态为已提交
  if (evaluation.status === 'draft') {
    await evaluation.update({ 
      status: 'submitted',
      submittedAt: new Date()
    });
  }

  res.status(201).json({
    success: true,
    message: '材料提交成功',
    data: { material }
  });
});

// 更新材料
export const updateMaterial = asyncHandler(async (req, res) => {
  const { materialId } = req.params;
  const updateData = req.body;

  const material = await EvaluationMaterial.findOne({
    where: {
      id: materialId,
      studentId: req.user.id
    },
    include: [
      {
        model: ComprehensiveEvaluation,
        as: 'evaluation'
      }
    ]
  });

  if (!material) {
    return res.status(404).json({
      success: false,
      message: '材料不存在或无权限访问'
    });
  }

  // 检查材料状态
  if (material.status === 'approved' || material.status === 'reviewed') {
    return res.status(400).json({
      success: false,
      message: '材料已审核，不能修改'
    });
  }

  // 检查评测状态
  if (material.evaluation.status === 'completed') {
    return res.status(400).json({
      success: false,
      message: '评测已完成，不能修改材料'
    });
  }

  await material.update({
    ...updateData,
    status: 'submitted',
    submittedAt: new Date()
  });

  res.json({
    success: true,
    message: '材料更新成功',
    data: { material }
  });
});

// 删除材料
export const deleteMaterial = asyncHandler(async (req, res) => {
  const { materialId } = req.params;

  const material = await EvaluationMaterial.findOne({
    where: {
      id: materialId,
      studentId: req.user.id
    },
    include: [
      {
        model: ComprehensiveEvaluation,
        as: 'evaluation'
      }
    ]
  });

  if (!material) {
    return res.status(404).json({
      success: false,
      message: '材料不存在或无权限访问'
    });
  }

  // 检查材料状态
  if (material.status === 'approved' || material.status === 'reviewed') {
    return res.status(400).json({
      success: false,
      message: '材料已审核，不能删除'
    });
  }

  // 检查评测状态
  if (material.evaluation.status === 'completed') {
    return res.status(400).json({
      success: false,
      message: '评测已完成，不能删除材料'
    });
  }

  await material.destroy();

  res.json({
    success: true,
    message: '材料删除成功'
  });
});

// 查询评测结果
export const getEvaluationResults = asyncHandler(async (req, res) => {
  const { evaluationId } = req.params;

  const evaluation = await ComprehensiveEvaluation.findOne({
    where: { 
      id: evaluationId,
      studentId: req.user.id,
      status: 'completed' // 只有完成的评测才能查看结果
    },
    include: [
      {
        model: Course,
        as: 'course',
        attributes: ['id', 'name', 'code']
      },
      {
        model: EvaluationDimension,
        as: 'dimensions',
        include: [
          {
            model: EvaluationScore,
            as: 'scores',
            where: { studentId: req.user.id },
            required: false,
            include: [
              {
                model: User,
                as: 'expert',
                attributes: ['id', 'name', 'department']
              }
            ]
          }
        ]
      }
    ]
  });

  if (!evaluation) {
    return res.status(404).json({
      success: false,
      message: '评测结果不存在或尚未完成'
    });
  }

  res.json({
    success: true,
    data: { evaluation }
  });
});

// 提交申诉
export const submitAppeal = asyncHandler(async (req, res) => {
  const { evaluationId } = req.params;
  const { appealType, title, content, reason, evidence } = req.body;

  // 验证评测记录
  const evaluation = await ComprehensiveEvaluation.findOne({
    where: { 
      id: evaluationId,
      studentId: req.user.id,
      status: 'completed' // 只有完成的评测才能申诉
    }
  });

  if (!evaluation) {
    return res.status(404).json({
      success: false,
      message: '评测记录不存在或尚未完成，无法申诉'
    });
  }

  // 检查是否已有待处理的申诉
  const existingAppeal = await EvaluationAppeal.findOne({
    where: {
      evaluationId,
      studentId: req.user.id,
      status: ['pending', 'under_review']
    }
  });

  if (existingAppeal) {
    return res.status(409).json({
      success: false,
      message: '已有待处理的申诉，请等待处理结果'
    });
  }

  // 创建申诉记录
  const appeal = await EvaluationAppeal.create({
    evaluationId,
    studentId: req.user.id,
    appealType,
    title,
    content,
    reason,
    evidence: evidence || [],
    status: 'pending',
    submittedAt: new Date()
  });

  // 更新评测状态为申诉中
  await evaluation.update({ status: 'appealed' });

  res.status(201).json({
    success: true,
    message: '申诉提交成功',
    data: { appeal }
  });
});

// 获取申诉记录
export const getMyAppeals = asyncHandler(async (req, res) => {
  const {
    page = 1,
    limit = 10,
    status,
    evaluationId
  } = req.query;

  const offset = (page - 1) * limit;
  const where = { studentId: req.user.id };

  if (status) where.status = status;
  if (evaluationId) where.evaluationId = evaluationId;

  const { count, rows: appeals } = await EvaluationAppeal.findAndCountAll({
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
        as: 'handler',
        attributes: ['id', 'name'],
        required: false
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
      appeals,
      pagination: {
        currentPage: parseInt(page),
        totalPages,
        totalItems: count,
        itemsPerPage: parseInt(limit)
      }
    }
  });
});

// 获取进度跟踪
export const getEvaluationProgress = asyncHandler(async (req, res) => {
  const { evaluationId } = req.params;

  const evaluation = await ComprehensiveEvaluation.findOne({
    where: { 
      id: evaluationId,
      studentId: req.user.id 
    },
    include: [
      {
        model: EvaluationDimension,
        as: 'dimensions',
        include: [
          {
            model: EvaluationMaterial,
            as: 'materials',
            where: { studentId: req.user.id },
            required: false
          },
          {
            model: EvaluationScore,
            as: 'scores',
            where: { studentId: req.user.id },
            required: false
          }
        ]
      },
      {
        model: ExpertAssignment,
        as: 'expertAssignments',
        include: [
          {
            model: User,
            as: 'expert',
            attributes: ['id', 'name']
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

  // 计算进度
  const progress = {
    totalDimensions: evaluation.dimensions.length,
    submittedMaterials: 0,
    reviewedMaterials: 0,
    scoredDimensions: 0,
    expertAssignments: evaluation.expertAssignments.length,
    completedAssignments: 0
  };

  evaluation.dimensions.forEach(dimension => {
    if (dimension.materials.length > 0) {
      progress.submittedMaterials++;
      if (dimension.materials.some(m => m.status === 'reviewed' || m.status === 'approved')) {
        progress.reviewedMaterials++;
      }
    }
    if (dimension.scores.length > 0) {
      progress.scoredDimensions++;
    }
  });

  progress.completedAssignments = evaluation.expertAssignments.filter(
    a => a.status === 'completed'
  ).length;

  // 计算总体进度百分比
  const totalSteps = progress.totalDimensions * 3; // 提交材料、审核材料、评分
  const completedSteps = progress.submittedMaterials + progress.reviewedMaterials + progress.scoredDimensions;
  progress.overallPercent = totalSteps > 0 ? Math.round((completedSteps / totalSteps) * 100) : 0;

  res.json({
    success: true,
    data: {
      evaluation,
      progress
    }
  });
});

export default {
  getMyEvaluations,
  getMyEvaluationDetail,
  submitMaterial,
  updateMaterial,
  deleteMaterial,
  getEvaluationResults,
  submitAppeal,
  getMyAppeals,
  getEvaluationProgress
};