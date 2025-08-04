# 综合测评系统 API 文档

## 概述

综合测评系统是一个多角色、多维度的学生综合评价系统，支持四种用户角色：教授/专家、学生、教务秘书和领导。

## 功能特性

### 1. 多维度评测
- **思想品德** (moral): 评估学生的思想品德表现
- **学业表现** (academic): 评估学生的学术成就和学习能力  
- **创新能力** (innovation): 评估学生的创新思维和实践能力

### 2. 角色权限
- **教授/专家**: 评分、查看分配的学生、获取评分标准
- **学生**: 提交材料、查看结果、提交申诉、跟踪进度
- **教务秘书**: 配置评测方案、管理专家组、审核材料、处理申诉
- **领导**: 公平性监控、结果分析、政策评估、系统健康检查

### 3. 完整工作流程
1. 教务秘书创建综合测评记录
2. 配置评测维度和权重
3. 分配专家评委
4. 学生提交评测材料
5. 教务秘书审核材料
6. 专家进行评分
7. 系统计算最终成绩
8. 学生查看结果并可提交申诉
9. 领导监控整个过程的公平性

## API 端点

### 基础路径
```
/api/comprehensive-evaluations
```

## 通用综合测评路由

### 创建综合测评
```http
POST /api/comprehensive-evaluations
```
**权限**: secretary, leader
**请求体**:
```json
{
  "courseId": "uuid",
  "studentId": "uuid", 
  "academicYear": "2023-2024",
  "semester": "spring",
  "weights": {
    "moral": 0.3,
    "academic": 0.5,
    "innovation": 0.2
  }
}
```

### 获取综合测评列表
```http
GET /api/comprehensive-evaluations?page=1&limit=10&status=completed
```
**权限**: 所有用户（根据角色过滤数据）

### 获取单个综合测评详情
```http
GET /api/comprehensive-evaluations/:id
```
**权限**: 相关用户（学生本人、分配的专家、教务秘书、领导）

### 更新综合测评
```http
PUT /api/comprehensive-evaluations/:id
```
**权限**: secretary, leader

### 计算最终成绩
```http
POST /api/comprehensive-evaluations/:id/calculate
```
**权限**: secretary, leader

### 获取统计数据
```http
GET /api/comprehensive-evaluations/stats/overview
```
**权限**: secretary, leader

## 教授/专家视图路由

### 获取分配的评测任务
```http
GET /api/comprehensive-evaluations/expert/assignments
```
**权限**: professor

### 获取学生详细信息
```http
GET /api/comprehensive-evaluations/expert/:evaluationId/student/:studentId
```
**权限**: professor（仅限分配的专家）

### 提交评分
```http
POST /api/comprehensive-evaluations/expert/:evaluationId/dimension/:dimensionId/student/:studentId/score
```
**权限**: professor
**请求体**:
```json
{
  "scores": {
    "criteria1": 85,
    "criteria2": 90
  },
  "totalScore": 87.5,
  "grade": "良好",
  "comments": "学生表现良好，有进步空间",
  "suggestions": "建议加强实践能力"
}
```

### 获取评分标准
```http
GET /api/comprehensive-evaluations/expert/criteria/:dimensionId
```
**权限**: professor

### 获取专家评分统计
```http
GET /api/comprehensive-evaluations/expert/stats
```
**权限**: professor

### 批量评分
```http
POST /api/comprehensive-evaluations/expert/batch-score
```
**权限**: professor

## 学生视图路由

### 获取我的综合测评
```http
GET /api/comprehensive-evaluations/student/my-evaluations
```
**权限**: student

### 获取评测详情
```http
GET /api/comprehensive-evaluations/student/:id/detail
```
**权限**: student（仅限本人）

### 提交材料
```http
POST /api/comprehensive-evaluations/student/:evaluationId/dimension/:dimensionId/material
```
**权限**: student
**请求体**:
```json
{
  "materialType": "document",
  "title": "学术论文",
  "description": "发表在期刊上的学术论文",
  "files": [
    {
      "name": "paper.pdf",
      "url": "https://example.com/paper.pdf",
      "size": 1048576
    }
  ],
  "content": "论文摘要和主要内容..."
}
```

### 更新材料
```http
PUT /api/comprehensive-evaluations/student/material/:materialId
```
**权限**: student（仅限本人）

### 删除材料
```http
DELETE /api/comprehensive-evaluations/student/material/:materialId
```
**权限**: student（仅限本人）

### 查询评测结果
```http
GET /api/comprehensive-evaluations/student/:evaluationId/results
```
**权限**: student（仅限本人且评测已完成）

### 提交申诉
```http
POST /api/comprehensive-evaluations/student/:evaluationId/appeal
```
**权限**: student
**请求体**:
```json
{
  "appealType": "score_dispute",
  "title": "对创新能力评分的申诉", 
  "content": "我认为我的创新能力评分偏低...",
  "reason": "评分与实际情况不符",
  "evidence": [
    {
      "type": "document",
      "name": "专利证书.pdf",
      "url": "https://example.com/patent.pdf"
    }
  ]
}
```

