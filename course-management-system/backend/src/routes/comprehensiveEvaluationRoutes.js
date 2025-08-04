import express from 'express';
import { authenticate, authorize } from '../middleware/auth.js';
import { validateRequest } from '../middleware/validation.js';
import { body, param, query } from 'express-validator';

// Import all controllers
import comprehensiveEvaluationController from '../controllers/comprehensiveEvaluationController.js';
import professorEvaluationController from '../controllers/professorEvaluationController.js';
import studentEvaluationController from '../controllers/studentEvaluationController.js';
import secretaryEvaluationController from '../controllers/secretaryEvaluationController.js';
import leaderEvaluationController from '../controllers/leaderEvaluationController.js';

const router = express.Router();

// Apply authentication to all routes
router.use(authenticate);

// ========== 通用综合测评路由 ==========

// 创建综合测评 (仅教务秘书和领导)
router.post('/',
  authorize(['secretary', 'leader']),
  [
    body('courseId').isUUID().withMessage('课程ID必须是有效的UUID'),
    body('studentId').isUUID().withMessage('学生ID必须是有效的UUID'),
    body('academicYear').isLength({ min: 4, max: 20 }).withMessage('学年格式不正确'),
    body('semester').isIn(['spring', 'fall']).withMessage('学期必须是spring或fall'),
    body('weights').optional().isObject().withMessage('权重配置必须是对象')
  ],
  validateRequest,
  comprehensiveEvaluationController.createComprehensiveEvaluation
);

// 获取综合测评列表
router.get('/',
  [
    query('page').optional().isInt({ min: 1 }).withMessage('页码必须是正整数'),
    query('limit').optional().isInt({ min: 1, max: 100 }).withMessage('每页数量必须在1-100之间'),
    query('courseId').optional().isUUID().withMessage('课程ID必须是有效的UUID'),
    query('studentId').optional().isUUID().withMessage('学生ID必须是有效的UUID'),
    query('status').optional().isIn(['draft', 'submitted', 'under_review', 'scored', 'appealed', 'completed']).withMessage('状态值不正确'),
    query('academicYear').optional().isLength({ min: 4, max: 20 }).withMessage('学年格式不正确'),
    query('semester').optional().isIn(['spring', 'fall']).withMessage('学期必须是spring或fall')
  ],
  validateRequest,
  comprehensiveEvaluationController.getComprehensiveEvaluations
);

// 获取单个综合测评详情
router.get('/:id',
  [
    param('id').isUUID().withMessage('评测ID必须是有效的UUID')
  ],
  validateRequest,
  comprehensiveEvaluationController.getComprehensiveEvaluationById
);

// 更新综合测评 (仅教务秘书和领导)
router.put('/:id',
  authorize(['secretary', 'leader']),
  [
    param('id').isUUID().withMessage('评测ID必须是有效的UUID'),
    body('weights').optional().isObject().withMessage('权重配置必须是对象'),
    body('status').optional().isIn(['draft', 'submitted', 'under_review', 'scored', 'appealed', 'completed']).withMessage('状态值不正确')
  ],
  validateRequest,
  comprehensiveEvaluationController.updateComprehensiveEvaluation
);

// 计算最终成绩 (仅教务秘书和领导)
router.post('/:id/calculate',
  authorize(['secretary', 'leader']),
  [
    param('id').isUUID().withMessage('评测ID必须是有效的UUID')
  ],
  validateRequest,
  comprehensiveEvaluationController.calculateFinalScore
);

// 获取统计数据
router.get('/stats/overview',
  authorize(['secretary', 'leader']),
  [
    query('courseId').optional().isUUID().withMessage('课程ID必须是有效的UUID'),
    query('academicYear').optional().isLength({ min: 4, max: 20 }).withMessage('学年格式不正确'),
    query('semester').optional().isIn(['spring', 'fall']).withMessage('学期必须是spring或fall')
  ],
  validateRequest,
  comprehensiveEvaluationController.getComprehensiveEvaluationStats
);

// ========== 教授/专家视图路由 ==========

