import { DataTypes } from 'sequelize';
import sequelize from '../config/database-sqlite.js';

// 综合测评主表
const ComprehensiveEvaluation = sequelize.define('ComprehensiveEvaluation', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  courseId: {
    type: DataTypes.UUID,
    allowNull: false,
    references: {
      model: 'courses',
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
  academicYear: {
    type: DataTypes.STRING(20),
    allowNull: false,
    comment: '学年'
  },
  semester: {
    type: DataTypes.ENUM('spring', 'fall'),
    allowNull: false,
    comment: '学期'
  },
  status: {
    type: DataTypes.ENUM('draft', 'submitted', 'under_review', 'scored', 'appealed', 'completed'),
    allowNull: false,
    defaultValue: 'draft',
    comment: '评测状态'
  },
  // 最终得分
  finalScore: {
    type: DataTypes.DECIMAL(5, 2),
    allowNull: true,
    validate: {
      min: 0,
      max: 100
    }
  },
  // 最终等级
  finalGrade: {
    type: DataTypes.ENUM('优秀', '良好', '合格', '不合格'),
    allowNull: true
  },
  // 计算权重配置
  weights: {
    type: DataTypes.TEXT,
    allowNull: true,
    get() {
      const value = this.getDataValue('weights');
      return value ? JSON.parse(value) : {
        moral: 0.3,      // 思想品德
        academic: 0.5,   // 学业表现  
        innovation: 0.2  // 创新能力
      };
    },
    set(val) {
      this.setDataValue('weights', JSON.stringify(val));
    }
  },
  // 提交时间
  submittedAt: {
    type: DataTypes.DATE,
    allowNull: true
  },
  // 完成时间
  completedAt: {
    type: DataTypes.DATE,
    allowNull: true
  },
  // 备注
  remarks: {
    type: DataTypes.TEXT,
    allowNull: true
  }
}, {
  tableName: 'comprehensive_evaluations',
  timestamps: true,
  indexes: [
    {
      fields: ['courseId']
    },
    {
      fields: ['studentId']
    },
    {
      fields: ['status']
    },
    {
      fields: ['academicYear', 'semester']
    }
  ]
});

export default ComprehensiveEvaluation;