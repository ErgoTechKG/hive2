import { DataTypes } from 'sequelize';
import sequelize from '../config/database-sqlite.js';

// 评分表
const EvaluationScore = sequelize.define('EvaluationScore', {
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
  dimensionId: {
    type: DataTypes.UUID,
    allowNull: false,
    references: {
      model: 'evaluation_dimensions',
      key: 'id'
    }
  },
  expertId: {
    type: DataTypes.UUID,
    allowNull: false,
    references: {
      model: 'users',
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
  // 分项得分
  scores: {
    type: DataTypes.TEXT,
    allowNull: true,
    get() {
      const value = this.getDataValue('scores');
      return value ? JSON.parse(value) : {};
    },
    set(val) {
      this.setDataValue('scores', JSON.stringify(val || {}));
    }
  },
  // 总分
  totalScore: {
    type: DataTypes.DECIMAL(5, 2),
    allowNull: true,
    validate: {
      min: 0,
      max: 100
    }
  },
  // 评价等级
  grade: {
    type: DataTypes.ENUM('优秀', '良好', '合格', '不合格'),
    allowNull: true
  },
  // 评价意见
  comments: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  // 建议
  suggestions: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  // 评分状态
  status: {
    type: DataTypes.ENUM('draft', 'submitted', 'reviewed', 'finalized'),
    allowNull: false,
    defaultValue: 'draft'
  },
  // 是否有效
  isValid: {
    type: DataTypes.BOOLEAN,
    defaultValue: true
  },
  // 评分时间
  scoredAt: {
    type: DataTypes.DATE,
    allowNull: true
  },
  // 提交时间
  submittedAt: {
    type: DataTypes.DATE,
    allowNull: true
  }
}, {
  tableName: 'evaluation_scores',
  timestamps: true,
  indexes: [
    {
      fields: ['evaluationId']
    },
    {
      fields: ['dimensionId']
    },
    {
      fields: ['expertId']
    },
    {
      fields: ['studentId']
    },
    {
      fields: ['status']
    }
  ]
});

export default EvaluationScore;