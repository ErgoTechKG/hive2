import { DataTypes } from 'sequelize';
import sequelize from '../config/database-sqlite.js';

// 专家分配表
const ExpertAssignment = sequelize.define('ExpertAssignment', {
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
  // 分配的维度
  dimensions: {
    type: DataTypes.TEXT,
    allowNull: false,
    get() {
      const value = this.getDataValue('dimensions');
      return value ? JSON.parse(value) : [];
    },
    set(val) {
      this.setDataValue('dimensions', JSON.stringify(val || []));
    }
  },
  // 分配状态
  status: {
    type: DataTypes.ENUM('assigned', 'accepted', 'in_progress', 'completed', 'declined'),
    allowNull: false,
    defaultValue: 'assigned'
  },
  // 专家角色
  expertRole: {
    type: DataTypes.ENUM('primary', 'secondary', 'reviewer'),
    allowNull: false,
    defaultValue: 'primary'
  },
  // 权重（用于多专家评分的权重分配）
  weight: {
    type: DataTypes.DECIMAL(3, 2),
    allowNull: false,
    defaultValue: 1.0,
    validate: {
      min: 0,
      max: 1
    }
  },
  // 分配备注
  assignmentNotes: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  // 接受时间
  acceptedAt: {
    type: DataTypes.DATE,
    allowNull: true
  },
  // 完成时间
  completedAt: {
    type: DataTypes.DATE,
    allowNull: true
  },
  // 分配人
  assignedBy: {
    type: DataTypes.UUID,
    allowNull: false,
    references: {
      model: 'users',
      key: 'id'
    }
  },
  // 分配时间
  assignedAt: {
    type: DataTypes.DATE,
    allowNull: false,
    defaultValue: DataTypes.NOW
  },
  // 截止时间
  deadline: {
    type: DataTypes.DATE,
    allowNull: true
  },
  // 是否主要负责人
  isPrimary: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  }
}, {
  tableName: 'expert_assignments',
  timestamps: true,
  indexes: [
    {
      fields: ['evaluationId']
    },
    {
      fields: ['expertId']
    },
    {
      fields: ['studentId']
    },
    {
      fields: ['status']
    },
    {
      fields: ['expertRole']
    },
    {
      unique: true,
      fields: ['evaluationId', 'expertId', 'studentId']
    }
  ]
});

export default ExpertAssignment;