### 获取申诉记录
```http
GET /api/comprehensive-evaluations/student/appeals
```
**权限**: student

### 获取进度跟踪
```http
GET /api/comprehensive-evaluations/student/:evaluationId/progress
```
**权限**: student

## 教务秘书视图路由

### 配置评测方案
```http
PUT /api/comprehensive-evaluations/secretary/:evaluationId/scheme
```
**权限**: secretary
**请求体**:
```json
{
  "dimensions": [
    {
      "dimension": "moral",
      "dimensionName": "思想品德",
      "weight": 0.3,
      "criteria": {
        "ethics": "道德品质",
        "social": "社会责任"
      },
      "description": "评估学生思想品德",
      "required": true
    }
  ],
  "weights": {
    "moral": 0.3,
    "academic": 0.5, 
    "innovation": 0.2
  }
}
```

### 管理专家小组
```http
POST /api/comprehensive-evaluations/secretary/:evaluationId/expert-panel
```
**权限**: secretary
**请求体**:
```json
{
  "assignments": [
    {
      "expertId": "uuid",
      "studentId": "uuid",
      "dimensions": ["moral", "academic"],
      "role": "primary",
      "weight": 1.0,
      "deadline": "2024-12-31T23:59:59Z",
      "isPrimary": true,
      "notes": "主要负责思想品德和学业表现评测"
    }
  ]
}
```

### 审核材料
```http
GET /api/comprehensive-evaluations/secretary/materials
PUT /api/comprehensive-evaluations/secretary/material/:materialId/review
POST /api/comprehensive-evaluations/secretary/materials/batch-review
```
**权限**: secretary

### 计算和发布结果
```http
POST /api/comprehensive-evaluations/secretary/:evaluationId/publish-results
```
**权限**: secretary

### 处理申诉
```http
PUT /api/comprehensive-evaluations/secretary/appeal/:appealId/handle
```
**权限**: secretary
**请求体**:
```json
{
  "status": "accepted",
  "resolution": "经审核，申诉理由成立，同意重新评分",
  "requiresRescoring": true
}
```

### 获取统计数据
```http
GET /api/comprehensive-evaluations/secretary/statistics
```
**权限**: secretary

### 获取专家池
```http
GET /api/comprehensive-evaluations/secretary/expert-pool
```
**权限**: secretary

## 领导视图路由

### 公平性监控
```http
GET /api/comprehensive-evaluations/leader/fairness-monitor
```
**权限**: leader
**返回数据**:
```json
{
  "expertScoreDistribution": [...],
  "gradeDistribution": [...],
  "dimensionCorrelation": [...],
  "outliers": [...],
  "appealTrends": [...],
  "fairnessMetrics": {
    "totalScores": 150,
    "avgScore": "82.5",
    "outlierCount": 3,
    "outlierPercentage": "2.0"
  }
}
```

### 结果分析
```http
GET /api/comprehensive-evaluations/leader/outcome-analysis?compareWith=2022-2023-spring
```
**权限**: leader

### 政策评估
```http
GET /api/comprehensive-evaluations/leader/policy-evaluation
```
**权限**: leader

### 系统健康检查
```http
GET /api/comprehensive-evaluations/leader/system-health
```
**权限**: leader
**返回数据**:
```json
{
  "healthScore": 85,
  "healthLevel": "良好",
  "issues": [
    "存在少量未分配专家的评测"
  ],
  "activityMetrics": {...},
  "performanceMetrics": {...},
  "dataQualityMetrics": {...},
  "errorMetrics": {...}
}
```

## 数据模型

### ComprehensiveEvaluation (综合测评)
```json
{
  "id": "uuid",
  "courseId": "uuid",
  "studentId": "uuid", 
  "academicYear": "2023-2024",
  "semester": "spring",
  "status": "completed",
  "finalScore": 87.5,
  "finalGrade": "良好", 
  "weights": {
    "moral": 0.3,
    "academic": 0.5,
    "innovation": 0.2
  },
  "submittedAt": "2024-01-15T10:30:00Z",
  "completedAt": "2024-02-15T16:45:00Z",
  "remarks": "综合表现良好"
}
```

### EvaluationDimension (评测维度)
```json
{
  "id": "uuid",
  "evaluationId": "uuid",
  "dimension": "moral",
  "dimensionName": "思想品德",
  "score": 85.0,
  "weight": 0.3,
  "criteria": {
    "ethics": "道德品质",
    "social": "社会责任"
  },
  "description": "评估学生思想品德表现",
  "required": true,
  "sortOrder": 1
}
```

### EvaluationMaterial (评测材料)
```json
{
  "id": "uuid",
  "evaluationId": "uuid",
  "dimensionId": "uuid",
  "studentId": "uuid",
  "materialType": "document",
  "title": "学术论文",
  "description": "发表的学术论文",
  "files": [...],
  "content": "论文内容...",
  "status": "approved",
  "reviewComments": "材料完整，符合要求",
  "reviewedBy": "uuid",
  "reviewedAt": "2024-01-20T14:30:00Z",
  "submittedAt": "2024-01-15T10:30:00Z"
}
```

