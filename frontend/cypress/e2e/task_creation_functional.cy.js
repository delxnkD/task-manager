describe('Task Management - Functional Tests', () => {
    beforeEach(() => {
        // Login before each test
        cy.visit('http://localhost:5173');
        cy.contains('Login').click();
        cy.get('input[placeholder="you@example.com"]').type('testuser123@example.com');
        cy.get('input[placeholder="••••••••"]').type('password123');
        cy.get('button').contains('Sign in').click();
        cy.contains('Create a Task').should('be.visible');
    });

    describe('Task CRUD Operations', () => {
        it('should create and display a new task', () => {
            cy.get('button.nav-btn').contains('Create a Task').click();
            
            cy.get('dialog[open]').within(() => {
                cy.get('input[name="title"]').type('Functional Test Task');
                cy.get('textarea[name="description"]').type('Testing CRUD operations');
                cy.get('button[type="submit"]').click();
            });
            
            // Verify task appears
            cy.contains('Functional Test Task').should('be.visible');
        });

        it('should handle task status changes', () => {
            // Create a task
            cy.get('button.nav-btn').contains('Create a Task').click();
            
            cy.get('dialog[open]').within(() => {
                cy.get('input[name="title"]').type('Status Test Task');
                cy.get('textarea[name="description"]').type('For testing status changes');
                cy.get('select[name="status"]').select('open');
                cy.get('button[type="submit"]').click();
            });
            
            // Verify task appears in Open column
            cy.contains('h3', 'Open').parent().within(() => {
                cy.contains('Status Test Task').should('be.visible');
            });
        });
    });

    describe('Task Display and Organization', () => {
        it('should display tasks in correct columns', () => {
            // Create tasks for different columns
            const taskData = [
                { title: 'Open Task', status: 'open', column: 'Open' },
                { title: 'Progress Task', status: 'in progress', column: 'In Progress' },
                { title: 'Done Task', status: 'done', column: 'Done' }
            ];

            taskData.forEach(task => {
                cy.get('button.nav-btn').contains('Create a Task').click();
                cy.get('dialog[open]').within(() => {
                    cy.get('input[name="title"]').type(task.title);
                    cy.get('select[name="status"]').select(task.status);
                    cy.get('button[type="submit"]').click();
                });

                // Verify task appears in correct column
                cy.contains('h3', task.column).parent().within(() => {
                    cy.contains(task.title).should('be.visible');
                });
            });
        });

        it('should create tasks with different statuses', () => {
            const statuses = ['open', 'in progress', 'done'];
            
            statuses.forEach((status, index) => {
                cy.get('button.nav-btn').contains('Create a Task').click();
                cy.get('dialog[open]').within(() => {
                    cy.get('input[name="title"]').type(`Task ${status} ${index}`);
                    cy.get('select[name="status"]').select(status);
                    cy.get('button[type="submit"]').click();
                });
                
                cy.contains(`Task ${status} ${index}`).should('be.visible');
            });
        });
    });

    describe('UI Responsiveness', () => {
        it('should work on different screen sizes', () => {
            // Test on different viewports
            [
                { width: 1280, height: 720 },
                { width: 768, height: 1024 },
                { width: 375, height: 667 }
            ].forEach(viewport => {
                cy.viewport(viewport.width, viewport.height);
                
                // Verify Create Task button is still accessible
                cy.get('button.nav-btn').contains('Create a Task').should('be.visible');
                
                // Verify columns are visible
                cy.contains('Open').should('be.visible');
                cy.contains('In Progress').should('be.visible');
                cy.contains('Done').should('be.visible');
            });
        });

        it('should handle long task content properly', () => {
            const longTitle = 'This is a very long task title that should be handled properly by the UI without breaking the layout or causing overflow issues';
            const longDescription = 'This is an extremely long description that contains multiple sentences and should test how the UI handles lengthy content. It should wrap properly and not cause any layout issues or display problems.';

            cy.get('button.nav-btn').contains('Create a Task').click();
            cy.get('dialog[open]').within(() => {
                cy.get('input[name="title"]').type(longTitle);
                cy.get('textarea[name="description"]').type(longDescription);
                cy.get('button[type="submit"]').click();
            });

            // Verify the task appears and handles long content
            cy.contains(longTitle.substring(0, 20)).should('be.visible');
        });
    });
});