// 获取分配给专家的评测任务
router.get('/expert/assignments',
  authorize(['professor']),
  [
    query('page').optional().isInt({ min: 1 }).withMessage('页码必须是正整数'),
    query('limit').optional().isInt({ min: 1, max: 100 }).withMessage('每页数量必须在1-100之间'),
    query('status').optional().isIn(['assigned', 'accepted', 'in_progress', 'completed', 'declined']).withMessage('状态值不正确'),
    query('courseId').optional().isUUID().withMessage('课程ID必须是有效的UUID'),
    query('studentId').optional().isUUID().withMessage('学生ID必须是有效的UUID')
  ],
  validateRequest,
  professorEvaluationController.getAssignedEvaluations
);

// 获取单个学生的详细评测信息
router.get('/expert/:evaluationId/student/:studentId',
  authorize(['professor']),
  [
    param('evaluationId').isUUID().withMessage('评测ID必须是有效的UUID'),
    param('studentId').isUUID().withMessage('学生ID必须是有效的UUID')
  ],
  validateRequest,
  professorEvaluationController.getStudentEvaluationDetail
);

// 提交评分
router.post('/expert/:evaluationId/dimension/:dimensionId/student/:studentId/score',
  authorize(['professor']),
  [
    param('evaluationId').isUUID().withMessage('评测ID必须是有效的UUID'),
    param('dimensionId').isUUID().withMessage('维度ID必须是有效的UUID'),
    param('studentId').isUUID().withMessage('学生ID必须是有效的UUID'),
    body('scores').optional().isObject().withMessage('分项得分必须是对象'),
    body('totalScore').isFloat({ min: 0, max: 100 }).withMessage('总分必须在0-100之间'),
    body('grade').optional().isIn(['优秀', '良好', '合格', '不合格']).withMessage('等级不正确'),
    body('comments').optional().isLength({ max: 1000 }).withMessage('评价意见不能超过1000字符'),
    body('suggestions').optional().isLength({ max: 1000 }).withMessage('建议不能超过1000字符')
  ],
  validateRequest,
  professorEvaluationController.submitScore
);

// 获取评分标准和参考
router.get('/expert/criteria/:dimensionId',
  authorize(['professor']),
  [
    param('dimensionId').isUUID().withMessage('维度ID必须是有效的UUID')
  ],
  validateRequest,
  professorEvaluationController.getEvaluationCriteria
);

// 获取专家评分统计
router.get('/expert/stats',
  authorize(['professor']),
  [
    query('courseId').optional().isUUID().withMessage('课程ID必须是有效的UUID'),
    query('academicYear').optional().isLength({ min: 4, max: 20 }).withMessage('学年格式不正确'),
    query('semester').optional().isIn(['spring', 'fall']).withMessage('学期必须是spring或fall')
  ],
  validateRequest,
  professorEvaluationController.getExpertScoreStats
);

// 批量评分
router.post('/expert/batch-score',
  authorize(['professor']),
  [
    body('scores').isArray({ min: 1 }).withMessage('评分数据必须是非空数组'),
    body('scores.*.evaluationId').isUUID().withMessage('评测ID必须是有效的UUID'),
    body('scores.*.dimensionId').isUUID().withMessage('维度ID必须是有效的UUID'),
    body('scores.*.studentId').isUUID().withMessage('学生ID必须是有效的UUID'),
    body('scores.*.totalScore').isFloat({ min: 0, max: 100 }).withMessage('总分必须在0-100之间')
  ],
  validateRequest,
  professorEvaluationController.batchSubmitScores
);

// ========== 学生视图路由 ==========

// 获取学生自己的综合测评列表
router.get('/student/my-evaluations',
  authorize(['student']),
  [
    query('page').optional().isInt({ min: 1 }).withMessage('页码必须是正整数'),
    query('limit').optional().isInt({ min: 1, max: 100 }).withMessage('每页数量必须在1-100之间'),
    query('status').optional().isIn(['draft', 'submitted', 'under_review', 'scored', 'appealed', 'completed']).withMessage('状态值不正确'),
    query('courseId').optional().isUUID().withMessage('课程ID必须是有效的UUID'),
    query('academicYear').optional().isLength({ min: 4, max: 20 }).withMessage('学年格式不正确'),
    query('semester').optional().isIn(['spring', 'fall']).withMessage('学期必须是spring或fall')
  ],
  validateRequest,
  studentEvaluationController.getMyEvaluations
);

