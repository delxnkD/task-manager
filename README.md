# Task Manager Application

A full-stack web application for managing tasks with user authentication, built with Vue.js frontend and Node.js/Express backend.

## 📋 Table of Contents

- [Features](#features)
- [Architecture](#architecture)
- [Requirements](#requirements)
- [Installation](#installation)
- [Setup Instructions](#setup-instructions)
- [Usage](#usage)
- [Testing](#testing)
- [API Documentation](#api-documentation)
- [Contributing](#contributing)

## ✨ Features

- **User Authentication**: Secure registration and login with JWT tokens
- **Task Management**: Create, read, update, and delete tasks
- **Task Organization**: Organize tasks by status (To Do, In Progress, Done)
- **Responsive Design**: Works seamlessly on desktop and mobile devices
- **Real-time Updates**: Dynamic task status management
- **Form Validation**: Client and server-side validation
- **Security**: Protected routes and secure authentication

## 🏗️ Architecture

### Frontend (Vue.js 3)
- **Framework**: Vue.js 3 with Composition API
- **Styling**: Tailwind CSS for responsive design
- **Routing**: Vue Router for navigation
- **HTTP Client**: Axios for API communication
- **Build Tool**: Vite for fast development and building

### Backend (Node.js/Express)
- **Framework**: Express.js
- **Database**: MongoDB with Mongoose ODM
- **Authentication**: JWT (JSON Web Tokens)
- **Validation**: Express-validator for input validation
- **Security**: bcrypt for password hashing, CORS enabled

### Testing
- **Backend Testing**: Vitest with real database connections
- **Frontend Testing**: Cypress for end-to-end testing
- **Code Coverage**: Comprehensive test coverage across all components


## 📋 Requirements

- Node.js (v16 or higher)
- npm (v8 or higher)
- MongoDB Atlas account or local MongoDB installation
- Git

## 🚀 Installation

### 1. Clone the Repository
```bash
git clone https://gitlab.com/alierfan/task-manager.git
cd task-manager
```

### 2. Backend Setup
```bash
cd backend
npm install
```

### 3. Frontend Setup
```bash
cd ../frontend
npm install
```

## ⚙️ Setup Instructions

### 1. Environment Configuration

Create a `.env` file in the backend directory with the following variables:

```bash
# Database Configuration
MONGODB_URI=mongodb+srv://your-username:your-password@cluster.mongodb.net/task_manager_db

# JWT Configuration
JWT_SECRET=your-super-secret-jwt-key-here

# Server Configuration
PORT=3000
NODE_ENV=development

# Frontend URL (for CORS)
FRONTEND_URL=http://localhost:5173
```

**Important**: Replace the MongoDB connection string with your actual MongoDB Atlas credentials.

### 2. Database Setup

The application will automatically create the necessary collections when you first run it. No manual database setup is required.

### 3. Start the Application

#### Backend Server
```bash
cd backend
npm start
```
The backend server will start on `http://localhost:3000`

#### Frontend Development Server
```bash
cd frontend
npm run dev
```
The frontend will start on `http://localhost:5173`

### 4. Access the Application

Open your browser and navigate to `http://localhost:5173` to access the Task Manager application.

## 📖 Usage

### User Registration and Login
1. Click "Register" to create a new account
2. Fill in your username, email, and password
3. After registration, you'll be redirected to login
4. Enter your credentials to access the task manager

### Managing Tasks
1. **Create Task**: Click the "+" button to open the task creation dialog
2. **View Tasks**: Tasks are organized in three columns: To Do, In Progress, Done
3. **Edit Task**: Click on any task to edit its details
4. **Update Status**: Drag tasks between columns or use the status dropdown
5. **Delete Task**: Use the delete button in the task edit view

### Task Properties
- **Title**: Brief description of the task
- **Description**: Detailed task information
- **Status**: To Do, In Progress, or Done
- **Priority**: Low, Medium, or High
- **Due Date**: Optional deadline for the task

## 🧪 Testing

### Backend Testing
```bash
cd backend
npm test
```

### Frontend E2E Testing
```bash
cd frontend
npm run test:e2e
```

### Test Coverage
```bash
# Backend test coverage
cd backend
npm run test:coverage

# View detailed test results
npm run test:verbose
```

### Test Files Structure
- **Backend Tests**: Located in `backend/tests/`
  - Authentication tests
  - Task controller tests
  - Utility and validation tests
- **Frontend Tests**: Located in `frontend/cypress/e2e/`
  - Task creation and management
  - User authentication flows
  - Responsive design testing

## 📡 API Documentation

### Authentication Endpoints
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login

### Task Endpoints
- `GET /api/tasks` - Get all user tasks
- `POST /api/tasks` - Create a new task
- `PUT /api/tasks/:id` - Update a task
- `DELETE /api/tasks/:id` - Delete a task

### Request/Response Examples

#### Create Task
```bash
POST /api/tasks
Content-Type: application/json
Authorization: Bearer <jwt-token>

{
  "title": "Complete project documentation",
  "description": "Write comprehensive README and API docs",
  "status": "To Do",
  "priority": "High",
  "dueDate": "2024-01-15"
}
```

## 🐳 Docker Support

### Using Docker Compose
```bash
# Start all services
docker-compose up

# Start in detached mode
docker-compose up -d

# Stop services
docker-compose down
```

The Docker setup includes:
- Frontend service on port 5173
- Backend service on port 3000
- Automatic environment configuration

## 🔧 Development

### Code Style
- ESLint configuration for both frontend and backend
- Consistent formatting and best practices
- Git hooks for code quality

### Project Structure
```
task-manager/
├── backend/           # Express.js API server
│   ├── models/       # Mongoose schemas
│   ├── routes/       # API route handlers
│   ├── middleware/   # Custom middleware
│   └── tests/        # Backend test suites
├── frontend/         # Vue.js application
│   ├── src/          # Source code
│   ├── cypress/      # E2E tests
│   └── public/       # Static assets
└── docker-compose.yml # Container orchestration
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📝 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🚀 Deployment

The application is containerized and ready for deployment on:
- Docker containers
- Cloud platforms (Heroku, AWS, Azure)
- Container orchestration (Kubernetes)

## 📞 Support

For support and questions:
- Create an issue in the repository
- Check existing documentation
- Review test examples for usage patterns

---

**Built with ❤️ for B215 Software Testing Assignment**
