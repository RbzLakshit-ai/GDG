// Manage internships functionality
document.addEventListener('DOMContentLoaded', function() {
    // Protect the page
    if (!protectPage()) return;
    
    // Load internships
    loadInternships();
    
    // Load statistics
    loadStatistics();
});

// Common functions
function protectPage() {
    const currentUser = getCurrentUser();
    if (!currentUser || currentUser.type !== 'admin') {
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
    window.location.href = 'admin-dashboard.html';
}

function navigateTo(url) {
    window.location.href = url;
}

// Global variables
let allInternships = [];
let filteredInternships = [];
let currentEditInternship = null;

// Load and display internships
function loadInternships() {
    // Get internships from localStorage
    allInternships = JSON.parse(localStorage.getItem('internships') || '[]');
    
    // Initially show all internships
    filteredInternships = [...allInternships];
    
    // Sort by newest first by default
    filteredInternships.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    
    // Display internships
    displayInternships();
}

function displayInternships() {
    const internshipsList = document.getElementById('internships-list');
    const filteredCount = document.getElementById('filtered-count');
    const noInternships = document.getElementById('no-internships');
    
    if (!internshipsList) return;
    
    // Clear existing content
    internshipsList.innerHTML = '';
    
    // Update filtered count
    if (filteredCount) {
        filteredCount.textContent = filteredInternships.length;
    }
    
    if (filteredInternships.length === 0) {
        noInternships.style.display = 'block';
        return;
    }
    
    noInternships.style.display = 'none';
    
    // Create internship cards
    filteredInternships.forEach(internship => {
        const card = createInternshipCard(internship);
        internshipsList.appendChild(card);
    });
}

function createInternshipCard(internship) {
    const template = document.getElementById('internship-card-template');
    if (!template) {
        console.error('Internship card template not found');
        return document.createElement('div');
    }
    
    const card = template.content.cloneNode(true);
    const cardElement = card.querySelector('.internship-manage-card');
    
    // Set data attribute
    cardElement.setAttribute('data-internship-id', internship.id);
    
    // Fill in the data
    card.querySelector('.internship-title').textContent = internship.title;
    card.querySelector('.organisation').textContent = internship.organisation;
    card.querySelector('.category-badge').textContent = internship.category;
    card.querySelector('.description').textContent = internship.description;
    card.querySelector('.skills').textContent = internship.skills;
    card.querySelector('.location').textContent = internship.location;
    card.querySelector('.education').textContent = internship.education;
    
    // Seats information
    const usedSeats = internship.seats - internship.availableSeats;
    card.querySelector('.seats-info').textContent = `${internship.availableSeats}/${internship.seats} available`;
    
    // Optional fields
    if (internship.duration) {
        card.querySelector('.duration').textContent = internship.duration;
        card.querySelector('.duration-item').style.display = 'block';
    }
    
    if (internship.stipend) {
        card.querySelector('.stipend').textContent = internship.stipend;
        card.querySelector('.stipend-item').style.display = 'block';
    }
    
    // Status badge
    const statusBadge = card.querySelector('.status-badge');
    statusBadge.textContent = internship.status || 'active';
    statusBadge.setAttribute('data-status', internship.status || 'active');
    
    // Posted date and by
    const postedDate = new Date(internship.createdAt);
    card.querySelector('.posted-date').textContent = postedDate.toLocaleDateString();
    card.querySelector('.posted-by').textContent = internship.postedByName || 'Admin';
    
    // Applications count
    const applications = JSON.parse(localStorage.getItem('applications') || '[]');
    const internshipApplications = applications.filter(app => app.internshipId === internship.id);
    
    card.querySelector('.applications-count').textContent = internshipApplications.length;
    card.querySelector('.applications').textContent = internshipApplications.length;
    
    // Set up button actions
    const editBtn = card.querySelector('.secondary-btn');
    const deleteBtn = card.querySelector('.reject-btn');
    const viewApplicationsBtn = card.querySelector('.view-btn');
    
    editBtn.onclick = () => editInternship(internship);
    deleteBtn.onclick = () => deleteInternship(internship);
    viewApplicationsBtn.onclick = () => viewApplications(internship);
    
    return cardElement;
}

// Filter and sort functionality
function filterInternships() {
    const statusFilter = document.getElementById('status-filter').value;
    const categoryFilter = document.getElementById('category-filter').value;
    const searchFilter = document.getElementById('search-filter').value.toLowerCase();
    
    filteredInternships = allInternships.filter(internship => {
        // Status filter
        if (statusFilter && (internship.status || 'active') !== statusFilter) {
            return false;
        }
        
        // Category filter
        if (categoryFilter && internship.category !== categoryFilter) {
            return false;
        }
        
        // Search filter
        if (searchFilter) {
            const searchText = `${internship.title} ${internship.organisation} ${internship.description} ${internship.skills}`.toLowerCase();
            if (!searchText.includes(searchFilter)) {
                return false;
            }
        }
        
        return true;
    });
    
    // Apply current sort
    sortInternships();
}

function sortInternships() {
    const sortBy = document.getElementById('sort-by').value;
    const applications = JSON.parse(localStorage.getItem('applications') || '[]');
    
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
        case 'applications':
            filteredInternships.sort((a, b) => {
                const aApps = applications.filter(app => app.internshipId === a.id).length;
                const bApps = applications.filter(app => app.internshipId === b.id).length;
                return bApps - aApps;
            });
            break;
        case 'seats':
            filteredInternships.sort((a, b) => b.availableSeats - a.availableSeats);
            break;
    }
    
    displayInternships();
}

