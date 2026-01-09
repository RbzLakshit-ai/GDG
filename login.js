// Login page functionality
document.addEventListener('DOMContentLoaded', function() {
    // Show admin login by default
    showLogin('admin');
    showAdminForm('signup');
    
    // Initialize navigation
    initializeNavigation();
});

// Navigation functionality
function initializeNavigation() {
    // Mobile menu toggle
    const navToggle = document.getElementById('nav-toggle');
    const navMenu = document.getElementById('nav-menu');
    
    if (navToggle && navMenu) {
        navToggle.addEventListener('click', function() {
            navMenu.classList.toggle('show');
            navToggle.classList.toggle('active');
        });
    }
    
    // Smooth scrolling for navigation links
    const navLinks = document.querySelectorAll('.nav-link');
    navLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            const targetId = this.getAttribute('href').substring(1);
            scrollToSection(targetId);
        });
    });
    
    // Update active nav link on scroll
    window.addEventListener('scroll', updateActiveNavLink);
}

// Smooth scroll to section
function scrollToSection(sectionId) {
    const element = document.getElementById(sectionId);
    if (element) {
        const offsetTop = element.offsetTop - 80; // Account for fixed navbar
        window.scrollTo({
            top: offsetTop,
            behavior: 'smooth'
        });
        
        // Update active nav link
        updateActiveNavLink();
        
        // Close mobile menu if open
        const navMenu = document.getElementById('nav-menu');
        const navToggle = document.getElementById('nav-toggle');
        if (navMenu && navToggle) {
            navMenu.classList.remove('show');
            navToggle.classList.remove('active');
        }
    }
}

// Update active navigation link based on scroll position
function updateActiveNavLink() {
    const sections = document.querySelectorAll('section[id]');
    const navLinks = document.querySelectorAll('.nav-link');
    
    let current = '';
    
    sections.forEach(section => {
        const sectionTop = section.offsetTop - 100;
        const sectionHeight = section.offsetHeight;
        if (window.pageYOffset >= sectionTop && window.pageYOffset < sectionTop + sectionHeight) {
            current = section.getAttribute('id');
        }
    });
    
    navLinks.forEach(link => {
        link.classList.remove('active');
        if (link.getAttribute('href').substring(1) === current) {
            link.classList.add('active');
        }
    });
}

// Switch between admin and student login
function showLogin(type) {
    const adminLogin = document.getElementById('admin-login');
    const studentLogin = document.getElementById('student-login');
    const tabButtons = document.querySelectorAll('.tab-btn');
    
    // Remove active classes
    adminLogin.classList.remove('active');
    studentLogin.classList.remove('active');
    tabButtons.forEach(btn => btn.classList.remove('active'));
    
    // Add active class to selected type
    if (type === 'admin') {
        adminLogin.classList.add('active');
        tabButtons[0].classList.add('active');
    } else {
        studentLogin.classList.add('active');
        tabButtons[1].classList.add('active');
    }
}

// Show admin signup or login form
function showAdminForm(type) {
    const signupForm = document.getElementById('admin-signup');
    const loginForm = document.getElementById('admin-login-form');
    const optionButtons = document.querySelectorAll('.option-btn');
    
    // Hide both forms
    signupForm.style.display = 'none';
    loginForm.style.display = 'none';
    
    // Remove active state from buttons
    optionButtons.forEach(btn => btn.classList.remove('active'));
    
    // Show selected form and activate button
    if (type === 'signup') {
        signupForm.style.display = 'block';
        optionButtons[0].classList.add('active');
    } else {
        loginForm.style.display = 'block';
        optionButtons[1].classList.add('active');
    }
}

