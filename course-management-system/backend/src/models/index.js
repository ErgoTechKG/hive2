import sequelize from '../config/database-sqlite.js';
import User from './User.js';
import Course from './Course.js';
import ComprehensiveEvaluation from './ComprehensiveEvaluation.js';
import EvaluationDimension from './EvaluationDimension.js';
import EvaluationMaterial from './EvaluationMaterial.js';
import EvaluationScore from './EvaluationScore.js';
import EvaluationAppeal from './EvaluationAppeal.js';
import ExpertAssignment from './ExpertAssignment.js';

// Define associations
User.hasMany(Course, { foreignKey: 'professorId', as: 'courses' });
Course.belongsTo(User, { foreignKey: 'professorId', as: 'professor' });

// Course enrollment relationship (many-to-many)
const CourseEnrollment = sequelize.define('CourseEnrollment', {
  id: {
    type: sequelize.Sequelize.DataTypes.UUID,
    defaultValue: sequelize.Sequelize.DataTypes.UUIDV4,
    primaryKey: true
  },
  studentId: {
    type: sequelize.Sequelize.DataTypes.UUID,
    allowNull: false,
    references: {
      model: User,
      key: 'id'
    }
  },
  courseId: {
    type: sequelize.Sequelize.DataTypes.UUID,
    allowNull: false,
    references: {
      model: Course,
      key: 'id'
    }
  },
  enrollmentDate: {
    type: sequelize.Sequelize.DataTypes.DATE,
    defaultValue: sequelize.Sequelize.DataTypes.NOW
  },
  status: {
    type: sequelize.Sequelize.DataTypes.ENUM('enrolled', 'completed', 'dropped', 'failed'),
    defaultValue: 'enrolled'
  },
  grade: {
    type: sequelize.Sequelize.DataTypes.DECIMAL(5, 2),
    allowNull: true,
    validate: {
      min: 0,
      max: 100
    }
  }
}, {
  tableName: 'course_enrollments',
  timestamps: true,
  indexes: [
    {
      unique: true,
      fields: ['studentId', 'courseId']
    }
  ],
  // Fix SQLite foreign key issues
  hooks: {
    beforeSync: (options) => {
      if (sequelize.getDialect() === 'sqlite') {
        // Disable foreign key checks during sync
        sequelize.query('PRAGMA foreign_keys = OFF');
      }
    },
    afterSync: (options) => {
      if (sequelize.getDialect() === 'sqlite') {
        // Re-enable foreign key checks after sync
        sequelize.query('PRAGMA foreign_keys = ON');
      }
    }
  }
});

// Define many-to-many associations
User.belongsToMany(Course, { 
  through: CourseEnrollment, 
  foreignKey: 'studentId',
  otherKey: 'courseId',
  as: 'enrolledCourses'
});

Course.belongsToMany(User, { 
  through: CourseEnrollment, 
  foreignKey: 'courseId',
  otherKey: 'studentId',
  as: 'students'
});

// Direct associations for easier access
User.hasMany(CourseEnrollment, { foreignKey: 'studentId', as: 'enrollments' });
Course.hasMany(CourseEnrollment, { foreignKey: 'courseId', as: 'enrollments' });
CourseEnrollment.belongsTo(User, { foreignKey: 'studentId', as: 'student' });
CourseEnrollment.belongsTo(Course, { foreignKey: 'courseId', as: 'course' });

// Comprehensive Evaluation Associations
Course.hasMany(ComprehensiveEvaluation, {
  foreignKey: 'courseId',
  as: 'comprehensiveEvaluations'
});

ComprehensiveEvaluation.belongsTo(Course, {
  foreignKey: 'courseId',
  as: 'course'
});

User.hasMany(ComprehensiveEvaluation, {
  foreignKey: 'studentId',
  as: 'comprehensiveEvaluations'
});

ComprehensiveEvaluation.belongsTo(User, {
  foreignKey: 'studentId',
  as: 'student'
});

// Evaluation Dimension Associations
ComprehensiveEvaluation.hasMany(EvaluationDimension, {
  foreignKey: 'evaluationId',
  as: 'dimensions'
});

EvaluationDimension.belongsTo(ComprehensiveEvaluation, {
  foreignKey: 'evaluationId',
  as: 'evaluation'
});

// Evaluation Material Associations
ComprehensiveEvaluation.hasMany(EvaluationMaterial, {
  foreignKey: 'evaluationId',
  as: 'materials'
});

