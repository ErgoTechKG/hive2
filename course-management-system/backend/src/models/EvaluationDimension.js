import { DataTypes } from 'sequelize';
import sequelize from '../config/database-sqlite.js';

// 评测维度表
const EvaluationDimension = sequelize.define('EvaluationDimension', {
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
  dimension: {
    type: DataTypes.ENUM('moral', 'academic', 'innovation'),
    allowNull: false,
    comment: '评测维度：思想品德、学业表现、创新能力'
  },
  dimensionName: {
    type: DataTypes.STRING(50),
    allowNull: false,
    comment: '维度名称'
  },
  // 该维度得分
  score: {
    type: DataTypes.DECIMAL(5, 2),
    allowNull: true,
    validate: {
      min: 0,
      max: 100
    }
  },
  // 权重
  weight: {
    type: DataTypes.DECIMAL(3, 2),
    allowNull: false,
    defaultValue: 0.33,
    validate: {
      min: 0,
      max: 1
    }
  },
  // 评分标准
  criteria: {
    type: DataTypes.TEXT,
    allowNull: true,
    get() {
      const value = this.getDataValue('criteria');
      return value ? JSON.parse(value) : null;
    },
    set(val) {
      this.setDataValue('criteria', val ? JSON.stringify(val) : null);
    }
  },
  // 评价描述
  description: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  // 是否必需
  required: {
    type: DataTypes.BOOLEAN,
    defaultValue: true
  },
  // 排序
  sortOrder: {
    type: DataTypes.INTEGER,
    defaultValue: 0
  }
}, {
  tableName: 'evaluation_dimensions',
  timestamps: true,
  indexes: [
    {
      fields: ['evaluationId']
    },
    {
      fields: ['dimension']
    },
    {
      fields: ['sortOrder']
    }
  ]
});

export default EvaluationDimension;