// Statistics
function loadStatistics() {
    const applications = JSON.parse(localStorage.getItem('applications') || '[]');
    
    // Total internships
    const totalCount = document.getElementById('total-count');
    if (totalCount) totalCount.textContent = allInternships.length;
    
    // Active internships
    const activeInternships = allInternships.filter(i => (i.status || 'active') === 'active');
    const activeCount = document.getElementById('active-count');
    if (activeCount) activeCount.textContent = activeInternships.length;
    
    // Total applications
    const applicationsCount = document.getElementById('applications-count');
    if (applicationsCount) applicationsCount.textContent = applications.length;
    
    // Filled positions (internships with no available seats)
    const filledPositions = allInternships.filter(i => i.availableSeats === 0).length;
    const filledCount = document.getElementById('filled-positions');
    if (filledCount) filledCount.textContent = filledPositions;
}

// Edit internship functionality
function editInternship(internship) {
    currentEditInternship = internship;
    
    const modal = document.getElementById('edit-modal');
    const form = document.getElementById('edit-form');
    
    if (!modal || !form) return;
    
    // Fill form with current data
    document.getElementById('edit-title').value = internship.title;
    document.getElementById('edit-organisation').value = internship.organisation;
    document.getElementById('edit-description').value = internship.description;
    document.getElementById('edit-skills').value = internship.skills;
    document.getElementById('edit-category').value = internship.category;
    document.getElementById('edit-education').value = internship.education;
    document.getElementById('edit-location').value = internship.location;
    document.getElementById('edit-seats').value = internship.seats;
    document.getElementById('edit-duration').value = internship.duration || '';
    document.getElementById('edit-stipend').value = internship.stipend || '';
    document.getElementById('edit-status').value = internship.status || 'active';
    document.getElementById('edit-requirements').value = internship.requirements || '';
    document.getElementById('edit-internship-id').value = internship.id;
    
    modal.style.display = 'block';
}

function closeEditModal() {
    const modal = document.getElementById('edit-modal');
    if (modal) {
        modal.style.display = 'none';
    }
    currentEditInternship = null;
}

function updateInternship(event) {
    event.preventDefault();
    
    if (!currentEditInternship) return;
    
    const formData = new FormData(event.target);
    const updatedData = {
        title: formData.get('title'),
        organisation: formData.get('organisation'),
        description: formData.get('description'),
        skills: formData.get('skills'),
        category: formData.get('category'),
        education: formData.get('education'),
        location: formData.get('location'),
        seats: parseInt(formData.get('seats')),
        duration: formData.get('duration'),
        stipend: formData.get('stipend'),
        status: formData.get('status'),
        requirements: formData.get('requirements')
    };
    
    // Validate required fields
    if (!updatedData.title || !updatedData.organisation || !updatedData.description || 
        !updatedData.skills || !updatedData.category || !updatedData.education || 
        !updatedData.location || !updatedData.seats) {
        alert('Please fill in all required fields!');
        return;
    }
    
    if (updatedData.seats < 1) {
        alert('Number of seats must be at least 1!');
        return;
    }
    
    // Get current internships
    const internships = JSON.parse(localStorage.getItem('internships') || '[]');
    const internshipIndex = internships.findIndex(i => i.id === currentEditInternship.id);
    
    if (internshipIndex === -1) {
        alert('Internship not found!');
        return;
    }
    
    // Calculate available seats based on current applications
    const applications = JSON.parse(localStorage.getItem('applications') || '[]');
    const acceptedApplications = applications.filter(app => 
        app.internshipId === currentEditInternship.id && app.status === 'accepted'
    );
    
    const newAvailableSeats = Math.max(0, updatedData.seats - acceptedApplications.length);
    
    // Update internship
    const updatedInternship = {
        ...currentEditInternship,
        ...updatedData,
        availableSeats: newAvailableSeats,
        updatedAt: new Date().toISOString()
    };
    
    internships[internshipIndex] = updatedInternship;
    localStorage.setItem('internships', JSON.stringify(internships));
    
    alert('Internship updated successfully!');
    
    // Close modal and refresh
    closeEditModal();
    loadInternships();
    loadStatistics();
}