// Admin signup handler
function adminSignup(event) {
    event.preventDefault();
    
    const formData = new FormData(event.target);
    const adminData = {
        name: formData.get('adminName'),
        email: formData.get('adminEmail'),
        password: formData.get('adminPassword'),
        confirmPassword: formData.get('adminConfirmPassword')
    };
    
    // Validate passwords match
    if (adminData.password !== adminData.confirmPassword) {
        alert('Passwords do not match!');
        return;
    }
    
    // Validate password strength (basic)
    if (adminData.password.length < 6) {
        alert('Password must be at least 6 characters long!');
        return;
    }
    
    // Store admin data (in real app, this would be sent to server)
    const existingAdmins = JSON.parse(localStorage.getItem('admins') || '[]');
    
    // Check if admin already exists
    if (existingAdmins.some(admin => admin.email === adminData.email)) {
        alert('An admin with this email already exists!');
        return;
    }
    
    // Add new admin
    existingAdmins.push({
        id: Date.now().toString(),
        name: adminData.name,
        email: adminData.email,
        password: adminData.password, // In real app, this would be hashed
        createdAt: new Date().toISOString()
    });
    
    localStorage.setItem('admins', JSON.stringify(existingAdmins));
    
    alert('Admin account created successfully! You can now login.');
    
    // Switch to login form
    showAdminForm('login');
    
    // Clear the form
    event.target.reset();
}

// Admin login handler
function adminLogin(event) {
    event.preventDefault();
    
    const formData = new FormData(event.target);
    const loginData = {
        email: formData.get('adminLoginEmail'),
        password: formData.get('adminLoginPassword')
    };
    
    // Get stored admins
    const admins = JSON.parse(localStorage.getItem('admins') || '[]');
    
    // Find matching admin
    const admin = admins.find(a => a.email === loginData.email && a.password === loginData.password);
    
    if (admin) {
        // Store current session
        sessionStorage.setItem('currentUser', JSON.stringify({
            id: admin.id,
            name: admin.name,
            email: admin.email,
            type: 'admin'
        }));
        
        // Redirect to admin dashboard
        window.location.href = 'admin-dashboard.html';
    } else {
        alert('Invalid email or password!');
    }
}

// Student login handler
function studentLogin(event) {
    event.preventDefault();
    
    const formData = new FormData(event.target);
    const studentData = {
        name: formData.get('studentName'),
        email: formData.get('studentEmail')
    };
    
    // Basic validation
    if (!studentData.name.trim() || !studentData.email.trim()) {
        alert('Please fill in all fields!');
        return;
    }
    
    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(studentData.email)) {
        alert('Please enter a valid email address!');
        return;
    }
    
    // Store or update student data
    let students = JSON.parse(localStorage.getItem('students') || '[]');
    let student = students.find(s => s.email === studentData.email);
    
    if (!student) {
        // Create new student
        student = {
            id: Date.now().toString(),
            name: studentData.name,
            email: studentData.email,
            createdAt: new Date().toISOString(),
            applications: [],
            bookmarkedRoadmaps: []
        };
        students.push(student);
    } else {
        // Update existing student name if different
        student.name = studentData.name;
        student.lastLoginAt = new Date().toISOString();
    }
    
    localStorage.setItem('students', JSON.stringify(students));
    
    // Store current session
    sessionStorage.setItem('currentUser', JSON.stringify({
        id: student.id,
        name: student.name,
        email: student.email,
        type: 'student'
    }));
    
    // Redirect to student dashboard
    window.location.href = 'student-dashboard.html';
}

// Utility function to check if user is logged in
function isLoggedIn() {
    return sessionStorage.getItem('currentUser') !== null;
}

// Get current user data
function getCurrentUser() {
    const userStr = sessionStorage.getItem('currentUser');
    return userStr ? JSON.parse(userStr) : null;
}

// Logout function
function logout() {
    sessionStorage.removeItem('currentUser');
    window.location.href = 'index.html';
}

// Protect pages (call this on dashboard pages)
function protectPage() {
    if (!isLoggedIn()) {
        window.location.href = 'index.html';
        return false;
    }
    return true;
}