// 获取单个评测详情
router.get('/student/:id/detail',
  authorize(['student']),
  [
    param('id').isUUID().withMessage('评测ID必须是有效的UUID')
  ],
  validateRequest,
  studentEvaluationController.getMyEvaluationDetail
);

// 提交材料
router.post('/student/:evaluationId/dimension/:dimensionId/material',
  authorize(['student']),
  [
    param('evaluationId').isUUID().withMessage('评测ID必须是有效的UUID'),
    param('dimensionId').isUUID().withMessage('维度ID必须是有效的UUID'),
    body('materialType').isIn(['document', 'portfolio', 'report', 'certificate', 'video', 'other']).withMessage('材料类型不正确'),
    body('title').isLength({ min: 1, max: 200 }).withMessage('材料标题长度必须在1-200字符之间'),
    body('description').optional().isLength({ max: 1000 }).withMessage('材料描述不能超过1000字符'),
    body('files').optional().isArray().withMessage('文件列表必须是数组'),
    body('content').optional().isLength({ max: 10000 }).withMessage('内容不能超过10000字符')
  ],
  validateRequest,
  studentEvaluationController.submitMaterial
);

// 更新材料
router.put('/student/material/:materialId',
  authorize(['student']),
  [
    param('materialId').isUUID().withMessage('材料ID必须是有效的UUID'),
    body('title').optional().isLength({ min: 1, max: 200 }).withMessage('材料标题长度必须在1-200字符之间'),
    body('description').optional().isLength({ max: 1000 }).withMessage('材料描述不能超过1000字符'),
    body('files').optional().isArray().withMessage('文件列表必须是数组'),
    body('content').optional().isLength({ max: 10000 }).withMessage('内容不能超过10000字符')
  ],
  validateRequest,
  studentEvaluationController.updateMaterial
);

// 删除材料
router.delete('/student/material/:materialId',
  authorize(['student']),
  [
    param('materialId').isUUID().withMessage('材料ID必须是有效的UUID')
  ],
  validateRequest,
  studentEvaluationController.deleteMaterial
);

// 查询评测结果
router.get('/student/:evaluationId/results',
  authorize(['student']),
  [
    param('evaluationId').isUUID().withMessage('评测ID必须是有效的UUID')
  ],
  validateRequest,
  studentEvaluationController.getEvaluationResults
);

// 提交申诉
router.post('/student/:evaluationId/appeal',
  authorize(['student']),
  [
    param('evaluationId').isUUID().withMessage('评测ID必须是有效的UUID'),
    body('appealType').isIn(['score_dispute', 'process_violation', 'bias_complaint', 'other']).withMessage('申诉类型不正确'),
    body('title').isLength({ min: 1, max: 200 }).withMessage('申诉标题长度必须在1-200字符之间'),
    body('content').isLength({ min: 10, max: 2000 }).withMessage('申诉内容长度必须在10-2000字符之间'),
    body('reason').isLength({ min: 10, max: 1000 }).withMessage('申诉理由长度必须在10-1000字符之间'),
    body('evidence').optional().isArray().withMessage('证据必须是数组')
  ],
  validateRequest,
  studentEvaluationController.submitAppeal
);

// 获取申诉记录
router.get('/student/appeals',
  authorize(['student']),
  [
    query('page').optional().isInt({ min: 1 }).withMessage('页码必须是正整数'),
    query('limit').optional().isInt({ min: 1, max: 100 }).withMessage('每页数量必须在1-100之间'),
    query('status').optional().isIn(['pending', 'under_review', 'accepted', 'rejected', 'resolved']).withMessage('状态值不正确'),
    query('evaluationId').optional().isUUID().withMessage('评测ID必须是有效的UUID')
  ],
  validateRequest,
  studentEvaluationController.getMyAppeals
);

