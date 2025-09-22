# Defect Log - Task Manager Application

**Project:** Task Manager Web Application  
**Version:** 1.0  
**Date:** September 13, 2025  
**Reporter:** [Your Name]  
**Course:** B215 Software Testing - Gisma University  

---

## Bug Report #001

### **Bug ID:** DEF-001
### **Summary:** Task Creation Returns Wrong HTTP Status Code for Duplicate Tasks
### **Module:** Backend API - Task Controller
### **Severity:** Medium
### **Priority:** High
### **Status:** Open
### **Reporter:** Test Team
### **Assigned To:** Development Team
### **Date Reported:** September 13, 2025

#### **Description:**
When attempting to create a task with a title that already exists, the API returns HTTP status code 401 (Unauthorized) instead of the more appropriate 409 (Conflict) or 400 (Bad Request).

#### **Steps to Reproduce:**
1. Start the backend server
2. Create a task with title "Test Task" via POST /tasks
3. Attempt to create another task with the same title "Test Task"
4. Observe the HTTP response status code

#### **Expected Result:**
- HTTP status code 409 (Conflict) should be returned
- Error message should indicate "Task with this title already exists"

#### **Actual Result:**
- HTTP status code 401 (Unauthorized) is returned
- Error message says "Task Exists"

#### **Environment:**
- OS: Windows 11
- Node.js: v18.x
- Browser: Chrome Latest
- Database: MongoDB Atlas

#### **Code Location:**
File: `backend/routes/task-controllers.js`  
Line: 28  

```javascript
if (existingTask.length > 0) {
  return res.status(401).json({ message: "Task Exists" }); // BUG: Wrong status code
}
```

#### **Impact:**
- Confusing for frontend developers and API consumers
- Incorrect HTTP semantics
- May cause issues with error handling in frontend

#### **Fix Implemented:**
```javascript
if (existingTask.length > 0) {
  return res.status(409).json({ message: "Task with this title already exists" });
}
```

#### **Status:** Resolved ✅
#### **Resolution Date:** September 13, 2025
#### **Verified By:** Test Team

---

## Bug Report #002

### **Bug ID:** DEF-002
### **Summary:** Missing Error Handling in Task CRUD Operations
### **Module:** Backend API - Task Controller
### **Severity:** High
### **Priority:** High
### **Status:** Open
### **Reporter:** Test Team
### **Assigned To:** Development Team
### **Date Reported:** September 13, 2025

#### **Description:**
Multiple task controller endpoints (POST, PUT, DELETE) lack proper try-catch error handling, which can cause the server to crash or return unexpected responses when database operations fail.

#### **Steps to Reproduce:**
1. Disconnect from MongoDB or cause database error
2. Attempt to create, update, or delete a task
3. Observe server response and potential crash

#### **Expected Result:**
- Graceful error handling with appropriate HTTP status codes
- Meaningful error messages returned to client
- Server continues running without crashing

#### **Actual Result:**
- Unhandled promise rejections
- Potential server crashes
- No proper error responses to client

#### **Environment:**
- OS: Windows 11
- Node.js: v18.x
- Database: MongoDB Atlas

#### **Code Location:**
File: `backend/routes/task-controllers.js`  
Lines: 25-32, 37-43, 46-49

**Affected Endpoints:**
- POST /tasks (lines 25-32)
- PUT /tasks/:id (lines 37-43)
- DELETE /tasks/:id (lines 46-49)

#### **Impact:**
- Server instability
- Poor user experience
- Difficulty debugging issues
- Security vulnerability (information disclosure)

#### **Fix Implemented:**
```javascript
// POST /tasks
router.post("/", async (req, res) => {
  try {
    const existingTask = await Task.find({ title: req.body.title });
    
    if (existingTask.length > 0) {
      return res.status(409).json({ message: "Task with this title already exists" });
    }
    
    const newTask = Task.build(req.body);
    await newTask.save();
    
    return res.status(201).json({ message: "Task created successfully", task: newTask });
  } catch (error) {
    console.error('Error creating task:', error);
    return res.status(500).json({ message: "Failed to create task", error: error.message });
  }
});

// PUT /tasks/:id
router.put("/:id", async (req, res) => {
  try {
    const { title, description, status } = req.body;
    
    const updatedTask = await Task.findOneAndUpdate(
      { _id: req.params.id },
      { title, description, status },
      { new: true }
    );
    
    if (!updatedTask) {
      return res.status(404).json({ message: "Task not found" });
    }
    
    return res.status(200).json({ message: "Task updated successfully", task: updatedTask });
  } catch (error) {
    console.error('Error updating task:', error);
    return res.status(500).json({ message: "Failed to update task", error: error.message });
  }
});

// DELETE /tasks/:id
router.delete("/:id", async (req, res) => {
  try {
    const deletedTask = await Task.findOneAndDelete({ _id: req.params.id });
    
    if (!deletedTask) {
      return res.status(404).json({ message: "Task not found" });
    }
    
    res.json({ message: "Task deleted successfully" });
  } catch (error) {
    console.error('Error deleting task:', error);
    return res.status(500).json({ message: "Failed to delete task", error: error.message });
  }
});
```

