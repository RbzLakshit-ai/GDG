// Student dashboard functionality
document.addEventListener('DOMContentLoaded', function() {
    // Protect the page
    if (!protectPage()) return;
    
    // Initialize sample data
    initializeSampleData();
    
    // Load user-specific content
    loadStudentData();
    
    // Update welcome message
    updateWelcomeMessage();
});

function protectPage() {
    const currentUser = getCurrentUser();
    if (!currentUser || currentUser.type !== 'student') {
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

function navigateTo(url) {
    window.location.href = url;
}

function updateWelcomeMessage() {
    const currentUser = getCurrentUser();
    if (currentUser) {
        const studentNameElement = document.getElementById('student-name');
        if (studentNameElement) {
            studentNameElement.textContent = currentUser.name;
        }
    }
}

function loadStudentData() {
    const currentUser = getCurrentUser();
    if (!currentUser) return;
    
    // Load student statistics
    loadStudentStats();
    
    // Load recent activities
    loadRecentActivities();
}

function loadStudentStats() {
    const currentUser = getCurrentUser();
    const applications = JSON.parse(localStorage.getItem('applications') || '[]');
    const studentApplications = applications.filter(app => app.studentId === currentUser.id);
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
    
    // Update profile completion
    const students = JSON.parse(localStorage.getItem('students') || '[]');
    const student = students.find(s => s.id === currentUser.id);
    
    if (student) {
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
}

function loadRecentActivities() {
    const currentUser = getCurrentUser();
    const activitiesList = document.getElementById('activities-list');
    if (!activitiesList) return;
    
    // Get student activities
    const applications = JSON.parse(localStorage.getItem('applications') || '[]');
    const studentApplications = applications.filter(app => app.studentId === currentUser.id);
    
    // Clear existing activities except the welcome message
    const existingActivities = activitiesList.querySelectorAll('.activity-item');
    existingActivities.forEach((activity, index) => {
        if (index > 0) { // Keep the first welcome activity
            activity.remove();
        }
    });
    
    // Add recent application activities
    const recentApplications = studentApplications
        .sort((a, b) => new Date(b.appliedAt) - new Date(a.appliedAt))
        .slice(0, 5);
    
    recentApplications.forEach(application => {
        const internships = JSON.parse(localStorage.getItem('internships') || '[]');
        const internship = internships.find(i => i.id === application.internshipId);
        
        if (internship) {
            const activityItem = createActivityItem(
                getStatusIcon(application.status),
                `${getStatusText(application.status)} for ${internship.title}`,
                `at ${internship.organisation}`,
                formatTimeAgo(application.appliedAt)
            );
            activitiesList.appendChild(activityItem);
        }
    });
}

function createActivityItem(icon, title, subtitle, time) {
    const activityItem = document.createElement('div');
    activityItem.className = 'activity-item';
    
    activityItem.innerHTML = `
        <div class="activity-icon">${icon}</div>
        <div class="activity-content">
            <p>${title}</p>
            <small>${subtitle}</small>
        </div>
        <div class="activity-time">${time}</div>
    `;
    
    return activityItem;
}

function getStatusIcon(status) {
    switch (status) {
        case 'pending':
            return '⏳';
        case 'accepted':
            return '✅';
        case 'rejected':
            return '❌';
        default:
            return '📝';
    }
}

function getStatusText(status) {
    switch (status) {
        case 'pending':
            return 'Applied';
        case 'accepted':
            return 'Accepted';
        case 'rejected':
            return 'Not selected';
        default:
            return 'Applied';
    }
}

function formatTimeAgo(dateString) {
    const date = new Date(dateString);
    const now = new Date();
    const diffInMs = now - date;
    const diffInHours = Math.floor(diffInMs / (1000 * 60 * 60));
    const diffInDays = Math.floor(diffInHours / 24);
    
    if (diffInDays > 0) {
        return `${diffInDays} day${diffInDays > 1 ? 's' : ''} ago`;
    } else if (diffInHours > 0) {
        return `${diffInHours} hour${diffInHours > 1 ? 's' : ''} ago`;
    } else {
        return 'Just now';
    }
}

function initializeSampleData() {
    // Initialize with sample internships if none exist
    const internships = JSON.parse(localStorage.getItem('internships') || '[]');
    if (internships.length === 0) {
        const sampleInternships = [
            {
                id: '1',
                title: 'Software Development Intern',
                organisation: 'Tech Corp',
                description: 'Work on exciting web development projects using modern technologies like React, Node.js, and MongoDB. You will collaborate with experienced developers and contribute to real-world applications.',
                skills: 'JavaScript, React, Node.js, MongoDB',
                category: 'Technology',
                education: "Bachelor's Degree",
                location: 'Remote',
                seats: 5,
                availableSeats: 5,
                duration: '3 months',
                stipend: '$1000/month',
                createdAt: new Date().toISOString(),
                postedBy: 'admin',
                status: 'active'
            },
            {
                id: '2',
                title: 'Marketing Intern',
                organisation: 'Marketing Solutions Inc.',
                description: 'Assist with digital marketing campaigns, social media management, and content creation. Learn from industry experts and gain hands-on experience.',
                skills: 'Social Media, Content Creation, Analytics, SEO',
                category: 'Marketing',
                education: 'Any',
                location: 'New York, NY',
                seats: 3,
                availableSeats: 3,
                duration: '4 months',
                stipend: '$800/month',
                createdAt: new Date().toISOString(),
                postedBy: 'admin',
                status: 'active'
            },
            {
                id: '3',
                title: 'Data Science Intern',
                organisation: 'Analytics Pro',
                description: 'Work with large datasets, create visualizations, and build machine learning models. Perfect for students interested in data science.',
                skills: 'Python, Pandas, Machine Learning, Statistics',
                category: 'Data Science',
                education: "Bachelor's Degree",
                location: 'San Francisco, CA',
                seats: 2,
                availableSeats: 2,
                duration: '6 months',
                stipend: '$1200/month',
                createdAt: new Date().toISOString(),
                postedBy: 'admin',
                status: 'active'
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
                description: 'Complete roadmap to become a full-stack web developer with modern technologies',
                category: 'Web Development',
                difficulty: 'Intermediate',
                duration: '6 months',
                steps: [
                    'HTML & CSS Fundamentals',
                    'JavaScript ES6+',
                    'React.js Framework',
                    'Node.js & Express',
                    'Database Design (MongoDB/SQL)',
                    'API Development',
                    'Deployment & DevOps'
                ],
                skills: ['HTML', 'CSS', 'JavaScript', 'React', 'Node.js', 'MongoDB', 'Git'],
                enrolled: 156,
                rating: 4.8,
                createdAt: new Date().toISOString()
            },
            {
                id: '2',
                title: 'Data Science Fundamentals',
                description: 'Learn the essential skills for data science including programming, statistics, and machine learning',
                category: 'Data Science',
                difficulty: 'Beginner',
                duration: '4 months',
                steps: [
                    'Python Programming',
                    'Data Analysis with Pandas',
                    'Data Visualization',
                    'Statistics & Probability',
                    'Machine Learning Basics',
                    'Real-world Projects'
                ],
                skills: ['Python', 'Pandas', 'NumPy', 'Matplotlib', 'Scikit-learn', 'Statistics'],
                enrolled: 203,
                rating: 4.7,
                createdAt: new Date().toISOString()
            },
            {
                id: '3',
                title: 'Digital Marketing Mastery',
                description: 'Comprehensive guide to digital marketing including SEO, social media, and content strategy',
                category: 'Digital Marketing',
                difficulty: 'Beginner',
                duration: '3 months',
                steps: [
                    'Marketing Fundamentals',
                    'SEO & SEM',
                    'Social Media Marketing',
                    'Content Strategy',
                    'Email Marketing',
                    'Analytics & Reporting'
                ],
                skills: ['SEO', 'Social Media', 'Google Analytics', 'Content Creation', 'Email Marketing'],
                enrolled: 89,
                rating: 4.6,
                createdAt: new Date().toISOString()
            }
        ];
        localStorage.setItem('roadmaps', JSON.stringify(sampleRoadmaps));
    }
}