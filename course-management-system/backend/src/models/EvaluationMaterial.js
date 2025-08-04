import { DataTypes } from 'sequelize';
import sequelize from '../config/database-sqlite.js';

// 评测材料表
const EvaluationMaterial = sequelize.define('EvaluationMaterial', {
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
    allowNull: true,
    references: {
      model: 'evaluation_dimensions',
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
  materialType: {
    type: DataTypes.ENUM('document', 'portfolio', 'report', 'certificate', 'video', 'other'),
    allowNull: false,
    comment: '材料类型'
  },
  title: {
    type: DataTypes.STRING(200),
    allowNull: false,
    comment: '材料标题'
  },
  description: {
    type: DataTypes.TEXT,
    allowNull: true,
    comment: '材料描述'
  },
  // 文件信息
  files: {
    type: DataTypes.TEXT,
    allowNull: true,
    get() {
      const value = this.getDataValue('files');
      return value ? JSON.parse(value) : [];
    },
    set(val) {
      this.setDataValue('files', JSON.stringify(val || []));
    }
  },
  // 内容
  content: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  // 提交状态
  status: {
    type: DataTypes.ENUM('draft', 'submitted', 'reviewed', 'approved', 'rejected'),
    allowNull: false,
    defaultValue: 'draft'
  },
  // 审核意见
  reviewComments: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  // 审核人
  reviewedBy: {
    type: DataTypes.UUID,
    allowNull: true,
    references: {
      model: 'users',
      key: 'id'
    }
  },
  // 审核时间
  reviewedAt: {
    type: DataTypes.DATE,
    allowNull: true
  },
  // 提交时间
  submittedAt: {
    type: DataTypes.DATE,
    allowNull: true
  },
  // 是否公开
  isPublic: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  },
  // 排序
  sortOrder: {
    type: DataTypes.INTEGER,
    defaultValue: 0
  }
}, {
  tableName: 'evaluation_materials',
  timestamps: true,
  indexes: [
    {
      fields: ['evaluationId']
    },
    {
      fields: ['dimensionId']
    },
    {
      fields: ['studentId']
    },
    {
      fields: ['status']
    },
    {
      fields: ['materialType']
    }
  ]
});

export default EvaluationMaterial;