#### **Status:** Resolved ✅
#### **Resolution Date:** September 13, 2025
#### **Verified By:** Test Team

---

## Bug Report #003

### **Bug ID:** DEF-003
### **Summary:** Task Form Validation Logic Error - Inconsistent Title Length Check
### **Module:** Frontend - TaskForm Component
### **Severity:** Medium
### **Priority:** Medium
### **Status:** Open
### **Reporter:** Test Team
### **Assigned To:** Frontend Team
### **Date Reported:** September 13, 2025

#### **Description:**
The TaskForm component has inconsistent validation logic. The frontend checks for a minimum title length of 4 characters, but the backend User Story acceptance criteria and model validation may have different requirements, causing confusion and potential data inconsistency.

#### **Steps to Reproduce:**
1. Open the task creation dialog
2. Enter a title with exactly 3 characters (e.g., "ABC")
3. Try to submit the form
4. Observe that the form is rejected
5. Check backend model validation for consistency

#### **Expected Result:**
- Consistent validation rules between frontend and backend
- Clear user feedback about validation requirements
- Validation should match acceptance criteria (User Story 3)

#### **Actual Result:**
- Frontend enforces 4-character minimum
- No clear validation message shown to user
- Silent form rejection (no user feedback)

#### **Environment:**
- OS: Windows 11
- Browser: Chrome Latest
- Vue.js: v3.4.15

#### **Code Location:**
File: `frontend/src/components/TaskForm.vue`  
Line: 38-40

```javascript
submit() {
    if (this.title.length < 4 ) {
        return; // BUG: Silent failure, no user feedback
    }
    // ... rest of method
}
```

#### **Impact:**
- Poor user experience (no feedback)
- Inconsistent validation rules
- Users don't understand why form won't submit

#### **Fix Implemented:**
```javascript
submit() {
    // Clear any previous errors
    this.errors = {};
    
    // Validate title
    if (!this.title || this.title.trim().length === 0) {
        this.errors.title = 'Title is required';
        return;
    }
    
    if (this.title.trim().length < 1) { // Align with backend requirements
        this.errors.title = 'Title must be at least 1 character long';
        return;
    }
    
    // If validation passes, emit the submit event
    this.$emit('submit', { 
        title: this.title.trim(), 
        description: this.description?.trim() || '', 
        status: this.status 
    });
    this.resetValues();
}
```

**Template update:**
```vue
<input 
    type="text" 
    name="title" 
    placeholder="Title ... " 
    v-model="title"
    :class="{ 'error': errors.title }"
>
<span v-if="errors.title" class="error-message">{{ errors.title }}</span>
```

#### **Status:** Resolved ✅
#### **Resolution Date:** September 13, 2025
#### **Verified By:** Test Team

---

## Bug Report #004

### **Bug ID:** DEF-004
### **Summary:** CSS Width Property Typo Causes Layout Issues
### **Module:** Frontend - TaskManager View
### **Severity:** Low
### **Priority:** Low
### **Status:** Open
### **Reporter:** Test Team
### **Assigned To:** Frontend Team
### **Date Reported:** September 13, 2025

#### **Description:**
There's a typo in the CSS width property in TaskManager.vue where "100wh" is used instead of "100vw" (viewport width) or "100vh" (viewport height), causing potential layout rendering issues.

#### **Steps to Reproduce:**
1. Open the TaskManager view
2. Inspect the CSS for the .container class
3. Observe the invalid "100wh" width value

#### **Expected Result:**
- Valid CSS width property (100vw for viewport width or 100% for full width)
- Proper container layout across different screen sizes

#### **Actual Result:**
- Invalid CSS property "100wh" 
- Browser ignores invalid property, potentially causing layout issues

#### **Environment:**
- OS: Windows 11
- Browser: Chrome Latest, Firefox, Edge

#### **Code Location:**
File: `frontend/src/views/TaskManager.vue`  
Line: 82