// 获取进度跟踪
router.get('/student/:evaluationId/progress',
  authorize(['student']),
  [
    param('evaluationId').isUUID().withMessage('评测ID必须是有效的UUID')
  ],
  validateRequest,
  studentEvaluationController.getEvaluationProgress
);

// ========== 教务秘书视图路由 ==========

// 配置评测方案
router.put('/secretary/:evaluationId/scheme',
  authorize(['secretary']),
  [
    param('evaluationId').isUUID().withMessage('评测ID必须是有效的UUID'),
    body('dimensions').isArray({ min: 1 }).withMessage('评测维度必须是非空数组'),
    body('dimensions.*.dimension').isIn(['moral', 'academic', 'innovation']).withMessage('维度类型不正确'),
    body('dimensions.*.dimensionName').isLength({ min: 1, max: 50 }).withMessage('维度名称长度必须在1-50字符之间'),
    body('dimensions.*.weight').isFloat({ min: 0, max: 1 }).withMessage('权重必须在0-1之间'),
    body('weights').isObject().withMessage('权重配置必须是对象')
  ],
  validateRequest,
  secretaryEvaluationController.configureEvaluationScheme
);

// 管理专家小组
router.post('/secretary/:evaluationId/expert-panel',
  authorize(['secretary']),
  [
    param('evaluationId').isUUID().withMessage('评测ID必须是有效的UUID'),
    body('assignments').isArray({ min: 1 }).withMessage('专家分配必须是非空数组'),
    body('assignments.*.expertId').isUUID().withMessage('专家ID必须是有效的UUID'),
    body('assignments.*.studentId').isUUID().withMessage('学生ID必须是有效的UUID'),
    body('assignments.*.dimensions').isArray({ min: 1 }).withMessage('分配维度必须是非空数组'),
    body('assignments.*.role').optional().isIn(['primary', 'secondary', 'reviewer']).withMessage('专家角色不正确'),
    body('assignments.*.weight').optional().isFloat({ min: 0, max: 1 }).withMessage('权重必须在0-1之间')
  ],
  validateRequest,
  secretaryEvaluationController.manageExpertPanel
);

// 收集和审核材料
router.get('/secretary/materials',
  authorize(['secretary']),
  [
    query('page').optional().isInt({ min: 1 }).withMessage('页码必须是正整数'),
    query('limit').optional().isInt({ min: 1, max: 100 }).withMessage('每页数量必须在1-100之间'),
    query('status').optional().isIn(['draft', 'submitted', 'reviewed', 'approved', 'rejected']).withMessage('状态值不正确'),
    query('evaluationId').optional().isUUID().withMessage('评测ID必须是有效的UUID'),
    query('studentId').optional().isUUID().withMessage('学生ID必须是有效的UUID'),
    query('dimensionId').optional().isUUID().withMessage('维度ID必须是有效的UUID'),
    query('materialType').optional().isIn(['document', 'portfolio', 'report', 'certificate', 'video', 'other']).withMessage('材料类型不正确')
  ],
  validateRequest,
  secretaryEvaluationController.reviewMaterials
);

// 审核单个材料
router.put('/secretary/material/:materialId/review',
  authorize(['secretary']),
  [
    param('materialId').isUUID().withMessage('材料ID必须是有效的UUID'),
    body('status').isIn(['reviewed', 'approved', 'rejected']).withMessage('审核状态不正确'),
    body('comments').optional().isLength({ max: 1000 }).withMessage('审核意见不能超过1000字符')
  ],
  validateRequest,
  secretaryEvaluationController.reviewMaterial
);

// 批量审核材料
router.post('/secretary/materials/batch-review',
  authorize(['secretary']),
  [
    body('materials').isArray({ min: 1 }).withMessage('材料数据必须是非空数组'),
    body('materials.*.materialId').isUUID().withMessage('材料ID必须是有效的UUID'),
    body('materials.*.status').isIn(['reviewed', 'approved', 'rejected']).withMessage('审核状态不正确'),
    body('materials.*.comments').optional().isLength({ max: 1000 }).withMessage('审核意见不能超过1000字符')
  ],
  validateRequest,
  secretaryEvaluationController.batchReviewMaterials
);

