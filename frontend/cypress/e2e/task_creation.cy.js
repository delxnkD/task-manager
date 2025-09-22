describe('Task Creation Scenarios', () => {
    beforeEach(() => {
        // Visit and login before each test
        cy.visit('http://localhost:5173');
        cy.contains('Login').click();
        cy.get('input[placeholder="you@example.com"]').type('testuser123@example.com');
        cy.get('input[placeholder="••••••••"]').type('password123');
        cy.get('button').contains('Sign in').click();
        cy.contains('Create a Task').should('be.visible');
    });

    describe('Task Creation Dialog', () => {
        it('should open task creation dialog', () => {
            cy.get('button.nav-btn').contains('Create a Task').click();
            cy.get('dialog[open]').should('be.visible');
        });

        it('should display task creation form fields', () => {
            cy.get('button.nav-btn').contains('Create a Task').click();
            
            // Check form fields exist within dialog
            cy.get('dialog[open]').within(() => {
                cy.get('input[name="title"]').should('be.visible');
                cy.get('textarea[name="description"]').should('be.visible');
                cy.get('select[name="status"]').should('be.visible');
            });
        });

        it('should validate required fields', () => {
            cy.get('button.nav-btn').contains('Create a Task').click();
            
            // Try to submit empty form
            cy.get('dialog[open]').within(() => {
                cy.get('button[type="submit"]').click();
            });
            
            // Should show validation or stay open (form requires min 4 chars)
            cy.get('dialog[open]').should('be.visible');
        });
    });

    describe('Task Creation Process', () => {
        it('should create a simple task successfully', () => {
            cy.get('button.nav-btn').contains('Create a Task').click();
            
            // Fill task form within dialog
            cy.get('dialog[open]').within(() => {
                cy.get('input[name="title"]').type('Test Task 1');
                cy.get('textarea[name="description"]').type('This is a test task description');
                
                // Submit form
                cy.get('button[type="submit"]').click();
            });
            
            // Verify task appears in Open column
            cy.contains('Test Task 1').should('be.visible');
        });

        it('should create task with all fields filled', () => {
            cy.get('button.nav-btn').contains('Create a Task').click();
            
            cy.get('dialog[open]').within(() => {
                cy.get('input[name="title"]').type('Comprehensive Task');
                cy.get('textarea[name="description"]').type('A task with all fields filled out');
                cy.get('select[name="status"]').select('in progress');
                
                cy.get('button[type="submit"]').click();
            });
            
            // Should appear in In Progress column
            cy.contains('h3', 'In Progress').parent().within(() => {
                cy.contains('Comprehensive Task').should('be.visible');
            });
        });

        it('should close dialog after successful creation', () => {
            cy.get('button.nav-btn').contains('Create a Task').click();
            
            cy.get('dialog[open]').within(() => {
                cy.get('input[name="title"]').type('Dialog Close Test');
                cy.get('button[type="submit"]').click();
            });
            
            // Dialog should be closed
            cy.get('dialog[open]').should('not.exist');
        });
    });

    describe('Task Creation Validation', () => {
        it('should handle minimum length validation', () => {
            cy.get('button.nav-btn').contains('Create a Task').click();
            
            cy.get('dialog[open]').within(() => {
                // Try with short title (less than 4 chars)
                cy.get('input[name="title"]').type('Hi');
                cy.get('button[type="submit"]').click();
                
                // Dialog should remain open due to validation
            });
            
            cy.get('dialog[open]').should('be.visible');
        });

        it('should handle cancel operation', () => {
            cy.get('button.nav-btn').contains('Create a Task').click();
            
            cy.get('dialog[open]').within(() => {
                cy.get('input[name="title"]').type('Cancelled Task');
                cy.get('button[type="reset"]').click();
            });
            
            // Dialog should close and task should not be created
            cy.get('dialog[open]').should('not.exist');
            cy.contains('Cancelled Task').should('not.exist');
        });
    });

    describe('Multiple Task Creation', () => {
        it('should create multiple tasks in sequence', () => {
            // Create first task
            cy.get('button.nav-btn').contains('Create a Task').click();
            cy.get('dialog[open]').within(() => {
                cy.get('input[name="title"]').type('First Task');
                cy.get('button[type="submit"]').click();
            });
            
            // Create second task
            cy.get('button.nav-btn').contains('Create a Task').click();
            cy.get('dialog[open]').within(() => {
                cy.get('input[name="title"]').type('Second Task');
                cy.get('button[type="submit"]').click();
            });
            
            // Both should be visible
            cy.contains('First Task').should('be.visible');
            cy.contains('Second Task').should('be.visible');
        });

        it('should maintain task order and display', () => {
            const tasks = ['Task Alpha', 'Task Beta', 'Task Gamma'];
            
            tasks.forEach(taskName => {
                cy.get('button.nav-btn').contains('Create a Task').click();
                cy.get('dialog[open]').within(() => {
                    cy.get('input[name="title"]').type(taskName);
                    cy.get('button[type="submit"]').click();
                });
                
                // Verify each task appears
                cy.contains(taskName).should('be.visible');
            });
        });
    });
});