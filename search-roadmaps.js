// Search roadmaps functionality for students
document.addEventListener('DOMContentLoaded', function() {
    // Protect the page
    if (!protectPage()) return;
    
    // Load roadmaps
    loadRoadmaps();
    
    // Initialize filters
    initializeFilters();
});

// Common functions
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

function goBack() {
    window.location.href = 'student-dashboard.html';
}

// Global variables
let allRoadmaps = [];
let filteredRoadmaps = [];
let currentRoadmap = null;

// Load and display roadmaps
function loadRoadmaps() {
    // Get roadmaps from localStorage
    allRoadmaps = JSON.parse(localStorage.getItem('roadmaps') || '[]');
    
    // Filter only active roadmaps
    allRoadmaps = allRoadmaps.filter(roadmap => roadmap.status === 'active');
    
    // Initially show all roadmaps
    filteredRoadmaps = [...allRoadmaps];
    
    // Display roadmaps
    displayRoadmaps();
}

function displayRoadmaps() {
    const roadmapsGrid = document.getElementById('roadmaps-grid');
    const resultsCount = document.getElementById('results-count');
    const noRoadmaps = document.getElementById('no-roadmaps');
    
    if (!roadmapsGrid) return;
    
    // Clear existing roadmaps (but keep the no-roadmaps div)
    const existingCards = roadmapsGrid.querySelectorAll('.roadmap-card');
    existingCards.forEach(card => card.remove());
    
    // Update results count
    if (resultsCount) {
        resultsCount.textContent = filteredRoadmaps.length;
    }
    
    if (filteredRoadmaps.length === 0) {
        noRoadmaps.style.display = 'block';
        return;
    }
    
    noRoadmaps.style.display = 'none';
    
    // Create roadmap cards
    filteredRoadmaps.forEach(roadmap => {
        const card = createRoadmapCard(roadmap);
        roadmapsGrid.appendChild(card);
    });
}

function createRoadmapCard(roadmap) {
    const template = document.getElementById('roadmap-template');
    if (!template) {
        console.error('Roadmap template not found');
        return document.createElement('div');
    }
    
    const card = template.content.cloneNode(true);
    const cardElement = card.querySelector('.roadmap-card');
    
    // Set data attribute
    cardElement.setAttribute('data-roadmap-id', roadmap.id);
    
    // Fill in the data
    card.querySelector('.roadmap-title').textContent = roadmap.title;
    card.querySelector('.category-badge').textContent = roadmap.category;
    card.querySelector('.difficulty-badge').textContent = roadmap.difficulty;
    card.querySelector('.roadmap-description').textContent = roadmap.description;
    
    // Duration and steps
    card.querySelector('.duration').textContent = roadmap.duration || 'Self-paced';
    card.querySelector('.steps-count').textContent = roadmap.steps.length;
    card.querySelector('.enrolled-count').textContent = Math.floor(Math.random() * 500 + 50); // Mock enrollment count
    
    // Skills preview
    const skillsPreview = card.querySelector('.skills-tags-preview');
    const skillsArray = roadmap.skills.split(',').map(s => s.trim()).slice(0, 3); // Show first 3 skills
    skillsArray.forEach(skill => {
        const tag = document.createElement('span');
        tag.className = 'skill-tag';
        tag.textContent = skill;
        skillsPreview.appendChild(tag);
    });
    
    if (skillsArray.length < roadmap.skills.split(',').length) {
        const moreTag = document.createElement('span');
        moreTag.className = 'skill-tag more';
        moreTag.textContent = `+${roadmap.skills.split(',').length - skillsArray.length} more`;
        skillsPreview.appendChild(moreTag);
    }
    
    // Created date
    const createdDate = new Date(roadmap.createdAt);
    card.querySelector('.date').textContent = createdDate.toLocaleDateString();
    
    // Set up button actions
    const viewBtn = card.querySelector('.view-btn');
    const bookmarkBtn = card.querySelector('.bookmark-btn-small');
    
    viewBtn.onclick = () => viewRoadmapDetails(roadmap);
    bookmarkBtn.onclick = (e) => {
        e.stopPropagation();
        toggleBookmark(roadmap, bookmarkBtn);
    };
    
    // Check if roadmap is bookmarked
    const currentUser = getCurrentUser();
    const students = JSON.parse(localStorage.getItem('students') || '[]');
    const student = students.find(s => s.id === currentUser.id);
    
    if (student && student.bookmarkedRoadmaps && student.bookmarkedRoadmaps.includes(roadmap.id)) {
        bookmarkBtn.textContent = '♥';
        bookmarkBtn.classList.add('bookmarked');
        bookmarkBtn.title = 'Remove bookmark';
    }
    
    return cardElement;
}

