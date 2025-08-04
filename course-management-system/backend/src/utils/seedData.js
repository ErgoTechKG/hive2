import { User, Course, sequelize } from '../models/index.js';
import bcrypt from 'bcryptjs';

// Default demo users that match the frontend expectations
export const seedUsers = async () => {
  try {
    console.log('🌱 Seeding demo users...');

    const existingUsers = await User.count();
    if (existingUsers > 0) {
      console.log('ℹ️  Users already exist, skipping seed');
      return;
    }

    const demoUsers = [
      {
        id: '1',
        username: 'professor_demo',
        email: 'professor@hust.edu.cn',
        password: 'demo123',
        name: '张教授',
        role: 'professor',
        department: '机械科学与工程学院',
        permissions: ['course.create', 'course.edit', 'student.view', 'grade.edit'],
        isActive: true
      },
      {
        id: '2',
        username: 'student_demo',
        email: 'student@hust.edu.cn',
        password: 'demo123',
        name: '李同学',
        role: 'student',
        department: '机械科学与工程学院',
        permissions: ['course.view', 'assignment.submit', 'grade.view'],
        isActive: true
      },
      {
        id: '3',
        username: 'secretary_demo',
        email: 'secretary@hust.edu.cn',
        password: 'demo123',
        name: '王秘书',
        role: 'secretary',
        department: '机械科学与工程学院',
        permissions: ['course.manage', 'data.export', 'user.manage', 'system.admin'],
        isActive: true
      },
      {
        id: '4',
        username: 'leader_demo',
        email: 'leader@hust.edu.cn',
        password: 'demo123',
        name: '刘院长',
        role: 'leader',
        department: '机械科学与工程学院',
        permissions: ['all'],
        isActive: true
      }
    ];

    // Hash passwords before creating users
    const hashedUsers = await Promise.all(demoUsers.map(async (user) => {
      const salt = await bcrypt.genSalt(12);
      const hashedPassword = await bcrypt.hash(user.password, salt);
      return {
        ...user,
        password: hashedPassword
      };
    }));

    await User.bulkCreate(hashedUsers);
    console.log('✅ Demo users created successfully');

    // Log demo credentials for development
    console.log('\n📋 Demo Login Credentials:');
    console.log('👨‍🏫 Professor: professor_demo / demo123');
    console.log('👨‍🎓 Student: student_demo / demo123');
    console.log('👩‍💼 Secretary: secretary_demo / demo123');
    console.log('👨‍💼 Leader: leader_demo / demo123');
    console.log('');

  } catch (error) {
    console.error('❌ Error seeding users:', error);
  }
};

// Sample courses for demonstration
export const seedCourses = async () => {
  try {
    console.log('🌱 Seeding demo courses...');

    const existingCourses = await Course.count();
    if (existingCourses > 0) {
      console.log('ℹ️  Courses already exist, skipping seed');
      return;
    }

    // Get professor user
    const professor = await User.findOne({ where: { username: 'professor_demo' } });
    if (!professor) {
      console.log('⚠️  Professor user not found, skipping course seed');
      return;
    }

    const demoCourses = [
      {
        code: 'CS101',
        name: '计算机科学导论',
        description: '计算机科学基础知识介绍，包括编程基础、数据结构和算法',
        credits: 3,
        semester: '2024春季',
        year: 2024,
        capacity: 30,
        enrolled: 0,
        type: 'lecture',
        status: 'published',
        professorId: professor.id,
        schedule: {
          days: ['Monday', 'Wednesday', 'Friday'],
          time: '10:00-11:00',
          location: '教学楼A101'
        },
        prerequisites: [],
        tags: ['programming', 'fundamentals', 'computer-science'],
        startDate: new Date('2024-03-01'),
        endDate: new Date('2024-06-15')
      },
      {
        code: 'ML201',
        name: '机器学习基础',
        description: '机器学习算法和应用，包括监督学习、无监督学习和深度学习基础',
        credits: 4,
        semester: '2024春季',
        year: 2024,
        capacity: 25,
        enrolled: 0,
        type: 'lecture',
        status: 'published',
        professorId: professor.id,
        schedule: {
          days: ['Tuesday', 'Thursday'],
          time: '14:00-16:00',
          location: '教学楼B203'
        },
        prerequisites: ['CS101', 'MATH201'],
        tags: ['machine-learning', 'ai', 'advanced'],
        startDate: new Date('2024-03-01'),
        endDate: new Date('2024-06-15')
      },
      {
        code: 'LAB301',
        name: '实验室轮转项目',
        description: '学生在不同研究实验室进行轮转，体验不同的研究方向',
        credits: 2,
        semester: '2024春季',
        year: 2024,
        capacity: 15,
        enrolled: 0,
        type: 'rotation',
        status: 'active',
        professorId: professor.id,
        schedule: {
          days: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
          time: '全天',
          location: '各研究实验室'
        },
        prerequisites: ['CS101'],
        tags: ['research', 'hands-on', 'rotation'],
        startDate: new Date('2024-03-01'),
        endDate: new Date('2024-06-15')
      }
    ];

    await Course.bulkCreate(demoCourses);
    console.log('✅ Demo courses created successfully');

  } catch (error) {
    console.error('❌ Error seeding courses:', error);
  }
};

export const seedDatabase = async () => {
  await seedUsers();
  await seedCourses();
};

export default {
  seedUsers,
  seedCourses,
  seedDatabase
};