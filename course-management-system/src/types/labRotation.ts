export interface LabRotationCourse {
  id: string;
  name: string;
  description: string;
  semester: string;
  academicYear: string;
  status: 'draft' | 'published' | 'registration' | 'matching' | 'active' | 'completed' | 'archived';
  maxStudents: number;
  currentStudents: number;
  registrationDeadline: Date;
  courseStartDate: Date;
  courseEndDate: Date;
  createdBy: string;
  createdAt: Date;
  updatedAt: Date;
  professors: string[];
  projects: LabProject[];
  settings: CourseSettings;
}

export interface LabProject {
  id: string;
  courseId: string;
  professorId: string;
  professorName: string;
  professorEmail: string;
  title: string;
  description: string;
  requirements: string;
  capacity: number;
  currentApplications: number;
  selectedStudents: string[];
  tags: string[];
  researchArea: string;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  duration: number; // weeks
  resources: ProjectResource[];
  status: 'draft' | 'published' | 'closed';
  applicationDeadline: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface ProjectResource {
  id: string;
  name: string;
  type: 'document' | 'link' | 'file' | 'video';
  url: string;
  description?: string;
  size?: number;
  uploadedAt: Date;
}

export interface StudentApplication {
  id: string;
  studentId: string;
  studentName: string;
  studentEmail: string;
  courseId: string;
  projectId: string;
  preference: number; // 1-5, 1 being highest preference
  motivation: string;
  experience: string;
  status: 'submitted' | 'under_review' | 'accepted' | 'rejected' | 'waitlisted';
  submittedAt: Date;
  reviewedAt?: Date;
  reviewedBy?: string;
  reviewNotes?: string;
}

export interface CourseSettings {
  allowMultipleProjects: boolean;
  maxPreferences: number;
  enableAutoMatching: boolean;
  matchingAlgorithm: 'preference' | 'gpa' | 'lottery' | 'custom';
  requireMotivationLetter: boolean;
  enableInterviews: boolean;
  customFields: CustomField[];
}

export interface CustomField {
  id: string;
  name: string;
  type: 'text' | 'textarea' | 'select' | 'multiselect' | 'file';
  required: boolean;
  options?: string[];
  description?: string;
}

export interface StudentProgress {
  id: string;
  studentId: string;
  courseId: string;
  projectId: string;
  professorId: string;
  milestones: Milestone[];
  assignments: Assignment[];
  meetings: Meeting[];
  grade?: Grade;
  status: 'enrolled' | 'active' | 'completed' | 'dropped';
  startDate: Date;
  endDate?: Date;
}

export interface Milestone {
  id: string;
  name: string;
  description: string;
  dueDate: Date;
  status: 'pending' | 'submitted' | 'approved' | 'revision_needed';
  submissionDate?: Date;
  feedback?: string;
  grade?: number;
  weight: number; // percentage of final grade
}

export interface Assignment {
  id: string;
  title: string;
  description: string;
  instructions: string;
  dueDate: Date;
  maxPoints: number;
  submissionType: 'file' | 'text' | 'link' | 'multiple';
  allowLateSubmission: boolean;
  status: 'assigned' | 'submitted' | 'graded' | 'returned';
  submission?: Submission;
  feedback?: string;
  grade?: number;
  weight: number;
}

export interface Submission {
  id: string;
  assignmentId: string;
  studentId: string;
  content?: string;
  files: SubmissionFile[];
  submittedAt: Date;
  isLate: boolean;
  version: number;
}

export interface SubmissionFile {
  id: string;
  name: string;
  type: string;
  size: number;
  url: string;
  uploadedAt: Date;
}

export interface Meeting {
  id: string;
  title: string;
  description?: string;
  type: 'weekly' | 'milestone' | 'interview' | 'presentation' | 'other';
  date: Date;
  duration: number; // minutes
  location?: string;
  isOnline: boolean;
  meetingLink?: string;
  attendees: string[];
  agenda?: string;
  notes?: string;
  status: 'scheduled' | 'completed' | 'cancelled' | 'rescheduled';
  createdBy: string;
  createdAt: Date;
}

export interface Grade {
  id: string;
  studentId: string;
  courseId: string;
  projectId: string;
  components: GradeComponent[];
  finalGrade: number;
  letterGrade: string;
  feedback: string;
  gradedBy: string;
  gradedAt: Date;
  isPublished: boolean;
}

export interface GradeComponent {
  name: string;
  score: number;
  maxScore: number;
  weight: number;
  feedback?: string;
}

export interface MatchingResult {
  id: string;
  courseId: string;
  algorithm: string;
  runAt: Date;
  runBy: string;
  matches: StudentProjectMatch[];
  unmatched: UnmatchedStudent[];
  statistics: MatchingStatistics;
  status: 'pending' | 'approved' | 'applied';
}

export interface StudentProjectMatch {
  studentId: string;
  projectId: string;
  matchScore: number;
  preferenceRank: number;
  reason: string;
}

export interface UnmatchedStudent {
  studentId: string;
  studentName: string;
  appliedProjects: string[];
  reason: string;
  suggestions: string[];
}

export interface MatchingStatistics {
  totalStudents: number;
  totalProjects: number;
  matchedStudents: number;
  unmatchedStudents: number;
  averageMatchScore: number;
  firstChoiceMatches: number;
  satisfactionRate: number;
}

// API response types
export interface CoursesResponse {
  courses: LabRotationCourse[];
  total: number;
  page: number;
  limit: number;
}

export interface ProjectsResponse {
  projects: LabProject[];
  total: number;
  page: number;
  limit: number;
}

export interface ApplicationsResponse {
  applications: StudentApplication[];
  total: number;
  page: number;
  limit: number;
}

// Form types
export interface CreateCourseForm {
  name: string;
  description: string;
  semester: string;
  academicYear: string;
  maxStudents: number;
  registrationDeadline: Date;
  courseStartDate: Date;
  courseEndDate: Date;
  settings: CourseSettings;
}

export interface CreateProjectForm {
  title: string;
  description: string;
  requirements: string;
  capacity: number;
  tags: string[];
  researchArea: string;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  duration: number;
  applicationDeadline: Date;
  resources: Omit<ProjectResource, 'id' | 'uploadedAt'>[];
}

export interface ApplicationForm {
  projectPreferences: { projectId: string; preference: number }[];
  motivation: string;
  experience: string;
  customFields: { [key: string]: any };
}

// Filter and search types
export interface CourseFilters {
  status?: string[];
  semester?: string[];
  academicYear?: string[];
  professor?: string[];
  search?: string;
}

export interface ProjectFilters {
  difficulty?: string[];
  researchArea?: string[];
  professor?: string[];
  capacity?: { min?: number; max?: number };
  search?: string;
}

export interface ApplicationFilters {
  status?: string[];
  project?: string[];
  preference?: number[];
  dateRange?: { start: Date; end: Date };
}