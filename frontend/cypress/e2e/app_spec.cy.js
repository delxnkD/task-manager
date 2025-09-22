describe('Task Manager Application - Main Workflows', () => {
    beforeEach(() => {
        // Visit the application (will redirect to /auth if not authenticated)
        cy.visit('http://localhost:5173');
    });

    describe('Authentication Flow', () => {
        it('should display the login page initially', () => {
            // Check for auth page elements
            cy.contains('Task manager').should('be.visible');
            cy.contains('Login').should('be.visible');
            cy.contains('Register').should('be.visible');
            cy.get('input[placeholder="you@example.com"]').should('be.visible');
            cy.get('input[placeholder="••••••••"]').should('be.visible');
        });

        it('should handle user registration flow', () => {
            // Click register tab
            cy.contains('Register').click();
            
            // Fill registration form
            cy.get('input[placeholder="Jane Doe"]').type('testuser123');
            cy.get('input[placeholder="you@example.com"]').type('testuser123@example.com');
            cy.get('input[placeholder="••••••••"]').type('password123');
            
            // Submit registration
            cy.get('button').contains('Create account').click();
            
            // Should redirect to task manager or show success
            cy.url().should('not.contain', '/auth');
        });

        it('should handle user login flow', () => {
            // Ensure we're on login tab
            cy.contains('Login').click();
            
            // Fill login form
            cy.get('input[placeholder="you@example.com"]').type('testuser123@example.com');
            cy.get('input[placeholder="••••••••"]').type('password123');
            
            // Submit login
            cy.get('button').contains('Sign in').click();
            
            // Should redirect to task manager
            cy.url().should('eq', 'http://localhost:5173/');
            cy.contains('Create a Task').should('be.visible');
        });

        it('should handle logout functionality', () => {
            // First login
            cy.contains('Login').click();
            cy.get('input[placeholder="you@example.com"]').type('testuser123@example.com');
            cy.get('input[placeholder="••••••••"]').type('password123');
            cy.get('button').contains('Sign in').click();
            
            // Wait for redirect to task manager
            cy.contains('Create a Task').should('be.visible');
            
            // Logout
            cy.get('button').contains('Logout').click();
            
            // Should redirect to auth page
            cy.url().should('contain', '/auth');
            cy.contains('Login').should('be.visible');
        });
    });

    describe('Task Manager Interface', () => {
        beforeEach(() => {
            // Login before each test
            cy.visit('http://localhost:5173');
            cy.contains('Login').click();
            cy.get('input[placeholder="you@example.com"]').type('testuser123@example.com');
            cy.get('input[placeholder="••••••••"]').type('password123');
            cy.get('button').contains('Sign in').click();
            cy.contains('Create a Task').should('be.visible');
        });

        it('should display task columns', () => {
            cy.contains('Open').should('be.visible');
            cy.contains('In Progress').should('be.visible');
            cy.contains('Done').should('be.visible');
        });

        it('should display create task button', () => {
            cy.get('button.nav-btn').contains('Create a Task').should('be.visible');
        });

        it('should handle responsive design', () => {
            // Test desktop view
            cy.viewport(1280, 720);
            cy.contains('Open').should('be.visible');
            
            // Test tablet view
            cy.viewport(768, 1024);
            cy.contains('Open').should('be.visible');
            
            // Test mobile view
            cy.viewport(375, 667);
            cy.contains('Open').should('be.visible');
        });
    });

    describe('Navigation and Routing', () => {
        it('should protect routes when not authenticated', () => {
            cy.visit('http://localhost:5173/');
            cy.url().should('contain', '/auth');
            cy.contains('Login').should('be.visible');
        });

        it('should redirect authenticated users to task manager', () => {
            // Login
            cy.visit('http://localhost:5173');
            cy.contains('Login').click();
            cy.get('input[placeholder="you@example.com"]').type('testuser123@example.com');
            cy.get('input[placeholder="••••••••"]').type('password123');
            cy.get('button').contains('Sign in').click();
            
            // Should be on task manager
            cy.url().should('eq', 'http://localhost:5173/');
            cy.contains('Create a Task').should('be.visible');
            
            // Try to visit auth page again
            cy.visit('http://localhost:5173/auth');
            // Should stay on task manager (or redirect back)
            cy.contains('Create a Task').should('be.visible');
        });
    });
});