// Filter and sort functionality
function initializeFilters() {
    // No additional initialization needed for now
}

function applyFilters() {
    const categoryFilter = document.getElementById('category-filter').value;
    const skillsFilter = document.getElementById('skills-filter').value.toLowerCase();
    const educationFilter = document.getElementById('education-filter').value;
    const difficultyFilter = document.getElementById('difficulty-filter').value;
    const durationFilter = document.getElementById('duration-filter').value;
    
    filteredRoadmaps = allRoadmaps.filter(roadmap => {
        // Category filter
        if (categoryFilter && roadmap.category !== categoryFilter) {
            return false;
        }
        
        // Skills filter
        if (skillsFilter && !roadmap.skills.toLowerCase().includes(skillsFilter)) {
            return false;
        }
        
        // Education filter
        if (educationFilter && roadmap.education !== educationFilter) {
            return false;
        }
        
        // Difficulty filter
        if (difficultyFilter && roadmap.difficulty !== difficultyFilter) {
            return false;
        }
        
        // Duration filter (simplified matching)
        if (durationFilter && roadmap.duration) {
            const duration = roadmap.duration.toLowerCase();
            switch (durationFilter) {
                case '1-3 months':
                    if (!duration.includes('1') && !duration.includes('2') && !duration.includes('3')) {
                        return false;
                    }
                    break;
                case '3-6 months':
                    if (!duration.includes('3') && !duration.includes('4') && !duration.includes('5') && !duration.includes('6')) {
                        return false;
                    }
                    break;
                case '6-12 months':
                    if (!duration.includes('6') && !duration.includes('9') && !duration.includes('12')) {
                        return false;
                    }
                    break;
                case '12+ months':
                    if (!duration.includes('12') && !duration.includes('year')) {
                        return false;
                    }
                    break;
            }
        }
        
        return true;
    });
    
    // Sort filtered results
    sortRoadmaps();
}

function resetFilters() {
    document.getElementById('category-filter').value = '';
    document.getElementById('skills-filter').value = '';
    document.getElementById('education-filter').value = '';
    document.getElementById('difficulty-filter').value = '';
    document.getElementById('duration-filter').value = '';
    document.getElementById('sort-by').value = 'newest';
    
    filteredRoadmaps = [...allRoadmaps];
    sortRoadmaps();
}

function sortRoadmaps() {
    const sortBy = document.getElementById('sort-by').value;
    
    switch (sortBy) {
        case 'newest':
            filteredRoadmaps.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
            break;
        case 'oldest':
            filteredRoadmaps.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
            break;
        case 'title':
            filteredRoadmaps.sort((a, b) => a.title.localeCompare(b.title));
            break;
        case 'popular':
            // Sort by bookmarks count (mock data)
            filteredRoadmaps.sort((a, b) => (b.bookmarks || 0) - (a.bookmarks || 0));
            break;
    }
    
    displayRoadmaps();
}

