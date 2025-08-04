# Course Management System - Backend API

A RESTful API backend for the Course Management System built with Node.js, Express, PostgreSQL, and JWT authentication.

## 🚀 Features

- **JWT Authentication** - Secure token-based authentication
- **Role-based Access Control** - Professor, Student, Secretary, Leader roles
- **RESTful API Design** - Clean, intuitive API endpoints
- **PostgreSQL Database** - Robust relational database with Sequelize ORM
- **Input Validation** - Comprehensive request validation with Joi
- **Error Handling** - Centralized error handling middleware
- **Security** - CORS, Helmet, Rate limiting, and more
- **Logging** - Request logging with Morgan
- **Development Tools** - Hot reload with nodemon

## 🛠️ Tech Stack

- **Runtime**: Node.js 18+
- **Framework**: Express.js
- **Database**: PostgreSQL with Sequelize ORM
- **Authentication**: JWT (jsonwebtoken)
- **Validation**: Joi
- **Security**: Helmet, CORS, bcryptjs
- **Logging**: Morgan
- **Development**: Nodemon, ESLint

## 📋 Prerequisites

- Node.js 18.0.0 or higher
- PostgreSQL 12.0 or higher
- npm or yarn package manager

## 🔧 Installation

1. **Clone the repository**
   ```bash
   cd backend
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   ```bash
   cp .env.example .env
   ```
   
   Edit `.env` with your configuration:
   ```env
   NODE_ENV=development
   PORT=3001
   DB_HOST=localhost
   DB_PORT=5432
   DB_NAME=course_management_dev
   DB_USER=your_username
   DB_PASSWORD=your_password
   JWT_SECRET=your-super-secret-jwt-key
   ```

4. **Set up PostgreSQL database**
   ```sql
   CREATE DATABASE course_management_dev;
   ```

5. **Start the development server**
   ```bash
   npm run dev
   ```

The API will be available at `http://localhost:3001`

## 📚 API Documentation

### Authentication Endpoints

#### POST /api/auth/login
```json
{
  "username": "professor_demo",
  "password": "demo123",
  "rememberMe": false
}
```

#### POST /api/auth/logout
```json
{
  "success": true,
  "message": "已退出登录"
}
```

#### GET /api/auth/me
```json
{
  "success": true,
  "data": {
    "user": {
      "id": "1",
      "username": "professor_demo",
      "email": "professor@hust.edu.cn",
      "name": "张教授",
      "role": "professor"
    }
  }
}
```

### User Management Endpoints

#### GET /api/users
Query parameters: `page`, `limit`, `role`, `department`, `search`

#### GET /api/users/:id
Get user by ID

#### POST /api/users (Admin only)
Create new user

#### PUT /api/users/:id
Update user information

#### DELETE /api/users/:id (Admin only)
Deactivate user account

### Course Management Endpoints

#### GET /api/courses
Query parameters: `page`, `limit`, `type`, `status`, `semester`, `year`, `search`

#### GET /api/courses/:id
Get course details with enrollment information

#### POST /api/courses
Create new course (Professor, Secretary, Leader only)

#### PUT /api/courses/:id
Update course information

#### DELETE /api/courses/:id
Delete course (if no enrollments)

#### POST /api/courses/:id/enroll
Enroll student in course

#### DELETE /api/courses/:id/enroll/:studentId?
Unenroll student from course

## 🔑 Demo Accounts

The system comes with pre-seeded demo accounts:

| Role | Username | Password | Description |
|------|----------|----------|-------------|
| Professor | `professor_demo` | `demo123` | 张教授 - Can create and manage courses |
| Student | `student_demo` | `demo123` | 李同学 - Can enroll in courses |
| Secretary | `secretary_demo` | `demo123` | 王秘书 - Administrative access |
| Leader | `leader_demo` | `demo123` | 刘院长 - Full system access |

## 🔒 Authentication & Authorization