### EvaluationScore (评分)
```json
{
  "id": "uuid",
  "evaluationId": "uuid",
  "dimensionId": "uuid", 
  "expertId": "uuid",
  "studentId": "uuid",
  "scores": {
    "criteria1": 85,
    "criteria2": 90
  },
  "totalScore": 87.5,
  "grade": "良好",
  "comments": "表现良好，有进步空间",
  "suggestions": "建议加强实践能力",
  "status": "submitted",
  "scoredAt": "2024-02-10T15:20:00Z",
  "submittedAt": "2024-02-10T15:25:00Z"
}
```

### EvaluationAppeal (申诉)
```json
{
  "id": "uuid",
  "evaluationId": "uuid",
  "studentId": "uuid",
  "appealType": "score_dispute",
  "title": "对评分的申诉",
  "content": "申诉内容...",
  "reason": "申诉理由...",
  "evidence": [...],
  "status": "resolved",
  "resolution": "处理结果...",
  "handledBy": "uuid",
  "handledAt": "2024-02-20T10:15:00Z",
  "submittedAt": "2024-02-16T09:30:00Z",
  "priority": "medium",
  "requiresRescoring": false
}
```

### ExpertAssignment (专家分配)
```json
{
  "id": "uuid",
  "evaluationId": "uuid",
  "expertId": "uuid",
  "studentId": "uuid", 
  "dimensions": ["moral", "academic"],
  "status": "completed",
  "expertRole": "primary",
  "weight": 1.0,
  "assignmentNotes": "负责思想品德和学业表现评测",
  "acceptedAt": "2024-01-18T09:00:00Z",
  "completedAt": "2024-02-10T16:00:00Z",
  "assignedBy": "uuid",
  "assignedAt": "2024-01-15T14:30:00Z",
  "deadline": "2024-02-15T23:59:59Z",
  "isPrimary": true
}
```

## 状态说明

### 评测状态 (ComprehensiveEvaluation.status)
- `draft`: 草稿状态
- `submitted`: 学生已提交材料
- `under_review`: 审核中
- `scored`: 已评分
- `appealed`: 申诉中
- `completed`: 已完成

### 材料状态 (EvaluationMaterial.status)
- `draft`: 草稿
- `submitted`: 已提交
- `reviewed`: 已审核
- `approved`: 已通过
- `rejected`: 已拒绝

### 评分状态 (EvaluationScore.status)
- `draft`: 草稿
- `submitted`: 已提交
- `reviewed`: 已审核
- `finalized`: 已最终确定

### 申诉状态 (EvaluationAppeal.status)
- `pending`: 待处理
- `under_review`: 审核中
- `accepted`: 已接受
- `rejected`: 已拒绝
- `resolved`: 已解决

### 专家分配状态 (ExpertAssignment.status)
- `assigned`: 已分配
- `accepted`: 已接受
- `in_progress`: 进行中
- `completed`: 已完成
- `declined`: 已拒绝

## 错误处理

所有API遵循统一的错误响应格式：

```json
{
  "success": false,
  "message": "错误信息",
  "errors": [
    {
      "field": "fieldName",
      "message": "具体错误信息"
    }
  ]
}
```

## 权限控制

- 所有路由都需要认证 (`authenticateToken`)
- 不同路由有不同的角色权限要求
- 数据访问基于用户角色和关联关系进行过滤

## 使用示例

### 完整评测流程示例

1. **教务秘书创建评测**
```bash
curl -X POST /api/comprehensive-evaluations \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "courseId": "course-uuid",
    "studentId": "student-uuid",
    "academicYear": "2023-2024", 
    "semester": "spring"
  }'
```

2. **配置评测方案**
```bash
curl -X PUT /api/comprehensive-evaluations/secretary/$EVAL_ID/scheme \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "dimensions": [...],
    "weights": {...}
  }'
```

3. **学生提交材料**
```bash
curl -X POST /api/comprehensive-evaluations/student/$EVAL_ID/dimension/$DIM_ID/material \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "materialType": "document",
    "title": "学术论文",
    "description": "..."
  }'
```

4. **专家评分**
```bash
curl -X POST /api/comprehensive-evaluations/expert/$EVAL_ID/dimension/$DIM_ID/student/$STUDENT_ID/score \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "totalScore": 87.5,
    "grade": "良好",
    "comments": "..."
  }'
```

5. **发布结果**
```bash
curl -X POST /api/comprehensive-evaluations/secretary/$EVAL_ID/publish-results \
  -H "Authorization: Bearer $TOKEN"
```

## 注意事项

1. 所有时间字段使用ISO 8601格式
2. UUID字段必须是有效的UUID v4格式
3. 分数范围为0-100
4. 权重总和应该等于1.0
5. 文件上传需要额外的文件处理逻辑
6. 系统支持中文界面和错误信息
7. 评测过程具有严格的状态控制和权限检查