EvaluationMaterial.belongsTo(ComprehensiveEvaluation, {
  foreignKey: 'evaluationId',
  as: 'evaluation'
});

EvaluationDimension.hasMany(EvaluationMaterial, {
  foreignKey: 'dimensionId',
  as: 'materials'
});

EvaluationMaterial.belongsTo(EvaluationDimension, {
  foreignKey: 'dimensionId',
  as: 'dimension'
});

User.hasMany(EvaluationMaterial, {
  foreignKey: 'studentId',
  as: 'evaluationMaterials'
});

EvaluationMaterial.belongsTo(User, {
  foreignKey: 'studentId',
  as: 'student'
});

User.hasMany(EvaluationMaterial, {
  foreignKey: 'reviewedBy',
  as: 'reviewedMaterials'
});

EvaluationMaterial.belongsTo(User, {
  foreignKey: 'reviewedBy',
  as: 'reviewer'
});

// Evaluation Score Associations
ComprehensiveEvaluation.hasMany(EvaluationScore, {
  foreignKey: 'evaluationId',
  as: 'scores'
});

EvaluationScore.belongsTo(ComprehensiveEvaluation, {
  foreignKey: 'evaluationId',
  as: 'evaluation'
});

EvaluationDimension.hasMany(EvaluationScore, {
  foreignKey: 'dimensionId',
  as: 'scores'
});

EvaluationScore.belongsTo(EvaluationDimension, {
  foreignKey: 'dimensionId',
  as: 'dimension'
});

User.hasMany(EvaluationScore, {
  foreignKey: 'expertId',
  as: 'givenScores'
});

EvaluationScore.belongsTo(User, {
  foreignKey: 'expertId',
  as: 'expert'
});

User.hasMany(EvaluationScore, {
  foreignKey: 'studentId',
  as: 'receivedScores'
});

EvaluationScore.belongsTo(User, {
  foreignKey: 'studentId',
  as: 'student'
});

// Evaluation Appeal Associations
ComprehensiveEvaluation.hasMany(EvaluationAppeal, {
  foreignKey: 'evaluationId',
  as: 'appeals'
});

EvaluationAppeal.belongsTo(ComprehensiveEvaluation, {
  foreignKey: 'evaluationId',
  as: 'evaluation'
});

User.hasMany(EvaluationAppeal, {
  foreignKey: 'studentId',
  as: 'appeals'
});

EvaluationAppeal.belongsTo(User, {
  foreignKey: 'studentId',
  as: 'student'
});

User.hasMany(EvaluationAppeal, {
  foreignKey: 'handledBy',
  as: 'handledAppeals'
});

EvaluationAppeal.belongsTo(User, {
  foreignKey: 'handledBy',
  as: 'handler'
});

// Expert Assignment Associations
ComprehensiveEvaluation.hasMany(ExpertAssignment, {
  foreignKey: 'evaluationId',
  as: 'expertAssignments'
});

ExpertAssignment.belongsTo(ComprehensiveEvaluation, {
  foreignKey: 'evaluationId',
  as: 'evaluation'
});

User.hasMany(ExpertAssignment, {
  foreignKey: 'expertId',
  as: 'expertAssignments'
});

ExpertAssignment.belongsTo(User, {
  foreignKey: 'expertId',
  as: 'expert'
});

User.hasMany(ExpertAssignment, {
  foreignKey: 'studentId',
  as: 'studentAssignments'
});

ExpertAssignment.belongsTo(User, {
  foreignKey: 'studentId',
  as: 'student'
});

User.hasMany(ExpertAssignment, {
  foreignKey: 'assignedBy',
  as: 'assignedExpertAssignments'
});

ExpertAssignment.belongsTo(User, {
  foreignKey: 'assignedBy',
  as: 'assignedByUser'
});

export {
  sequelize,
  User,
  Course,
  CourseEnrollment,
  ComprehensiveEvaluation,
  EvaluationDimension,
  EvaluationMaterial,
  EvaluationScore,
  EvaluationAppeal,
  ExpertAssignment
};

export default {
  sequelize,
  User,
  Course,
  CourseEnrollment,
  ComprehensiveEvaluation,
  EvaluationDimension,
  EvaluationMaterial,
  EvaluationScore,
  EvaluationAppeal,
  ExpertAssignment
};