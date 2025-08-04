import { DataTypes } from 'sequelize';
import sequelize from '../config/database-sqlite.js';

// 申诉表
const EvaluationAppeal = sequelize.define('EvaluationAppeal', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  evaluationId: {
    type: DataTypes.UUID,
    allowNull: false,
    references: {
      model: 'comprehensive_evaluations',
      key: 'id'
    }
  },
  studentId: {
    type: DataTypes.UUID,
    allowNull: false,
    references: {
      model: 'users',
      key: 'id'
    }
  },
  // 申诉类型
  appealType: {
    type: DataTypes.ENUM('score_dispute', 'process_violation', 'bias_complaint', 'other'),
    allowNull: false,
    comment: '申诉类型：分数争议、程序违规、偏见投诉、其他'
  },
  // 申诉标题
  title: {
    type: DataTypes.STRING(200),
    allowNull: false
  },
  // 申诉内容
  content: {
    type: DataTypes.TEXT,
    allowNull: false
  },
  // 申诉理由
  reason: {
    type: DataTypes.TEXT,
    allowNull: false
  },
  // 相关证据
  evidence: {
    type: DataTypes.TEXT,
    allowNull: true,
    get() {
      const value = this.getDataValue('evidence');
      return value ? JSON.parse(value) : [];
    },
    set(val) {
      this.setDataValue('evidence', JSON.stringify(val || []));
    }
  },
  // 申诉状态
  status: {
    type: DataTypes.ENUM('pending', 'under_review', 'accepted', 'rejected', 'resolved'),
    allowNull: false,
    defaultValue: 'pending'
  },
  // 处理结果
  resolution: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  // 处理人
  handledBy: {
    type: DataTypes.UUID,
    allowNull: true,
    references: {
      model: 'users',
      key: 'id'
    }
  },
  // 处理时间
  handledAt: {
    type: DataTypes.DATE,
    allowNull: true
  },
  // 提交时间
  submittedAt: {
    type: DataTypes.DATE,
    allowNull: true
  },
  // 优先级
  priority: {
    type: DataTypes.ENUM('low', 'medium', 'high', 'urgent'),
    allowNull: false,
    defaultValue: 'medium'
  },
  // 是否需要重新评分
  requiresRescoring: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  }
}, {
  tableName: 'evaluation_appeals',
  timestamps: true,
  indexes: [
    {
      fields: ['evaluationId']
    },
    {
      fields: ['studentId']
    },
    {
      fields: ['status']
    },
    {
      fields: ['appealType']
    },
    {
      fields: ['priority']
    }
  ]
});

export default EvaluationAppeal;