// Modal functionality
function viewRoadmapDetails(roadmap) {
    currentRoadmap = roadmap;
    
    const modal = document.getElementById('roadmap-modal');
    const modalTitle = document.getElementById('modal-roadmap-title');
    const modalCategory = document.getElementById('modal-course-category');
    const modalDifficulty = document.getElementById('modal-difficulty');
    const modalDuration = document.getElementById('modal-duration');
    const modalDescription = document.getElementById('modal-description');
    const modalSteps = document.getElementById('modal-learning-steps');
    const modalSkills = document.getElementById('modal-skills');
    const modalResources = document.getElementById('modal-resources');
    
    if (!modal) return;
    
    // Update modal content
    modalTitle.textContent = roadmap.title;
    modalCategory.textContent = roadmap.category;
    modalDifficulty.textContent = roadmap.difficulty;
    modalDuration.textContent = roadmap.duration || 'Self-paced';
    modalDescription.textContent = roadmap.description;
    
    // Update steps
    modalSteps.innerHTML = '';
    roadmap.steps.forEach((step, index) => {
        const stepElement = document.createElement('div');
        stepElement.className = 'learning-step';
        stepElement.innerHTML = `
            <div class="step-number">${index + 1}</div>
            <div class="step-content">${step}</div>
        `;
        modalSteps.appendChild(stepElement);
    });
    
    // Update skills
    modalSkills.innerHTML = '';
    const skillsArray = roadmap.skills.split(',').map(s => s.trim());
    skillsArray.forEach(skill => {
        const skillTag = document.createElement('span');
        skillTag.className = 'skill-tag';
        skillTag.textContent = skill;
        modalSkills.appendChild(skillTag);
    });
    
    // Update resources
    modalResources.innerHTML = '';
    if (roadmap.resources && roadmap.resources.trim()) {
        const resourcesText = roadmap.resources.split('\n').filter(r => r.trim());
        if (resourcesText.length > 0) {
            resourcesText.forEach(resource => {
                const resourceItem = document.createElement('div');
                resourceItem.className = 'resource-item';
                resourceItem.textContent = resource.trim();
                modalResources.appendChild(resourceItem);
            });
        } else {
            modalResources.innerHTML = '<p class="no-resources">No additional resources provided.</p>';
        }
    } else {
        modalResources.innerHTML = '<p class="no-resources">No additional resources provided.</p>';
    }
    
    // Increment view count (not stored, just for demo)
    roadmap.views = (roadmap.views || 0) + 1;
    
    modal.style.display = 'block';
}

function closeRoadmapModal() {
    const modal = document.getElementById('roadmap-modal');
    if (modal) {
        modal.style.display = 'none';
    }
    currentRoadmap = null;
}

// Bookmark functionality
function toggleBookmark(roadmap, buttonElement) {
    const currentUser = getCurrentUser();
    const students = JSON.parse(localStorage.getItem('students') || '[]');
    const studentIndex = students.findIndex(s => s.id === currentUser.id);
    
    if (studentIndex === -1) return;
    
    const student = students[studentIndex];
    if (!student.bookmarkedRoadmaps) {
        student.bookmarkedRoadmaps = [];
    }
    
    const isBookmarked = student.bookmarkedRoadmaps.includes(roadmap.id);
    
    if (isBookmarked) {
        // Remove bookmark
        student.bookmarkedRoadmaps = student.bookmarkedRoadmaps.filter(id => id !== roadmap.id);
        buttonElement.textContent = '♡';
        buttonElement.classList.remove('bookmarked');
        buttonElement.title = 'Bookmark';
        
        // Update roadmap bookmarks count
        roadmap.bookmarks = Math.max(0, (roadmap.bookmarks || 0) - 1);
    } else {
        // Add bookmark
        student.bookmarkedRoadmaps.push(roadmap.id);
        buttonElement.textContent = '♥';
        buttonElement.classList.add('bookmarked');
        buttonElement.title = 'Remove bookmark';
        
        // Update roadmap bookmarks count
        roadmap.bookmarks = (roadmap.bookmarks || 0) + 1;
    }
    
    // Save updated student data
    students[studentIndex] = student;
    localStorage.setItem('students', JSON.stringify(students));
    
    // Update roadmap data
    const roadmaps = JSON.parse(localStorage.getItem('roadmaps') || '[]');
    const roadmapIndex = roadmaps.findIndex(r => r.id === roadmap.id);
    if (roadmapIndex !== -1) {
        roadmaps[roadmapIndex] = roadmap;
        localStorage.setItem('roadmaps', JSON.stringify(roadmaps));
    }
}