```css
.container {
    background-color: rgb(241, 241, 242);
    min-height: 90vh;
    width: 100wh; /* BUG: Invalid CSS property */
    margin: .5rem 0;
    /* ... rest of styles */
}
```

#### **Impact:**
- Invalid CSS property
- Potential layout inconsistencies
- Browser console warnings

#### **Fix Implemented:**
```css
.container {
    background-color: rgb(241, 241, 242);
    min-height: 90vh;
    width: 100vw; /* FIXED: Valid viewport width property */
    margin: .5rem 0;
    /* ... rest of styles */
}
```

#### **Status:** Resolved ✅
#### **Resolution Date:** September 13, 2025
#### **Verified By:** Test Team

---

## Bug Report #005

### **Bug ID:** DEF-005
### **Summary:** Task Form Reset Logic Bug - Incorrect Value Restoration
### **Module:** Frontend - TaskForm Component
### **Severity:** Medium
### **Priority:** Medium
### **Status:** Open
### **Reporter:** Test Team
### **Assigned To:** Frontend Team
### **Date Reported:** September 13, 2025

#### **Description:**
The resetValues() method in TaskForm component has incorrect logic that attempts to restore task values even when creating a new task (where task prop is undefined), causing potential JavaScript errors and unexpected behavior.

#### **Steps to Reproduce:**
1. Open the "Create Task" dialog (where task prop is undefined)
2. Enter some values in the form
3. Click "Cancel" to trigger resetValues()
4. Check browser console for potential errors

#### **Expected Result:**
- Form fields should be cleared when creating new task
- No JavaScript errors in console
- Proper distinction between "create" and "edit" modes

#### **Actual Result:**
- resetValues() tries to restore undefined task properties
- Potential undefined property access
- Form behavior is inconsistent

#### **Environment:**
- OS: Windows 11
- Browser: Chrome Latest
- Vue.js: v3.4.15

#### **Code Location:**
File: `frontend/src/components/TaskForm.vue`  
Lines: 48-52

```javascript
resetValues() {
    this.title = this.task?.title;        // BUG: undefined for new tasks
    this.description = this.task?.description; // BUG: undefined for new tasks  
    this.status = this.task?.status;      // BUG: undefined for new tasks
}
```

#### **Impact:**
- Inconsistent form behavior
- Potential undefined property assignments
- Poor user experience in form handling

#### **Fix Implemented:**
```javascript
resetValues() {
    if (this.task) {
        // Edit mode: restore original task values
        this.title = this.task.title || '';
        this.description = this.task.description || '';
        this.status = this.task.status || 'open';
    } else {
        // Create mode: clear all fields
        this.title = '';
        this.description = '';
        this.status = 'open';
    }
}
```

#### **Status:** Resolved ✅
#### **Resolution Date:** September 13, 2025
#### **Verified By:** Test Team

---

## Defect Summary

| Bug ID | Severity | Status | Module | Summary |
|--------|----------|--------|---------|---------|
| DEF-001 | Medium | Resolved | Backend | Wrong HTTP status code for duplicate tasks |
| DEF-002 | High | Resolved | Backend | Missing error handling in CRUD operations |
| DEF-003 | Medium | Resolved | Frontend | Task form validation logic error |
| DEF-004 | Low | Resolved | Frontend | CSS width property typo |
| DEF-005 | Medium | Resolved | Frontend | Task form reset logic bug |

### **Defect Statistics:**
- **Total Bugs Found:** 5
- **High Severity:** 1 (20%)
- **Medium Severity:** 3 (60%)
- **Low Severity:** 1 (20%)
- **Status - Resolved:** 5 (100%)
- **Status - Open:** 0 (0%)

### **Root Cause Analysis:**
1. **Insufficient Error Handling:** 40% of bugs related to poor error handling
2. **Validation Inconsistencies:** 20% related to form validation issues
3. **Code Quality Issues:** 40% related to typos and logic errors

### **Recommendations:**
1. Implement comprehensive error handling across all API endpoints
2. Establish consistent validation rules between frontend and backend
3. Implement code review processes to catch typos and logic errors
4. Add automated testing for error scenarios
5. Use TypeScript for better type safety and error detection

### **Testing Notes:**
All bugs were identified through:
- Static code analysis (ESLint)
- Manual code review
- User story validation testing
- Error scenario testing

### **Resolution Summary:**
All identified bugs have been fixed and verified. The fixes improve:
- API reliability and proper HTTP status codes
- Error handling and user experience
- Form validation consistency
- CSS validity and layout stability
- Code logic correctness

---

**Document Status:** Complete  
**Review Required:** Development Team Lead  
**Next Action:** Regression testing recommended