// 计算和发布结果
router.post('/secretary/:evaluationId/publish-results',
  authorize(['secretary']),
  [
    param('evaluationId').isUUID().withMessage('评测ID必须是有效的UUID')
  ],
  validateRequest,
  secretaryEvaluationController.calculateAndPublishResults
);

// 处理申诉
router.put('/secretary/appeal/:appealId/handle',
  authorize(['secretary']),
  [
    param('appealId').isUUID().withMessage('申诉ID必须是有效的UUID'),
    body('status').isIn(['under_review', 'accepted', 'rejected', 'resolved']).withMessage('处理状态不正确'),
    body('resolution').optional().isLength({ max: 2000 }).withMessage('处理结果不能超过2000字符'),
    body('requiresRescoring').optional().isBoolean().withMessage('是否需要重新评分必须是布尔值')
  ],
  validateRequest,
  secretaryEvaluationController.handleAppeal
);

// 获取评测统计数据
router.get('/secretary/statistics',
  authorize(['secretary']),
  [
    query('courseId').optional().isUUID().withMessage('课程ID必须是有效的UUID'),
    query('academicYear').optional().isLength({ min: 4, max: 20 }).withMessage('学年格式不正确'),
    query('semester').optional().isIn(['spring', 'fall']).withMessage('学期必须是spring或fall')
  ],
  validateRequest,
  secretaryEvaluationController.getEvaluationStatistics
);

// 获取专家池
router.get('/secretary/expert-pool',
  authorize(['secretary']),
  [
    query('department').optional().isLength({ min: 1, max: 100 }).withMessage('院系名称长度必须在1-100字符之间'),
    query('role').optional().isIn(['professor']).withMessage('角色必须是professor')
  ],
  validateRequest,
  secretaryEvaluationController.getExpertPool
);

// ========== 领导视图路由 ==========

// 公平性监控
router.get('/leader/fairness-monitor',
  authorize(['leader']),
  [
    query('courseId').optional().isUUID().withMessage('课程ID必须是有效的UUID'),
    query('academicYear').optional().isLength({ min: 4, max: 20 }).withMessage('学年格式不正确'),
    query('semester').optional().isIn(['spring', 'fall']).withMessage('学期必须是spring或fall'),
    query('expertId').optional().isUUID().withMessage('专家ID必须是有效的UUID')
  ],
  validateRequest,
  leaderEvaluationController.monitorFairness
);

// 结果分析
router.get('/leader/outcome-analysis',
  authorize(['leader']),
  [
    query('courseId').optional().isUUID().withMessage('课程ID必须是有效的UUID'),
    query('academicYear').optional().isLength({ min: 4, max: 20 }).withMessage('学年格式不正确'),
    query('semester').optional().isIn(['spring', 'fall']).withMessage('学期必须是spring或fall'),
    query('compareWith').optional().matches(/^\d{4}-\d{4}-(spring|fall)$/).withMessage('对比期间格式不正确')
  ],
  validateRequest,
  leaderEvaluationController.analyzeOutcomes
);

// 政策评估
router.get('/leader/policy-evaluation',
  authorize(['leader']),
  [
    query('policyType').optional().isLength({ min: 1, max: 50 }).withMessage('政策类型长度必须在1-50字符之间'),
    query('startDate').optional().isISO8601().withMessage('开始日期格式不正确'),
    query('endDate').optional().isISO8601().withMessage('结束日期格式不正确'),
    query('courseId').optional().isUUID().withMessage('课程ID必须是有效的UUID')
  ],
  validateRequest,
  leaderEvaluationController.evaluatePolicy
);

// 系统健康度检查
router.get('/leader/system-health',
  authorize(['leader']),
  leaderEvaluationController.systemHealthCheck
);

export default router;