### JWT Token Structure
```json
{
  "id": "user-uuid",
  "username": "username",
  "role": "professor|student|secretary|leader",
  "iat": 1234567890,
  "exp": 1234567890,
  "iss": "course-management-system",
  "aud": "course-management-users"
}
```

### Role Permissions

| Role | Permissions |
|------|-------------|
| **Professor** | `course.create`, `course.edit`, `student.view`, `grade.edit` |
| **Student** | `course.view`, `assignment.submit`, `grade.view` |
| **Secretary** | `course.manage`, `data.export`, `user.manage`, `system.admin` |
| **Leader** | `all` (full access) |

## 🗄️ Database Schema

### Users Table
- `id` (UUID, Primary Key)
- `username` (String, Unique)
- `email` (String, Unique)
- `password` (String, Hashed)
- `name` (String)
- `role` (Enum: professor, student, secretary, leader)
- `department` (String, Optional)
- `permissions` (Array of Strings)
- `isActive` (Boolean)
- `lastLogin` (DateTime)
- `createdAt`, `updatedAt` (Timestamps)

### Courses Table
- `id` (UUID, Primary Key)
- `code` (String, Unique)
- `name` (String)
- `description` (Text)
- `credits` (Integer)
- `semester` (String)
- `year` (Integer)
- `capacity` (Integer)
- `enrolled` (Integer)
- `type` (Enum: lecture, lab, seminar, workshop, rotation)
- `status` (Enum: draft, published, active, completed, cancelled)
- `professorId` (UUID, Foreign Key)
- `schedule` (JSONB)
- `prerequisites` (Array of Strings)
- `tags` (Array of Strings)
- `startDate`, `endDate` (DateTime)
- `createdAt`, `updatedAt` (Timestamps)

### Course Enrollments Table
- `id` (UUID, Primary Key)
- `studentId` (UUID, Foreign Key)
- `courseId` (UUID, Foreign Key)
- `enrollmentDate` (DateTime)
- `status` (Enum: enrolled, completed, dropped, failed)
- `grade` (Decimal, Optional)
- `createdAt`, `updatedAt` (Timestamps)

## 🧪 Testing

```bash
# Run tests
npm test

# Run tests in watch mode
npm run test:watch
```

## 🚀 Production Deployment

1. **Set environment to production**
   ```env
   NODE_ENV=production
   ```

2. **Use production database**
   ```env
   DB_HOST=your-production-db-host
   DB_NAME=course_management_production
   ```

3. **Set secure JWT secrets**
   ```env
   JWT_SECRET=your-very-secure-secret-key
   JWT_REFRESH_SECRET=your-refresh-token-secret
   ```

4. **Start production server**
   ```bash
   npm start
   ```

## 📊 API Response Format

### Success Response
```json
{
  "success": true,
  "message": "Operation completed successfully",
  "data": {
    // Response data
  }
}
```

### Error Response
```json
{
  "success": false,
  "message": "Error message",
  "errors": [
    {
      "field": "fieldName",
      "message": "Validation error message"
    }
  ]
}
```

### Pagination Response
```json
{
  "success": true,
  "data": {
    "users": [...],
    "pagination": {
      "currentPage": 1,
      "totalPages": 5,
      "totalItems": 50,
      "itemsPerPage": 10,
      "hasNextPage": true,
      "hasPrevPage": false
    }
  }
}
```

## 🔧 Development Scripts

```bash
npm run dev      # Start development server with hot reload
npm start        # Start production server
npm test         # Run test suite
npm run lint     # Run ESLint
npm run lint:fix # Fix ESLint issues
```

## 📈 Monitoring & Health

- **Health Check**: `GET /health`
- **API Info**: `GET /api`
- **Request Logging**: All requests are logged
- **Error Tracking**: Comprehensive error logging

## 🤝 Contributing

1. Follow the existing code style
2. Add tests for new features
3. Update documentation as needed
4. Ensure all tests pass before submitting

## 📄 License

MIT License - see LICENSE file for details