// Delete internship
function deleteInternship(internship) {
    const confirmDelete = confirm(
        `Are you sure you want to delete the internship "${internship.title}" at ${internship.organisation}?\n\n` +
        `This action cannot be undone and will also remove all related applications.`
    );
    
    if (!confirmDelete) return;
    
    // Remove internship
    const internships = JSON.parse(localStorage.getItem('internships') || '[]');
    const updatedInternships = internships.filter(i => i.id !== internship.id);
    localStorage.setItem('internships', JSON.stringify(updatedInternships));
    
    // Remove related applications
    const applications = JSON.parse(localStorage.getItem('applications') || '[]');
    const updatedApplications = applications.filter(app => app.internshipId !== internship.id);
    localStorage.setItem('applications', JSON.stringify(updatedApplications));
    
    alert('Internship deleted successfully!');
    
    // Refresh display
    loadInternships();
    loadStatistics();
}

// View applications
function viewApplications(internship) {
    // For now, navigate to applications page
    // Later this could open a modal or dedicated page filtered by internship
    sessionStorage.setItem('filterByInternship', internship.id);
    window.location.href = 'applications.html';
}

// Export functionality
function exportInternships() {
    const applications = JSON.parse(localStorage.getItem('applications') || '[]');
    
    // Create CSV data
    const csvData = filteredInternships.map(internship => {
        const internshipApplications = applications.filter(app => app.internshipId === internship.id);
        const acceptedApplications = internshipApplications.filter(app => app.status === 'accepted');
        
        return {
            'Title': internship.title,
            'Organisation': internship.organisation,
            'Category': internship.category,
            'Location': internship.location,
            'Skills': internship.skills,
            'Education': internship.education,
            'Total Seats': internship.seats,
            'Available Seats': internship.availableSeats,
            'Filled Seats': acceptedApplications.length,
            'Total Applications': internshipApplications.length,
            'Status': internship.status || 'active',
            'Duration': internship.duration || '',
            'Stipend': internship.stipend || '',
            'Posted Date': new Date(internship.createdAt).toLocaleDateString(),
            'Posted By': internship.postedByName || 'Admin'
        };
    });
    
    if (csvData.length === 0) {
        alert('No data to export!');
        return;
    }
    
    // Convert to CSV
    const csvContent = convertToCSV(csvData);
    
    // Download CSV
    downloadCSV(csvContent, `internships-export-${new Date().toISOString().split('T')[0]}.csv`);
}

function convertToCSV(data) {
    if (!data.length) return '';
    
    const headers = Object.keys(data[0]);
    const csvRows = [];
    
    // Add headers
    csvRows.push(headers.join(','));
    
    // Add data rows
    for (const row of data) {
        const values = headers.map(header => {
            const value = row[header];
            return typeof value === 'string' && value.includes(',') ? `"${value}"` : value;
        });
        csvRows.push(values.join(','));
    }
    
    return csvRows.join('\n');
}

function downloadCSV(csvContent, filename) {
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    
    if (link.download !== undefined) {
        const url = URL.createObjectURL(blob);
        link.setAttribute('href', url);
        link.setAttribute('download', filename);
        link.style.visibility = 'hidden';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    }
}

// Close modal when clicking outside
window.onclick = function(event) {
    const modal = document.getElementById('edit-modal');
    if (event.target === modal) {
        closeEditModal();
    }
}