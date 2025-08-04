import axios from 'axios';
import {
  LabRotationCourse,
  LabProject,
  StudentApplication,
  StudentProgress,
  MatchingResult,
  CoursesResponse,
  ProjectsResponse,
  ApplicationsResponse,
  CreateCourseForm,
  CreateProjectForm,
  ApplicationForm,
  CourseFilters,
  ProjectFilters,
  ApplicationFilters,
  Meeting,
  Assignment,
  Grade,
} from '../types/labRotation';

// Mock API URL - replace with actual API endpoint
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';

// Create axios instance
const apiClient = axios.create({
  baseURL: API_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add request interceptor to include auth token
apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('auth_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Mock data for development
const mockCourses: LabRotationCourse[] = [
  {
    id: 'course-1',
    name: '2024秋季实验室轮转课程',
    description: '机械工程专业实验室轮转课程，为期16周，学生将在不同导师实验室进行轮转学习。',
    semester: '2024秋',
    academicYear: '2024-2025',
    status: 'active',
    maxStudents: 30,
    currentStudents: 25,
    registrationDeadline: new Date('2024-09-15'),
    courseStartDate: new Date('2024-09-20'),
    courseEndDate: new Date('2025-01-15'),
    createdBy: '1',
    createdAt: new Date('2024-08-01'),
    updatedAt: new Date('2024-08-15'),
    professors: ['prof-1', 'prof-2', 'prof-3'],
    projects: [],
    settings: {
      allowMultipleProjects: false,
      maxPreferences: 3,
      enableAutoMatching: true,
      matchingAlgorithm: 'preference',
      requireMotivationLetter: true,
      enableInterviews: true,
      customFields: [],
    },
  },
  {
    id: 'course-2',
    name: '2025春季实验室轮转课程',
    description: '春季学期实验室轮转课程',
    semester: '2025春',
    academicYear: '2024-2025',
    status: 'draft',
    maxStudents: 35,
    currentStudents: 0,
    registrationDeadline: new Date('2025-02-15'),
    courseStartDate: new Date('2025-02-20'),
    courseEndDate: new Date('2025-06-15'),
    createdBy: '1',
    createdAt: new Date('2024-12-01'),
    updatedAt: new Date('2024-12-01'),
    professors: [],
    projects: [],
    settings: {
      allowMultipleProjects: false,
      maxPreferences: 3,
      enableAutoMatching: true,
      matchingAlgorithm: 'preference',
      requireMotivationLetter: true,
      enableInterviews: false,
      customFields: [],
    },
  },
];

const mockProjects: LabProject[] = [
  {
    id: 'project-1',
    courseId: 'course-1',
    professorId: 'prof-1',
    professorName: '张教授',
    professorEmail: 'zhang@hust.edu.cn',
    title: '智能制造系统研究',
    description: '本项目专注于工业4.0环境下的智能制造系统设计与优化，包括数字孪生技术、机器学习算法在制造过程中的应用等。',
    requirements: '要求具备基础的编程能力（Python/MATLAB），对机械制造有一定了解。',
    capacity: 3,
    currentApplications: 5,
    selectedStudents: [],
    tags: ['智能制造', '数字孪生', '机器学习'],
    researchArea: '智能制造',
    difficulty: 'intermediate',
    duration: 16,
    resources: [
      {
        id: 'res-1',
        name: '项目介绍PPT',
        type: 'document',
        url: '/files/project-1-intro.pdf',
        description: '详细的项目介绍材料',
        size: 2048000,
        uploadedAt: new Date('2024-08-10'),
      },
    ],
    status: 'published',
    applicationDeadline: new Date('2024-09-10'),
    createdAt: new Date('2024-08-05'),
    updatedAt: new Date('2024-08-10'),
  },
  {
    id: 'project-2',
    courseId: 'course-1',
    professorId: 'prof-2',
    professorName: '李教授',
    professorEmail: 'li@hust.edu.cn',
    title: '新能源汽车动力系统优化',
    description: '研究电动汽车动力系统的优化设计，包括电机控制、电池管理系统等关键技术。',
    requirements: '具备电气工程基础知识，熟悉MATLAB/Simulink仿真环境。',
    capacity: 2,
    currentApplications: 3,
    selectedStudents: [],
    tags: ['新能源汽车', '电机控制', '电池管理'],
    researchArea: '新能源技术',
    difficulty: 'advanced',
    duration: 16,
    resources: [],
    status: 'published',
    applicationDeadline: new Date('2024-09-10'),
    createdAt: new Date('2024-08-06'),
    updatedAt: new Date('2024-08-12'),
  },
];

const mockApplications: StudentApplication[] = [
  {
    id: 'app-1',
    studentId: 'student-1',
    studentName: '王同学',
    studentEmail: 'wang@hust.edu.cn',
    courseId: 'course-1',
    projectId: 'project-1',
    preference: 1,
    motivation: '我对智能制造非常感兴趣，希望能够在这个项目中学习到相关技术。',
    experience: '具备Python基础，参与过机器学习相关项目。',
    status: 'submitted',
    submittedAt: new Date('2024-09-05'),
  },
  {
    id: 'app-2',
    studentId: 'student-1',
    studentName: '王同学',
    studentEmail: 'wang@hust.edu.cn',
    courseId: 'course-1',
    projectId: 'project-2',
    preference: 2,
    motivation: '对新能源汽车技术很有兴趣。',
    experience: '学过电气工程相关课程。',
    status: 'submitted',
    submittedAt: new Date('2024-09-05'),
  },
];

const labRotationService = {
  // Course management
  getCourses: async (filters?: CourseFilters): Promise<CoursesResponse> => {
    // Mock implementation
    await new Promise(resolve => setTimeout(resolve, 500));
    
    let filteredCourses = [...mockCourses];
    
    if (filters?.search) {
      filteredCourses = filteredCourses.filter(course =>
        course.name.toLowerCase().includes(filters.search!.toLowerCase()) ||
        course.description.toLowerCase().includes(filters.search!.toLowerCase())
      );
    }
    
    if (filters?.status) {
      filteredCourses = filteredCourses.filter(course =>
        filters.status!.includes(course.status)
      );
    }
    
    return {
      courses: filteredCourses,
      total: filteredCourses.length,
      page: 1,
      limit: 10,
    };
  },

  getCourse: async (courseId: string): Promise<LabRotationCourse> => {
    await new Promise(resolve => setTimeout(resolve, 300));
    const course = mockCourses.find(c => c.id === courseId);
    if (!course) {
      throw new Error('课程未找到');
    }
    return course;
  },

  createCourse: async (courseData: CreateCourseForm): Promise<LabRotationCourse> => {
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    const newCourse: LabRotationCourse = {
      id: `course-${Date.now()}`,
      ...courseData,
      status: 'draft',
      currentStudents: 0,
      createdBy: '1', // Current user ID
      createdAt: new Date(),
      updatedAt: new Date(),
      professors: [],
      projects: [],
    };
    
    mockCourses.push(newCourse);
    return newCourse;
  },

  updateCourse: async (courseId: string, updates: Partial<CreateCourseForm>): Promise<LabRotationCourse> => {
    await new Promise(resolve => setTimeout(resolve, 800));
    
    const courseIndex = mockCourses.findIndex(c => c.id === courseId);
    if (courseIndex === -1) {
      throw new Error('课程未找到');
    }
    
    mockCourses[courseIndex] = {
      ...mockCourses[courseIndex],
      ...updates,
      updatedAt: new Date(),
    };
    
    return mockCourses[courseIndex];
  },

  deleteCourse: async (courseId: string): Promise<void> => {
    await new Promise(resolve => setTimeout(resolve, 500));
    const courseIndex = mockCourses.findIndex(c => c.id === courseId);
    if (courseIndex === -1) {
      throw new Error('课程未找到');
    }
    mockCourses.splice(courseIndex, 1);
  },

  // Project management
  getProjects: async (courseId: string, filters?: ProjectFilters): Promise<ProjectsResponse> => {
    await new Promise(resolve => setTimeout(resolve, 400));
    
    let filteredProjects = mockProjects.filter(p => p.courseId === courseId);
    
    if (filters?.search) {
      filteredProjects = filteredProjects.filter(project =>
        project.title.toLowerCase().includes(filters.search!.toLowerCase()) ||
        project.description.toLowerCase().includes(filters.search!.toLowerCase())
      );
    }
    
    if (filters?.difficulty) {
      filteredProjects = filteredProjects.filter(project =>
        filters.difficulty!.includes(project.difficulty)
      );
    }
    
    if (filters?.researchArea) {
      filteredProjects = filteredProjects.filter(project =>
        filters.researchArea!.includes(project.researchArea)
      );
    }
    
    return {
      projects: filteredProjects,
      total: filteredProjects.length,
      page: 1,
      limit: 10,
    };
  },

  getProject: async (projectId: string): Promise<LabProject> => {
    await new Promise(resolve => setTimeout(resolve, 300));
    const project = mockProjects.find(p => p.id === projectId);
    if (!project) {
      throw new Error('项目未找到');
    }
    return project;
  },

  createProject: async (courseId: string, projectData: CreateProjectForm): Promise<LabProject> => {
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    const newProject: LabProject = {
      id: `project-${Date.now()}`,
      courseId,
      professorId: '1', // Current user ID
      professorName: '张教授', // Get from current user
      professorEmail: 'professor@hust.edu.cn',
      ...projectData,
      currentApplications: 0,
      selectedStudents: [],
      status: 'draft',
      createdAt: new Date(),
      updatedAt: new Date(),
      resources: projectData.resources.map(resource => ({
        ...resource,
        id: `res-${Date.now()}-${Math.random()}`,
        uploadedAt: new Date(),
      })),
    };
    
    mockProjects.push(newProject);
    return newProject;
  },

  updateProject: async (projectId: string, updates: Partial<CreateProjectForm>): Promise<LabProject> => {
    await new Promise(resolve => setTimeout(resolve, 800));
    
    const projectIndex = mockProjects.findIndex(p => p.id === projectId);
    if (projectIndex === -1) {
      throw new Error('项目未找到');
    }
    
    mockProjects[projectIndex] = {
      ...mockProjects[projectIndex],
      ...updates,
      updatedAt: new Date(),
    };
    
    return mockProjects[projectIndex];
  },

  deleteProject: async (projectId: string): Promise<void> => {
    await new Promise(resolve => setTimeout(resolve, 500));
    const projectIndex = mockProjects.findIndex(p => p.id === projectId);
    if (projectIndex === -1) {
      throw new Error('项目未找到');
    }
    mockProjects.splice(projectIndex, 1);
  },

  publishProject: async (projectId: string): Promise<LabProject> => {
    await new Promise(resolve => setTimeout(resolve, 600));
    
    const projectIndex = mockProjects.findIndex(p => p.id === projectId);
    if (projectIndex === -1) {
      throw new Error('项目未找到');
    }
    
    mockProjects[projectIndex].status = 'published';
    mockProjects[projectIndex].updatedAt = new Date();
    
    return mockProjects[projectIndex];
  },

  // Application management
  getApplications: async (filters?: ApplicationFilters): Promise<ApplicationsResponse> => {
    await new Promise(resolve => setTimeout(resolve, 400));
    
    let filteredApplications = [...mockApplications];
    
    if (filters?.status) {
      filteredApplications = filteredApplications.filter(app =>
        filters.status!.includes(app.status)
      );
    }
    
    if (filters?.project) {
      filteredApplications = filteredApplications.filter(app =>
        filters.project!.includes(app.projectId)
      );
    }
    
    return {
      applications: filteredApplications,
      total: filteredApplications.length,
      page: 1,
      limit: 10,
    };
  },

  getProjectApplications: async (projectId: string): Promise<StudentApplication[]> => {
    await new Promise(resolve => setTimeout(resolve, 300));
    return mockApplications.filter(app => app.projectId === projectId);
  },

  getStudentApplications: async (studentId: string): Promise<StudentApplication[]> => {
    await new Promise(resolve => setTimeout(resolve, 300));
    return mockApplications.filter(app => app.studentId === studentId);
  },

  submitApplication: async (applicationData: ApplicationForm): Promise<StudentApplication[]> => {
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    const applications: StudentApplication[] = [];
    
    applicationData.projectPreferences.forEach(pref => {
      const application: StudentApplication = {
        id: `app-${Date.now()}-${Math.random()}`,
        studentId: '2', // Current student ID
        studentName: '李同学',
        studentEmail: 'student@hust.edu.cn',
        courseId: 'course-1', // Get from context
        projectId: pref.projectId,
        preference: pref.preference,
        motivation: applicationData.motivation,
        experience: applicationData.experience,
        status: 'submitted',
        submittedAt: new Date(),
      };
      
      applications.push(application);
      mockApplications.push(application);
    });
    
    return applications;
  },

  reviewApplication: async (
    applicationId: string,
    status: 'accepted' | 'rejected' | 'waitlisted',
    notes?: string
  ): Promise<StudentApplication> => {
    await new Promise(resolve => setTimeout(resolve, 600));
    
    const applicationIndex = mockApplications.findIndex(app => app.id === applicationId);
    if (applicationIndex === -1) {
      throw new Error('申请未找到');
    }
    
    mockApplications[applicationIndex] = {
      ...mockApplications[applicationIndex],
      status,
      reviewNotes: notes,
      reviewedAt: new Date(),
      reviewedBy: '1', // Current professor ID
    };
    
    return mockApplications[applicationIndex];
  },

  // Matching system
  runMatching: async (courseId: string, algorithm: string): Promise<MatchingResult> => {
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    // Mock matching algorithm
    const courseApplications = mockApplications.filter(app => app.courseId === courseId);
    const matches: any[] = [];
    const unmatched: any[] = [];
    
    // Simple preference-based matching
    courseApplications.forEach(app => {
      if (app.preference <= 2) {
        matches.push({
          studentId: app.studentId,
          projectId: app.projectId,
          matchScore: 0.9,
          preferenceRank: app.preference,
          reason: `匹配第${app.preference}志愿`,
        });
      } else {
        unmatched.push({
          studentId: app.studentId,
          studentName: app.studentName,
          appliedProjects: [app.projectId],
          reason: '志愿排序靠后',
          suggestions: ['考虑其他项目'],
        });
      }
    });
    
    return {
      id: `match-${Date.now()}`,
      courseId,
      algorithm,
      runAt: new Date(),
      runBy: '1',
      matches,
      unmatched,
      statistics: {
        totalStudents: courseApplications.length,
        totalProjects: mockProjects.filter(p => p.courseId === courseId).length,
        matchedStudents: matches.length,
        unmatchedStudents: unmatched.length,
        averageMatchScore: 0.85,
        firstChoiceMatches: matches.filter(m => m.preferenceRank === 1).length,
        satisfactionRate: 0.8,
      },
      status: 'pending',
    };
  },

  // Progress tracking
  getStudentProgress: async (studentId: string, courseId: string): Promise<StudentProgress> => {
    await new Promise(resolve => setTimeout(resolve, 300));
    
    // Mock student progress
    return {
      id: `progress-${studentId}-${courseId}`,
      studentId,
      courseId,
      projectId: 'project-1',
      professorId: 'prof-1',
      milestones: [
        {
          id: 'milestone-1',
          name: '文献调研',
          description: '完成相关领域文献调研',
          dueDate: new Date('2024-10-15'),
          status: 'completed',
          submissionDate: new Date('2024-10-10'),
          feedback: '调研深入，分析到位',
          grade: 85,
          weight: 20,
        },
        {
          id: 'milestone-2',
          name: '实验方案设计',
          description: '设计实验方案并获得导师确认',
          dueDate: new Date('2024-11-15'),
          status: 'pending',
          weight: 30,
        },
      ],
      assignments: [],
      meetings: [],
      status: 'active',
      startDate: new Date('2024-09-20'),
    };
  },

  // Meetings
  getMeetings: async (courseId: string, filters?: any): Promise<Meeting[]> => {
    await new Promise(resolve => setTimeout(resolve, 300));
    return [];
  },

  createMeeting: async (meetingData: Omit<Meeting, 'id' | 'createdAt' | 'createdBy'>): Promise<Meeting> => {
    await new Promise(resolve => setTimeout(resolve, 500));
    return {
      ...meetingData,
      id: `meeting-${Date.now()}`,
      createdBy: '1',
      createdAt: new Date(),
    };
  },

  // Assignments
  getAssignments: async (courseId: string): Promise<Assignment[]> => {
    await new Promise(resolve => setTimeout(resolve, 300));
    return [];
  },

  createAssignment: async (assignmentData: Omit<Assignment, 'id' | 'status' | 'submission' | 'feedback' | 'grade'>): Promise<Assignment> => {
    await new Promise(resolve => setTimeout(resolve, 500));
    return {
      ...assignmentData,
      id: `assignment-${Date.now()}`,
      status: 'assigned',
    };
  },

  // Grades
  getGrades: async (courseId: string): Promise<Grade[]> => {
    await new Promise(resolve => setTimeout(resolve, 300));
    return [];
  },

  updateGrade: async (gradeId: string, gradeData: Partial<Grade>): Promise<Grade> => {
    await new Promise(resolve => setTimeout(resolve, 500));
    return {
      id: gradeId,
      studentId: 'student-1',
      courseId: 'course-1',
      projectId: 'project-1',
      components: [],
      finalGrade: 0,
      letterGrade: 'A',
      feedback: '',
      gradedBy: '1',
      gradedAt: new Date(),
      isPublished: false,
      ...gradeData,
    };
  },
};

export default labRotationService;