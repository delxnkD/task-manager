# Test Plan Document

## Task Management Application Testing Strategy

**Project:** Task Manager Web Application  
**Version:** 1.0  
**Date:** September 13, 2025  
**Author:** [Your Name]  
**Course:** B215 Software Testing - Gisma University  

---

## 1. Test Objectives

### Primary Objectives
- **Validate Functionality**: Ensure all 10 user stories and their acceptance criteria are fully implemented and working correctly
- **Verify Quality**: Confirm the application meets functional and non-functional requirements
- **Ensure Reliability**: Validate that the application performs consistently across different scenarios
- **Security Testing**: Verify authentication and authorization mechanisms work properly
- **User Experience**: Ensure the application provides intuitive and consistent user interactions

### Secondary Objectives
- **Performance**: Verify acceptable response times for CRUD operations
- **Data Integrity**: Ensure data persistence and consistency across sessions
- **Error Handling**: Validate proper error messages and graceful failure handling
- **Cross-browser Compatibility**: Ensure consistent behavior across modern browsers

---

## 2. Scope of Testing

### Features to be Tested
✅ **User Registration** (User Story 1)
- Account creation with name, email, password validation
- Duplicate email prevention
- Password hashing and security

✅ **User Authentication** (User Story 2)  
- Login with email/password
- JWT token generation and management
- Session management and persistence

✅ **Task Creation** (User Story 3)
- Task creation dialog functionality
- Title and description input validation
- Unique title enforcement

✅ **Task Display** (User Story 4)
- Kanban board layout (Open, In Progress, Done columns)
- Task organization by status
- Automatic task loading

✅ **Task Status Updates** (User Story 5)
- Status change functionality
- Task movement between columns
- Database persistence of status changes

✅ **Task Editing** (User Story 6)
- Edit dialog functionality
- Pre-populated form data
- Update validation and persistence

✅ **Task Deletion** (User Story 7)
- Delete confirmation dialog
- Safe deletion with user confirmation
- Database removal

✅ **User Logout** (User Story 8)
- Session termination
- Token invalidation
- Proper redirection

✅ **Data Persistence** (User Story 9)
- Cross-session data retention
- MongoDB integration
- Data consistency

✅ **Protected Routes** (User Story 10)
- Authentication middleware
- Route protection
- Unauthorized access prevention

### Features NOT in Scope
- Multi-user collaboration features
- File attachments
- Task scheduling/reminders
- Email notifications
- Mobile app testing (responsive web only)

---

## 3. Test Techniques and Methods

### Testing Techniques to be Applied

#### 3.1 Equivalence Partitioning
**Applied to:**
- **User Registration**: Valid/invalid email formats, password lengths
- **Task Creation**: Valid/invalid title lengths, description formats
- **Task Status**: Valid status values (open, in progress, done)

**Example - Password Validation:**
- Valid partition: Passwords ≥ 8 characters
- Invalid partition: Passwords < 8 characters
- Boundary values: 7, 8, 9 characters

#### 3.2 Boundary Value Analysis (BVA)
**Applied to:**
- **Name field**: 1, 2, 3 characters (min boundary at 2)
- **Name field**: 49, 50, 51 characters (max boundary at 50)
- **Password field**: 7, 8, 9 characters (min boundary at 8)
- **Task title**: 3, 4, 5 characters (min boundary at 4)

#### 3.3 State Transition Testing
**Applied to:**
- **Task Status Flow**: open → in progress → done
- **User Authentication States**: logged out → logged in → logged out
- **Dialog States**: closed → open → closed

#### 3.4 Decision Table Testing
**Applied to:**
- **Login scenarios**: Combinations of valid/invalid email and password
- **Task creation**: Combinations of title presence, uniqueness, and description

---

## 4. Types of Testing

### 4.1 Unit Testing
**Scope**: Individual functions and components
**Tools**: Vitest (backend), Vue Test Utils (frontend)
**Coverage**: 
- User model validation methods
- Task model CRUD operations
- Authentication middleware functions
- Vue component methods

### 4.2 Integration Testing
**Scope**: API endpoints and database interactions
**Tools**: Vitest with Supertest, MongoDB Memory Server
**Coverage**:
- Auth endpoints (/register, /login, /logout, /refresh)
- Task endpoints (GET, POST, PUT, DELETE /tasks)
- Database integration (MongoDB operations)
- JWT token validation flow

### 4.3 End-to-End (E2E) Testing
**Scope**: Complete user workflows
**Tools**: Cypress
**Coverage**:
- Complete user registration and login flow
- Full task management workflow (create, view, edit, delete)
- Cross-component interactions
- UI state management

### 4.4 API Testing
**Scope**: Backend REST API endpoints
**Tools**: Vitest with Supertest
**Coverage**:
- Request/response validation
- Error handling
- Authentication requirements
- Data validation

---

## 5. Tools and Frameworks

### Backend Testing Stack
- **Test Framework**: Vitest
- **HTTP Testing**: Supertest
- **Database**: MongoDB Memory Server (for testing)
- **Coverage**: @vitest/coverage-v8
- **Mocking**: Vitest built-in mocks

### Frontend Testing Stack
- **E2E Testing**: Cypress
- **Component Testing**: Vue Test Utils (if needed)
- **Test Runner**: Cypress Test Runner
- **Browser Support**: Chrome, Firefox, Edge

### Static Analysis Tools
- **JavaScript/Vue**: ESLint
- **Code Formatting**: Prettier
- **Type Checking**: JSDoc validation

### Development Tools
- **API Client**: Postman/Thunder Client (manual testing)
- **Database**: MongoDB Compass (data verification)
- **Version Control**: Git (test history tracking)

---

