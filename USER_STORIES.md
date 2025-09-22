# Task Manager Application - User Stories with Acceptance Criteria

## User Story 1: User Registration
**As a** new user  
**I want to** create an account with my name, email, and password  
**So that** I can access the task management system

### Acceptance Criteria:
- Given I am on the registration page
- When I enter a valid name (2-50 characters), unique email address, and password (minimum 8 characters)
- Then I should be successfully registered and redirected to the login page
- And my password should be securely hashed in the database

**Additional Criteria:**
- Registration should fail if email already exists
- Name must be 2-50 characters long
- Email must be in valid format
- Password must be at least 8 characters
- Error messages should be displayed for invalid inputs

---

## User Story 2: User Authentication/Login
**As a** registered user  
**I want to** log in with my email and password  
**So that** I can access my personal task dashboard

### Acceptance Criteria:
- Given I am on the login page
- When I enter my correct email and password
- Then I should be authenticated and redirected to the task manager dashboard
- And I should receive a JWT access token valid for 15 minutes
- And I should receive a refresh token valid for 14 days

**Additional Criteria:**
- Login should fail with invalid credentials
- Appropriate error messages should be shown
- Session should be maintained until logout or token expiry

---

## User Story 3: Create New Task
**As an** authenticated user  
**I want to** create a new task with a title and description  
**So that** I can track work that needs to be done

### Acceptance Criteria:
- Given I am logged into the task manager
- When I click "Create a Task" button
- Then a dialog should open with form fields for title and description
- When I enter a unique title and optional description and submit
- Then the task should be created with status "open"
- And the task should appear in the "Open" column
- And the dialog should close

**Additional Criteria:**
- Title is required and must be unique
- Description is optional
- Task should default to "open" status
- Cannot create duplicate tasks with same title
- Form validation should prevent empty title submission

---

## User Story 4: View All Tasks
**As an** authenticated user  
**I want to** see all my tasks organized by status  
**So that** I can understand my current workload

### Acceptance Criteria:
- Given I am logged into the task manager
- When the dashboard loads
- Then I should see three columns: "Open", "In Progress", and "Done"
- And all tasks should be displayed in their respective status columns
- And each task should show its title and description

**Additional Criteria:**
- Tasks should be automatically loaded on page load
- Empty columns should be visible even with no tasks
- Task data should be fetched from the server

---

## User Story 5: Update Task Status
**As an** authenticated user  
**I want to** change a task's status between "open", "in progress", and "done"  
**So that** I can track the progress of my work

### Acceptance Criteria:
- Given I have tasks in the system
- When I click on a task or use status controls
- Then I should be able to change the status to "open", "in progress", or "done"
- And the task should move to the appropriate column
- And the change should be saved to the database

**Additional Criteria:**
- Status changes should be reflected immediately in the UI
- Only valid status values should be accepted
- Changes should persist after page refresh

---

## User Story 6: Edit Task Details
**As an** authenticated user  
**I want to** edit a task's title and description  
**So that** I can update task information as requirements change

### Acceptance Criteria:
- Given I have created tasks
- When I click on a task to edit it
- Then I should see an editable form with current title and description
- When I modify the title and/or description and save
- Then the task should be updated with the new information
- And the changes should be visible immediately

**Additional Criteria:**
- Edited title must still be unique
- Title cannot be empty
- Description can be empty
- Changes should be saved to the database
- Cancel option should discard changes

---

## User Story 7: Delete Task
**As an** authenticated user  
**I want to** delete tasks that are no longer needed  
**So that** I can keep my task list clean and relevant

### Acceptance Criteria:
- Given I have tasks in the system
- When I click delete on a task
- Then I should see a confirmation dialog
- When I confirm the deletion
- Then the task should be removed from the interface
- And the task should be deleted from the database

**Additional Criteria:**
- Deletion should require confirmation to prevent accidents
- Task should be immediately removed from the UI
- Deletion should be permanent
- Cancel option should keep the task

---

## User Story 8: User Logout
**As an** authenticated user  
**I want to** log out of the system  
**So that** I can securely end my session

### Acceptance Criteria:
- Given I am logged into the task manager
- When I click the "Logout" button
- Then I should be logged out and redirected to the login page
- And my authentication tokens should be invalidated
- And I should not be able to access protected pages without logging in again

**Additional Criteria:**
- Session should be completely cleared
- Subsequent API requests should fail without re-authentication
- Browser should not store authentication state

---

## User Story 9: Task Data Persistence
**As an** authenticated user  
**I want to** see my tasks persist across browser sessions  
**So that** my work is saved and available when I return

### Acceptance Criteria:
- Given I have created and modified tasks
- When I log out and close the browser
- And later log back in
- Then all my tasks should be displayed exactly as I left them
- And all task details (title, description, status) should be preserved

**Additional Criteria:**
- Data should be stored in MongoDB database
- No data loss should occur between sessions
- Task order and status should be maintained

---

## User Story 10: Protected Routes and Authorization
**As a** system administrator  
**I want to** ensure only authenticated users can access task management features  
**So that** the system remains secure and user data is protected

### Acceptance Criteria:
- Given I am not logged in
- When I try to access the task manager dashboard directly
- Then I should be redirected to the login page
- When I am logged in with a valid token
- Then I should be able to access all task management features
- When my token expires
- Then I should be prompted to log in again

**Additional Criteria:**
- All API endpoints should require valid JWT tokens
- Expired tokens should be rejected
- Invalid or missing tokens should return 401 Unauthorized
- Protected routes should redirect unauthenticated users
- Token should be included in all API requests

---

## Summary

These 10 user stories cover the core functionality of your task management application:

1. **User Registration** - Account creation
2. **User Authentication** - Login/logout
3. **Create New Task** - Task creation
4. **View All Tasks** - Task display and organization
5. **Update Task Status** - Status management
6. **Edit Task Details** - Task modification
7. **Delete Task** - Task removal
8. **User Logout** - Session management
9. **Task Data Persistence** - Data storage
10. **Protected Routes** - Security and authorization

Each story includes specific, measurable, and testable acceptance criteria that will guide your automated testing implementation.