function bookmarkRoadmap() {
    if (!currentRoadmap) return;
    
    const currentUser = getCurrentUser();
    const students = JSON.parse(localStorage.getItem('students') || '[]');
    const studentIndex = students.findIndex(s => s.id === currentUser.id);
    
    if (studentIndex === -1) return;
    
    const student = students[studentIndex];
    if (!student.bookmarkedRoadmaps) {
        student.bookmarkedRoadmaps = [];
    }
    
    const isBookmarked = student.bookmarkedRoadmaps.includes(currentRoadmap.id);
    
    if (isBookmarked) {
        alert('This roadmap is already in your bookmarks!');
    } else {
        student.bookmarkedRoadmaps.push(currentRoadmap.id);
        students[studentIndex] = student;
        localStorage.setItem('students', JSON.stringify(students));
        
        // Update roadmap bookmarks count
        currentRoadmap.bookmarks = (currentRoadmap.bookmarks || 0) + 1;
        const roadmaps = JSON.parse(localStorage.getItem('roadmaps') || '[]');
        const roadmapIndex = roadmaps.findIndex(r => r.id === currentRoadmap.id);
        if (roadmapIndex !== -1) {
            roadmaps[roadmapIndex] = currentRoadmap;
            localStorage.setItem('roadmaps', JSON.stringify(roadmaps));
        }
        
        alert('Roadmap bookmarked successfully!');
        
        // Update the display to show bookmarked state
        loadRoadmaps();
    }
}

function startRoadmap() {
    if (!currentRoadmap) return;
    
    alert(`Starting roadmap: "${currentRoadmap.title}"!\n\nThis would typically redirect to a learning platform or progress tracking system.`);
    closeRoadmapModal();
}

// Close modal when clicking outside of it
window.onclick = function(event) {
    const modal = document.getElementById('roadmap-modal');
    if (event.target === modal) {
        closeRoadmapModal();
    }
}

// Initialize sample roadmaps if none exist
document.addEventListener('DOMContentLoaded', function() {
    const roadmaps = JSON.parse(localStorage.getItem('roadmaps') || '[]');
    if (roadmaps.length === 0) {
        const sampleRoadmaps = [
            {
                id: '1',
                title: 'Full Stack Web Development',
                category: 'Technology',
                description: 'Complete roadmap to become a full-stack web developer with modern technologies',
                skills: 'HTML, CSS, JavaScript, React, Node.js, MongoDB',
                education: 'Any',
                difficulty: 'Intermediate',
                duration: '6 months',
                steps: [
                    'Learn HTML & CSS fundamentals',
                    'Master JavaScript ES6+',
                    'Build projects with React',
                    'Learn Node.js and Express',
                    'Database design with MongoDB',
                    'Deploy applications to cloud'
                ],
                resources: 'MDN Web Docs\nReact Documentation\nNode.js Official Guide\nMongoDB University',
                postedBy: 'admin',
                postedByName: 'Admin',
                createdAt: new Date().toISOString(),
                status: 'active',
                views: 0,
                bookmarks: 0
            },
            {
                id: '2',
                title: 'Data Science Career Path',
                category: 'Data Science',
                description: 'Comprehensive roadmap for aspiring data scientists',
                skills: 'Python, Statistics, Machine Learning, SQL, Data Visualization',
                education: "Bachelor's Degree",
                difficulty: 'Advanced',
                duration: '12 months',
                steps: [
                    'Python programming fundamentals',
                    'Statistics and probability',
                    'Data manipulation with Pandas',
                    'Machine Learning algorithms',
                    'Data visualization with Matplotlib/Seaborn',
                    'Real-world project portfolio'
                ],
                resources: 'Python.org\nKaggle Learn\nScikit-learn Documentation\nTowards Data Science',
                postedBy: 'admin',
                postedByName: 'Admin',
                createdAt: new Date().toISOString(),
                status: 'active',
                views: 0,
                bookmarks: 0
            }
        ];
        localStorage.setItem('roadmaps', JSON.stringify(sampleRoadmaps));
    }
});