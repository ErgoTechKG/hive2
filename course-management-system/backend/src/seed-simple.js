import sequelize from './config/database-sqlite.js';
import User from './models/User.js';
import Course from './models/Course.js';
import bcrypt from 'bcryptjs';

const runSeed = async () => {
  try {
    console.log('🚀 Connecting to SQLite database...');
    await sequelize.authenticate();
    console.log('✅ Database connection established');

    console.log('🔄 Syncing database tables...');
    await sequelize.sync({ force: true }); // This will drop and recreate tables
    console.log('✅ Database tables synchronized');

    console.log('🌱 Creating demo users...');
    
    const demoUsersData = [
      {
        id: '1',
        username: 'professor_demo',
        email: 'professor@hust.edu.cn',
        password: await bcrypt.hash('demo123', 12),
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
        password: await bcrypt.hash('demo123', 12),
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
        password: await bcrypt.hash('demo123', 12),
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
        password: await bcrypt.hash('demo123', 12),
        name: '刘院长',
        role: 'leader',
        department: '机械科学与工程学院',
        permissions: ['all'],
        isActive: true
      }
    ];

    await User.bulkCreate(demoUsersData);
    console.log('✅ Demo users created successfully');

    console.log('🌱 Creating demo courses...');
    
    const demoCoursesData = [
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
        professorId: '1',
        schedule: JSON.stringify({
          days: ['Monday', 'Wednesday', 'Friday'],
          time: '10:00-11:00',
          location: '教学楼A101'
        }),
        prerequisites: JSON.stringify([]),
        tags: JSON.stringify(['programming', 'fundamentals', 'computer-science']),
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
        professorId: '1',
        schedule: JSON.stringify({
          days: ['Tuesday', 'Thursday'],
          time: '14:00-16:00',
          location: '教学楼B203'
        }),
        prerequisites: JSON.stringify(['CS101', 'MATH201']),
        tags: JSON.stringify(['machine-learning', 'ai', 'advanced']),
        startDate: new Date('2024-03-01'),
        endDate: new Date('2024-06-15')
      }
    ];

    await Course.bulkCreate(demoCoursesData);
    console.log('✅ Demo courses created successfully');

    console.log('\n📋 Demo Login Credentials:');
    console.log('👨‍🏫 Professor: professor_demo / demo123');
    console.log('👨‍🎓 Student: student_demo / demo123');
    console.log('👩‍💼 Secretary: secretary_demo / demo123');
    console.log('👨‍💼 Leader: leader_demo / demo123');
    console.log('');

    console.log('🎉 Setup complete! You can now start the server.');
    await sequelize.close();
    process.exit(0);
  } catch (error) {
    console.error('❌ Error during database setup:', error);
    process.exit(1);
  }
};

runSeed();