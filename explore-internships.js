// Explore internships functionality
document.addEventListener('DOMContentLoaded', function() {
    // Protect the page
    if (!protectPage()) return;
    
    // Load internships
    loadInternships();
    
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
let allInternships = [];
let filteredInternships = [];
let currentApplicationInternship = null;

// Load and display internships
function loadInternships() {
    // Get internships from localStorage
    allInternships = JSON.parse(localStorage.getItem('internships') || '[]');
    
    // Filter only active internships
    allInternships = allInternships.filter(internship => internship.status === 'active');
    
    // Initially show all internships
    filteredInternships = [...allInternships];
    
    // Display internships
    displayInternships();
}

function displayInternships() {
    const internshipsGrid = document.getElementById('internships-grid');
    const resultsCount = document.getElementById('results-count');
    const noInternships = document.getElementById('no-internships');
    
    if (!internshipsGrid) return;
    
    // Clear existing internships (but keep the no-internships div)
    const existingCards = internshipsGrid.querySelectorAll('.internship-card');
    existingCards.forEach(card => card.remove());
    
    // Update results count
    if (resultsCount) {
        resultsCount.textContent = filteredInternships.length;
    }
    
    if (filteredInternships.length === 0) {
        noInternships.style.display = 'block';
        return;
    }
    
    noInternships.style.display = 'none';
    
    // Create internship cards
    filteredInternships.forEach(internship => {
        const card = createInternshipCard(internship);
        internshipsGrid.appendChild(card);
    });
}

function createInternshipCard(internship) {
    const template = document.getElementById('internship-template');
    if (!template) {
        console.error('Internship template not found');
        return document.createElement('div');
    }
    
    const card = template.content.cloneNode(true);
    const cardElement = card.querySelector('.internship-card');
    
    // Set data attribute
    cardElement.setAttribute('data-internship-id', internship.id);
    
    // Fill in the data
    card.querySelector('.internship-title').textContent = internship.title;
    card.querySelector('.organisation').textContent = internship.organisation;
    card.querySelector('.category-badge').textContent = internship.category;
    card.querySelector('.available-seats').textContent = internship.availableSeats;
    card.querySelector('.internship-description').textContent = internship.description;
    card.querySelector('.skills-list').textContent = internship.skills;
    card.querySelector('.education-req').textContent = internship.education;
    card.querySelector('.location').textContent = internship.location;
    
    // Optional fields
    if (internship.duration) {
        card.querySelector('.duration').textContent = internship.duration;
        card.querySelector('.duration-item').style.display = 'block';
    }
    
    if (internship.stipend) {
        card.querySelector('.stipend').textContent = internship.stipend;
        card.querySelector('.stipend-item').style.display = 'block';
    }
    
    if (internship.applicationDeadline) {
        const deadline = new Date(internship.applicationDeadline);
        card.querySelector('.deadline-date').textContent = deadline.toLocaleDateString();
        card.querySelector('.deadline-item').style.display = 'block';
    }
    
    // Posted date
    const postedDate = new Date(internship.createdAt);
    card.querySelector('.date').textContent = postedDate.toLocaleDateString();
    
    // Apply button
    const applyBtn = card.querySelector('.apply-btn');
    
    // Check if user has already applied
    const currentUser = getCurrentUser();
    const applications = JSON.parse(localStorage.getItem('applications') || '[]');
    const existingApplication = applications.find(app => 
        app.studentId === currentUser.id && app.internshipId === internship.id
    );
    
    if (existingApplication) {
        applyBtn.textContent = `Applied (${existingApplication.status})`;
        applyBtn.disabled = true;
        applyBtn.style.opacity = '0.6';
    } else if (internship.availableSeats === 0) {
        applyBtn.textContent = 'No Seats Available';
        applyBtn.disabled = true;
        applyBtn.style.opacity = '0.6';
    } else {
        applyBtn.onclick = () => openApplicationModal(internship);
    }
    
    return cardElement;
}

// Filter functionality
function initializeFilters() {
    // No additional initialization needed for now
}

function applyFilters() {
    const skillsFilter = document.getElementById('skills-filter').value.toLowerCase();
    const categoryFilter = document.getElementById('category-filter').value;
    const educationFilter = document.getElementById('education-filter').value;
    const locationFilter = document.getElementById('location-filter').value.toLowerCase();
    
    filteredInternships = allInternships.filter(internship => {
        // Skills filter
        if (skillsFilter && !internship.skills.toLowerCase().includes(skillsFilter)) {
            return false;
        }
        
        // Category filter
        if (categoryFilter && internship.category !== categoryFilter) {
            return false;
        }
        
        // Education filter
        if (educationFilter && internship.education !== educationFilter) {
            return false;
        }
        
        // Location filter
        if (locationFilter && !internship.location.toLowerCase().includes(locationFilter)) {
            return false;
        }
        
        return true;
    });
    
    // Sort filtered results
    sortInternships();
}

function resetFilters() {
    document.getElementById('skills-filter').value = '';
    document.getElementById('category-filter').value = '';
    document.getElementById('education-filter').value = '';
    document.getElementById('location-filter').value = '';
    document.getElementById('sort-by').value = 'newest';
    
    filteredInternships = [...allInternships];
    sortInternships();
}

function sortInternships() {
    const sortBy = document.getElementById('sort-by').value;
    
    switch (sortBy) {
        case 'newest':
            filteredInternships.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
            break;
        case 'oldest':
            filteredInternships.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
            break;
        case 'title':
            filteredInternships.sort((a, b) => a.title.localeCompare(b.title));
            break;
        case 'organisation':
            filteredInternships.sort((a, b) => a.organisation.localeCompare(b.organisation));
            break;
    }
    
    displayInternships();
}

// Application modal functionality
function openApplicationModal(internship) {
    currentApplicationInternship = internship;
    
    const modal = document.getElementById('application-modal');
    const modalTitle = document.getElementById('modal-internship-title');
    const modalOrganisation = document.getElementById('modal-organisation');
    
    if (!modal || !modalTitle || !modalOrganisation) return;
    
    modalTitle.textContent = internship.title;
    modalOrganisation.textContent = `at ${internship.organisation}`;
    
    modal.style.display = 'block';
    
    // Clear form
    const form = document.getElementById('application-form');
    if (form) form.reset();
}

function closeApplicationModal() {
    const modal = document.getElementById('application-modal');
    if (modal) {
        modal.style.display = 'none';
    }
    currentApplicationInternship = null;
}

function submitApplication(event) {
    event.preventDefault();
    
    if (!currentApplicationInternship) {
        alert('No internship selected for application');
        return;
    }
    
    const formData = new FormData(document.getElementById('application-form'));
    const currentUser = getCurrentUser();
    
    const application = {
        id: Date.now().toString(),
        studentId: currentUser.id,
        studentName: currentUser.name,
        studentEmail: currentUser.email,
        internshipId: currentApplicationInternship.id,
        internshipTitle: currentApplicationInternship.title,
        organisation: currentApplicationInternship.organisation,
        coverLetter: formData.get('coverLetter'),
        relevantExperience: formData.get('relevantExperience') || '',
        availability: formData.get('availability'),
        appliedAt: new Date().toISOString(),
        status: 'pending'
    };
    
    // Validate required fields
    if (!application.coverLetter || !application.availability) {
        alert('Please fill in all required fields');
        return;
    }
    
    // Get existing applications
    const applications = JSON.parse(localStorage.getItem('applications') || '[]');
    
    // Check if already applied
    const existingApplication = applications.find(app => 
        app.studentId === currentUser.id && app.internshipId === currentApplicationInternship.id
    );
    
    if (existingApplication) {
        alert('You have already applied for this internship!');
        closeApplicationModal();
        return;
    }
    
    // Add new application
    applications.push(application);
    localStorage.setItem('applications', JSON.stringify(applications));
    
    // Update internship available seats
    const internships = JSON.parse(localStorage.getItem('internships') || '[]');
    const internshipIndex = internships.findIndex(i => i.id === currentApplicationInternship.id);
    
    if (internshipIndex !== -1) {
        // Note: We don't reduce available seats until application is accepted
        // internships[internshipIndex].availableSeats = Math.max(0, internships[internshipIndex].availableSeats - 1);
        localStorage.setItem('internships', JSON.stringify(internships));
    }
    
    // Show success message
    alert('Application submitted successfully! You can track its status in your dashboard.');
    
    // Close modal
    closeApplicationModal();
    
    // Refresh internships display
    loadInternships();
}

// Close modal when clicking outside of it
window.onclick = function(event) {
    const modal = document.getElementById('application-modal');
    if (event.target === modal) {
        closeApplicationModal();
    }
}