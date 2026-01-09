// Dashboard functionality
document.addEventListener('DOMContentLoaded', function() {
    // Protect the page
    if (!protectPage()) return;
    
    // Load user-specific content
    loadDashboardData();
    
    // Update welcome message if it exists
    updateWelcomeMessage();
});

// Common dashboard functions
function protectPage() {
    const currentUser = getCurrentUser();
    if (!currentUser) {
        window.location.href = 'index.html';
        return false;
    }
    return true;
}

function getCurrentUser() {
    const userStr = sessionStorage.getItem('currentUser');
    return userStr ? JSON.parse(userStr) : null;
}

function logout() {
    sessionStorage.removeItem('currentUser');
    window.location.href = 'index.html';
}

function goBack() {
    const currentUser = getCurrentUser();
    if (currentUser) {
        if (currentUser.type === 'admin') {
            window.location.href = 'admin-dashboard.html';
        } else {
            window.location.href = 'student-dashboard.html';
        }
    } else {
        window.history.back();
    }
}

function navigateTo(url) {
    window.location.href = url;
}

// Update welcome message with user's name
function updateWelcomeMessage() {
    const currentUser = getCurrentUser();
    if (currentUser) {
        const welcomeElements = document.querySelectorAll('.welcome-msg');
        welcomeElements.forEach(element => {
            if (element.innerHTML.includes('Admin')) {
                element.innerHTML = `Welcome, ${currentUser.name}!`;
            } else if (element.innerHTML.includes('Student')) {
                element.innerHTML = `Welcome, ${currentUser.name}!`;
            }
        });
        
        // Update student name in dashboard if element exists
        const studentNameElement = document.getElementById('student-name');
        if (studentNameElement) {
            studentNameElement.textContent = currentUser.name;
        }
    }
}

// Load dashboard statistics
function loadDashboardData() {
    const currentUser = getCurrentUser();
    if (!currentUser) return;
    
    if (currentUser.type === 'admin') {
        loadAdminStats();
    } else {
        loadStudentStats();
    }
}

// Load admin dashboard statistics
function loadAdminStats() {
    const internships = JSON.parse(localStorage.getItem('internships') || '[]');
    const applications = JSON.parse(localStorage.getItem('applications') || '[]');
    const roadmaps = JSON.parse(localStorage.getItem('roadmaps') || '[]');
    
    // Update total internships
    const totalInternshipsElement = document.getElementById('total-internships');
    if (totalInternshipsElement) {
        totalInternshipsElement.textContent = internships.length;
    }
    
    // Update pending applications
    const pendingApplications = applications.filter(app => app.status === 'pending');
    const totalApplicationsElement = document.getElementById('total-applications');
    if (totalApplicationsElement) {
        totalApplicationsElement.textContent = pendingApplications.length;
    }
    
    // Update total roadmaps
    const totalRoadmapsElement = document.getElementById('total-roadmaps');
    if (totalRoadmapsElement) {
        totalRoadmapsElement.textContent = roadmaps.length;
    }
}

// Load student dashboard statistics
function loadStudentStats() {
    const currentUser = getCurrentUser();
    const students = JSON.parse(localStorage.getItem('students') || '[]');
    const student = students.find(s => s.id === currentUser.id);
    
    if (!student) return;
    
    const applications = JSON.parse(localStorage.getItem('applications') || '[]');
    const studentApplications = applications.filter(app => app.studentId === student.id);
    const acceptedApplications = studentApplications.filter(app => app.status === 'accepted');
    
    // Update applications submitted
    const submittedElement = document.getElementById('applications-submitted');
    if (submittedElement) {
        submittedElement.textContent = studentApplications.length;
    }
    
    // Update applications accepted
    const acceptedElement = document.getElementById('applications-accepted');
    if (acceptedElement) {
        acceptedElement.textContent = acceptedApplications.length;
    }
    
    // Update profile completion (basic calculation)
    const completionElement = document.getElementById('profile-completion');
    if (completionElement) {
        let completion = 25; // Base for having name and email
        if (student.phone) completion += 15;
        if (student.education) completion += 20;
        if (student.skills && student.skills.length > 0) completion += 20;
        if (student.experience) completion += 20;
        
        completionElement.textContent = Math.min(completion, 100) + '%';
    }
}

// Initialize sample data if none exists
function initializeSampleData() {
    // Initialize with sample internships if none exist
    const internships = JSON.parse(localStorage.getItem('internships') || '[]');
    if (internships.length === 0) {
        const sampleInternships = [
            {
                id: '1',
                title: 'Software Development Intern',
                organisation: 'Tech Corp',
                description: 'Work on exciting web development projects using modern technologies.',
                skills: 'JavaScript, React, Node.js',
                category: 'Technology',
                education: "Bachelor's Degree",
                location: 'Remote',
                seats: 5,
                availableSeats: 5,
                duration: '3 months',
                stipend: '$1000/month',
                createdAt: new Date().toISOString(),
                postedBy: 'admin'
            },
            {
                id: '2',
                title: 'Marketing Intern',
                organisation: 'Marketing Solutions Inc.',
                description: 'Assist with digital marketing campaigns and social media management.',
                skills: 'Social Media, Content Creation, Analytics',
                category: 'Marketing',
                education: 'Any',
                location: 'New York, NY',
                seats: 3,
                availableSeats: 3,
                duration: '4 months',
                stipend: '$800/month',
                createdAt: new Date().toISOString(),
                postedBy: 'admin'
            }
        ];
        localStorage.setItem('internships', JSON.stringify(sampleInternships));
    }
    
    // Initialize with sample roadmaps if none exist
    const roadmaps = JSON.parse(localStorage.getItem('roadmaps') || '[]');
    if (roadmaps.length === 0) {
        const sampleRoadmaps = [
            {
                id: '1',
                title: 'Full Stack Web Development',
                description: 'Complete roadmap to become a full-stack web developer',
                category: 'Web Development',
                difficulty: 'Intermediate',
                duration: '6 months',
                steps: [
                    'Learn HTML & CSS',
                    'Master JavaScript fundamentals',
                    'Learn React.js',
                    'Understand Node.js and Express',
                    'Database basics (MongoDB/MySQL)',
                    'Build full-stack projects'
                ],
                skills: ['HTML', 'CSS', 'JavaScript', 'React', 'Node.js', 'MongoDB'],
                enrolled: 150,
                rating: 4.8,
                createdAt: new Date().toISOString()
            },
            {
                id: '2',
                title: 'Data Science Fundamentals',
                description: 'Learn the basics of data science and machine learning',
                category: 'Data Science',
                difficulty: 'Beginner',
                duration: '4 months',
                steps: [
                    'Python programming basics',
                    'Data manipulation with Pandas',
                    'Data visualization',
                    'Statistics fundamentals',
                    'Machine learning basics',
                    'Complete a capstone project'
                ],
                skills: ['Python', 'Pandas', 'Matplotlib', 'Statistics', 'Scikit-learn'],
                enrolled: 200,
                rating: 4.7,
                createdAt: new Date().toISOString()
            }
        ];
        localStorage.setItem('roadmaps', JSON.stringify(sampleRoadmaps));
    }
}

// Call initialization when dashboard loads
document.addEventListener('DOMContentLoaded', function() {
    initializeSampleData();
});