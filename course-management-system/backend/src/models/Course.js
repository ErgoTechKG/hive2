import { DataTypes } from 'sequelize';
import sequelize from '../config/database-sqlite.js';

const Course = sequelize.define('Course', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  code: {
    type: DataTypes.STRING(20),
    allowNull: false,
    unique: true,
    validate: {
      len: [3, 20]
    }
  },
  name: {
    type: DataTypes.STRING(200),
    allowNull: false,
    validate: {
      len: [1, 200]
    }
  },
  description: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  credits: {
    type: DataTypes.INTEGER,
    allowNull: false,
    validate: {
      min: 1,
      max: 10
    }
  },
  semester: {
    type: DataTypes.STRING(20),
    allowNull: false
  },
  year: {
    type: DataTypes.INTEGER,
    allowNull: false,
    validate: {
      min: 2020,
      max: 2030
    }
  },
  capacity: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 30,
    validate: {
      min: 1,
      max: 200
    }
  },
  enrolled: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
    validate: {
      min: 0
    }
  },
  type: {
    type: DataTypes.ENUM('lecture', 'lab', 'seminar', 'workshop', 'rotation'),
    allowNull: false,
    defaultValue: 'lecture'
  },
  status: {
    type: DataTypes.ENUM('draft', 'published', 'active', 'completed', 'cancelled'),
    allowNull: false,
    defaultValue: 'draft'
  },
  schedule: {
    type: DataTypes.TEXT,
    allowNull: true,
    comment: 'Schedule information including days, times, and locations',
    get() {
      const value = this.getDataValue('schedule');
      return value ? JSON.parse(value) : null;
    },
    set(val) {
      this.setDataValue('schedule', val ? JSON.stringify(val) : null);
    }
  },
  prerequisites: {
    type: DataTypes.TEXT,
    defaultValue: '[]',
    get() {
      const value = this.getDataValue('prerequisites');
      return value ? JSON.parse(value) : [];
    },
    set(val) {
      this.setDataValue('prerequisites', JSON.stringify(val || []));
    }
  },
  tags: {
    type: DataTypes.TEXT,
    defaultValue: '[]',
    get() {
      const value = this.getDataValue('tags');
      return value ? JSON.parse(value) : [];
    },
    set(val) {
      this.setDataValue('tags', JSON.stringify(val || []));
    }
  },
  resources: {
    type: DataTypes.TEXT,
    allowNull: true,
    comment: 'Course resources including materials, links, etc.',
    get() {
      const value = this.getDataValue('resources');
      return value ? JSON.parse(value) : null;
    },
    set(val) {
      this.setDataValue('resources', val ? JSON.stringify(val) : null);
    }
  },
  startDate: {
    type: DataTypes.DATE,
    allowNull: true
  },
  endDate: {
    type: DataTypes.DATE,
    allowNull: true
  },
  professorId: {
    type: DataTypes.UUID,
    allowNull: false,
    references: {
      model: 'users',
      key: 'id'
    }
  }
}, {
  tableName: 'courses',
  timestamps: true,
  indexes: [
    {
      fields: ['code']
    },
    {
      fields: ['professorId']
    },
    {
      fields: ['type']
    },
    {
      fields: ['status']
    },
    {
      fields: ['semester', 'year']
    }
  ]
});

export default Course;