## 6. Entry and Exit Criteria

### Entry Criteria (Prerequisites for testing)
✅ **Development Complete**: All 10 user stories implemented  
✅ **Environment Setup**: Test databases and environments configured  
✅ **Dependencies Installed**: All testing frameworks and tools ready  
✅ **Test Data Prepared**: Sample users and tasks for testing  
✅ **Documentation Available**: API documentation and user stories defined  

### Exit Criteria (Testing completion requirements)
🎯 **Functional Coverage**: All acceptance criteria for 10 user stories tested  
🎯 **Test Coverage**: Minimum 80% code coverage achieved  
🎯 **Zero Critical Bugs**: No high-severity bugs remaining  
🎯 **Performance Acceptable**: API responses under 2 seconds  
🎯 **Security Validated**: Authentication and authorization working  
🎯 **Documentation Complete**: Test results and defect logs documented  

---

## 7. Test Environment

### Development Environment
- **Frontend**: Vite dev server (localhost:5173)
- **Backend**: Node.js Express server (localhost:3000)
- **Database**: MongoDB Atlas (development cluster)
- **Authentication**: JWT tokens with 15min/14day expiry

### Test Environment
- **Frontend**: Cypress test runner
- **Backend**: Vitest with in-memory database
- **Database**: MongoDB Memory Server (isolated test data)
- **Network**: Mocked external dependencies

### Browser Support Matrix
| Browser | Version | Status |
|---------|---------|--------|
| Chrome | Latest | ✅ Primary |
| Firefox | Latest | ✅ Secondary |
| Edge | Latest | ✅ Secondary |
| Safari | Latest | 🟡 Manual only |

---

## 8. Test Execution Strategy

### Phase 1: Unit Tests (Backend)
1. **User Model Tests**: Registration validation, password hashing
2. **Task Model Tests**: CRUD operations, validation rules
3. **Auth Middleware Tests**: Token validation, route protection
4. **Controller Tests**: Request/response handling

### Phase 2: Integration Tests (API)
1. **Authentication Flow**: Register → Login → Protected routes
2. **Task Management Flow**: Create → Read → Update → Delete
3. **Error Scenarios**: Invalid data, unauthorized access
4. **Database Integration**: Data persistence, relationships

### Phase 3: End-to-End Tests (Frontend)
1. **User Journey Tests**: Complete workflows start to finish
2. **UI Interaction Tests**: Dialogs, forms, navigation
3. **Cross-Component Tests**: Data flow between components
4. **Error Handling Tests**: User-facing error scenarios

### Phase 4: Manual Testing
1. **Exploratory Testing**: Unscripted user scenarios
2. **Usability Testing**: User experience validation
3. **Browser Compatibility**: Cross-browser verification
4. **Performance Testing**: Response time validation

---

## 9. Risk Assessment

### High Risk Areas
🔴 **Authentication Security**: JWT implementation and token management  
🔴 **Data Loss**: Task deletion and data persistence  
🔴 **Concurrent Users**: Multiple users accessing same data  

### Medium Risk Areas
🟡 **Form Validation**: Client vs server-side validation consistency  
🟡 **Error Handling**: Graceful failure and user feedback  
🟡 **Browser Compatibility**: Cross-browser JavaScript behavior  

### Low Risk Areas
🟢 **UI Styling**: Visual appearance and layout  
🟢 **Performance**: Single-user scenarios with small datasets  
🟢 **Logging**: Error tracking and debugging information  

---

## 10. Test Deliverables

### Test Documentation
- ✅ **Test Plan Document** (this document)
- 📋 **Test Cases**: Detailed test scenarios for each user story
- 📊 **Test Coverage Report**: Line, branch, and function coverage
- 🐛 **Defect Log**: Bug tracking with severity and status
- 📈 **Test Execution Report**: Results summary and metrics

### Test Artifacts
- 🧪 **Unit Test Suite**: Vitest test files
- 🔗 **Integration Test Suite**: API test scenarios
- 🖱️ **E2E Test Suite**: Cypress test specifications
- 📸 **Test Evidence**: Screenshots and execution logs
- 📋 **Static Analysis Report**: ESLint findings and resolutions

---

## 11. Timeline and Milestones

| Phase | Duration | Deliverable |
|-------|----------|-------------|
| Test Planning | 1 day | Test Plan Document |
| Unit Test Development | 2 days | Backend unit tests |
| Integration Test Development | 2 days | API integration tests |
| E2E Test Development | 2 days | Cypress test suite |
| Test Execution | 1 day | Test results and coverage |
| Defect Resolution | 1 day | Bug fixes and retesting |
| Documentation | 1 day | Final reports and logs |

**Total Estimated Effort**: 10 days  
**Target Completion**: September 23, 2025  

---

## 12. Success Criteria

The testing phase will be considered successful when:

✅ **All 10 user stories** pass their acceptance criteria  
✅ **Minimum 80% code coverage** achieved  
✅ **Zero critical/high severity bugs** remain open  
✅ **All automated tests** pass consistently  
✅ **Manual testing** confirms good user experience  
✅ **Security requirements** validated  
✅ **Performance benchmarks** met  
✅ **Documentation** complete and accurate  

---

## Conclusion

This test plan provides a comprehensive strategy for validating the Task Management Application against all defined user stories and acceptance criteria. The combination of unit, integration, and end-to-end testing, along with static analysis and manual validation, ensures thorough coverage of functional and non-functional requirements.

The structured approach with clear entry/exit criteria, risk assessment, and success metrics will help ensure the application meets the quality standards required for the B215 Software Testing assignment.

---

**Document Status**: Complete  
**Review Required**: Assignment instructor  
**Next Phase**: Automated test implementation