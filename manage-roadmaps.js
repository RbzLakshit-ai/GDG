// Manage roadmaps functionality
document.addEventListener('DOMContentLoaded', function() {
    // Protect the page
    if (!protectPage()) return;
    
    // Load roadmaps
    loadRoadmaps();
    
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
let allRoadmaps = [];
let filteredRoadmaps = [];
let currentEditRoadmap = null;

// Load and display roadmaps
function loadRoadmaps() {
    // Get roadmaps from localStorage
    allRoadmaps = JSON.parse(localStorage.getItem('roadmaps') || '[]');
    
    // Initially show all roadmaps
    filteredRoadmaps = [...allRoadmaps];
    
    // Sort by newest first by default
    filteredRoadmaps.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    
    // Display roadmaps
    displayRoadmaps();
}

function displayRoadmaps() {
    const roadmapsList = document.getElementById('roadmaps-list');
    const filteredCount = document.getElementById('filtered-count');
    const noRoadmaps = document.getElementById('no-roadmaps');
    
    if (!roadmapsList) return;
    
    // Clear existing content
    roadmapsList.innerHTML = '';
    
    // Update filtered count
    if (filteredCount) {
        filteredCount.textContent = filteredRoadmaps.length;
    }
    
    if (filteredRoadmaps.length === 0) {
        noRoadmaps.style.display = 'block';
        return;
    }
    
    noRoadmaps.style.display = 'none';
    
    // Create roadmap cards
    filteredRoadmaps.forEach(roadmap => {
        const card = createRoadmapCard(roadmap);
        roadmapsList.appendChild(card);
    });
}

function createRoadmapCard(roadmap) {
    const template = document.getElementById('roadmap-card-template');
    if (!template) {
        console.error('Roadmap card template not found');
        return document.createElement('div');
    }
    
    const card = template.content.cloneNode(true);
    const cardElement = card.querySelector('.roadmap-manage-card');
    
    // Set data attribute
    cardElement.setAttribute('data-roadmap-id', roadmap.id);
    
    // Fill in the data
    card.querySelector('.roadmap-title').textContent = roadmap.title;
    card.querySelector('.category-badge').textContent = roadmap.category;
    
    // Difficulty badge with color coding
    const difficultyBadge = card.querySelector('.difficulty-badge');
    difficultyBadge.textContent = roadmap.difficultyLevel;
    difficultyBadge.setAttribute('data-difficulty', roadmap.difficultyLevel.toLowerCase());
    
    card.querySelector('.description').textContent = roadmap.description;
    card.querySelector('.skills').textContent = roadmap.skills;
    card.querySelector('.education').textContent = roadmap.educationRequired;
    card.querySelector('.duration').textContent = roadmap.duration;
    
    // Steps count
    const steps = roadmap.steps ? roadmap.steps.split('\n').filter(step => step.trim()).length : 0;
    card.querySelector('.steps-count').textContent = `${steps} steps`;
    
    // Posted date and by
    const postedDate = new Date(roadmap.createdAt);
    card.querySelector('.posted-date').textContent = postedDate.toLocaleDateString();
    card.querySelector('.posted-by').textContent = roadmap.createdBy || 'Admin';
    
    // Get bookmark and view counts
    const studentBookmarks = JSON.parse(localStorage.getItem('studentBookmarks') || '{}');
    let totalBookmarks = 0;
    Object.values(studentBookmarks).forEach(bookmarks => {
        if (bookmarks.includes(roadmap.id)) {
            totalBookmarks++;
        }
    });
    
    const views = roadmap.views || 0;
    
    // Set stats
    card.querySelector('.views-count').textContent = views;
    card.querySelector('.views').textContent = views;
    card.querySelector('.bookmarks').textContent = totalBookmarks;
    
    // Set up button actions
    const editBtn = card.querySelector('.secondary-btn');
    const deleteBtn = card.querySelector('.reject-btn');
    const viewDetailsBtn = card.querySelector('.view-btn');
    
    editBtn.onclick = () => editRoadmap(roadmap);
    deleteBtn.onclick = () => deleteRoadmap(roadmap);
    viewDetailsBtn.onclick = () => viewRoadmapDetails(roadmap);
    
    return cardElement;
}

// Filter and sort functionality
function filterRoadmaps() {
    const categoryFilter = document.getElementById('category-filter').value;
    const difficultyFilter = document.getElementById('difficulty-filter').value;
    const durationFilter = document.getElementById('duration-filter').value;
    const searchFilter = document.getElementById('search-filter').value.toLowerCase();
    
    filteredRoadmaps = allRoadmaps.filter(roadmap => {
        // Category filter
        if (categoryFilter && roadmap.category !== categoryFilter) {
            return false;
        }
        
        // Difficulty filter
        if (difficultyFilter && roadmap.difficultyLevel !== difficultyFilter) {
            return false;
        }
        
        // Duration filter
        if (durationFilter && roadmap.duration !== durationFilter) {
            return false;
        }
        
        // Search filter
        if (searchFilter) {
            const searchText = `${roadmap.title} ${roadmap.description} ${roadmap.skills} ${roadmap.category}`.toLowerCase();
            if (!searchText.includes(searchFilter)) {
                return false;
            }
        }
        
        return true;
    });
    
    // Apply current sort
    sortRoadmaps();
}

function sortRoadmaps() {
    const sortBy = document.getElementById('sort-by').value;
    const studentBookmarks = JSON.parse(localStorage.getItem('studentBookmarks') || '{}');
    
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
        case 'bookmarks':
            filteredRoadmaps.sort((a, b) => {
                const bookmarksA = Object.values(studentBookmarks).reduce((count, bookmarks) => 
                    count + (bookmarks.includes(a.id) ? 1 : 0), 0);
                const bookmarksB = Object.values(studentBookmarks).reduce((count, bookmarks) => 
                    count + (bookmarks.includes(b.id) ? 1 : 0), 0);
                return bookmarksB - bookmarksA;
            });
            break;
        case 'views':
            filteredRoadmaps.sort((a, b) => (b.views || 0) - (a.views || 0));
            break;
        default:
            break;
    }
    
    displayRoadmaps();
}

// Statistics functionality
function loadStatistics() {
    const totalRoadmaps = allRoadmaps.length;
    const studentBookmarks = JSON.parse(localStorage.getItem('studentBookmarks') || '{}');
    
    // Calculate total bookmarks
    let totalBookmarks = 0;
    Object.values(studentBookmarks).forEach(bookmarks => {
        totalBookmarks += bookmarks.length;
    });
    
    // Calculate total views
    const totalViews = allRoadmaps.reduce((total, roadmap) => total + (roadmap.views || 0), 0);
    
    // Find most popular roadmap
    let mostPopular = '-';
    if (allRoadmaps.length > 0) {
        const roadmapPopularity = allRoadmaps.map(roadmap => {
            const bookmarkCount = Object.values(studentBookmarks).reduce((count, bookmarks) => 
                count + (bookmarks.includes(roadmap.id) ? 1 : 0), 0);
            const views = roadmap.views || 0;
            return {
                title: roadmap.title,
                popularity: bookmarkCount * 2 + views // Bookmarks weighted more than views
            };
        });
        
        roadmapPopularity.sort((a, b) => b.popularity - a.popularity);
        if (roadmapPopularity.length > 0 && roadmapPopularity[0].popularity > 0) {
            mostPopular = roadmapPopularity[0].title.substring(0, 20) + 
                         (roadmapPopularity[0].title.length > 20 ? '...' : '');
        }
    }
    
    // Update statistics display
    document.getElementById('total-roadmaps').textContent = totalRoadmaps;
    document.getElementById('total-bookmarks').textContent = totalBookmarks;
    document.getElementById('total-views').textContent = totalViews;
    document.getElementById('most-popular').textContent = mostPopular;
}

// Edit roadmap functionality
function editRoadmap(roadmap) {
    currentEditRoadmap = roadmap;
    
    // Populate form fields
    document.getElementById('edit-title').value = roadmap.title;
    document.getElementById('edit-category').value = roadmap.category;
    document.getElementById('edit-description').value = roadmap.description;
    document.getElementById('edit-skills').value = roadmap.skills;
    document.getElementById('edit-education').value = roadmap.educationRequired;
    document.getElementById('edit-difficulty').value = roadmap.difficultyLevel;
    document.getElementById('edit-duration').value = roadmap.duration;
    document.getElementById('edit-steps').value = roadmap.steps || '';
    document.getElementById('edit-resources').value = roadmap.additionalResources || '';
    document.getElementById('edit-roadmap-id').value = roadmap.id;
    
    // Show modal
    document.getElementById('edit-modal').style.display = 'block';
}

function updateRoadmap(event) {
    event.preventDefault();
    
    if (!currentEditRoadmap) return;
    
    // Get form data
    const formData = new FormData(event.target);
    const updatedRoadmap = {
        ...currentEditRoadmap,
        title: formData.get('title'),
        category: formData.get('category'),
        description: formData.get('description'),
        skills: formData.get('skills'),
        educationRequired: formData.get('education'),
        difficultyLevel: formData.get('difficulty'),
        duration: formData.get('duration'),
        steps: formData.get('steps'),
        additionalResources: formData.get('resources'),
        updatedAt: new Date().toISOString()
    };
    
    // Update in allRoadmaps array
    const index = allRoadmaps.findIndex(r => r.id === currentEditRoadmap.id);
    if (index !== -1) {
        allRoadmaps[index] = updatedRoadmap;
        
        // Save to localStorage
        localStorage.setItem('roadmaps', JSON.stringify(allRoadmaps));
        
        // Refresh display
        filterRoadmaps();
        loadStatistics();
        
        // Close modal
        closeEditModal();
        
        alert('Roadmap updated successfully!');
    }
}

function closeEditModal() {
    document.getElementById('edit-modal').style.display = 'none';
    currentEditRoadmap = null;
}

// View roadmap details
function viewRoadmapDetails(roadmap) {
    const modal = document.getElementById('details-modal');
    const title = document.getElementById('details-title');
    const content = document.getElementById('roadmap-details-content');
    
    title.textContent = roadmap.title;
    
    // Create detailed content
    const steps = roadmap.steps ? roadmap.steps.split('\n').filter(step => step.trim()) : [];
    const resources = roadmap.additionalResources ? 
        roadmap.additionalResources.split('\n').filter(resource => resource.trim()) : [];
    
    content.innerHTML = `
        <div style="margin-bottom: 2rem;">
            <h3>Overview</h3>
            <p><strong>Category:</strong> ${roadmap.category}</p>
            <p><strong>Difficulty:</strong> ${roadmap.difficultyLevel}</p>
            <p><strong>Duration:</strong> ${roadmap.duration}</p>
            <p><strong>Education Required:</strong> ${roadmap.educationRequired}</p>
            <p><strong>Skills:</strong> ${roadmap.skills}</p>
            <p><strong>Description:</strong></p>
            <p>${roadmap.description}</p>
        </div>
        
        <div style="margin-bottom: 2rem;">
            <h3>Steps (${steps.length})</h3>
            <ol>
                ${steps.map(step => `<li style="margin-bottom: 0.5rem;">${step}</li>`).join('')}
            </ol>
        </div>
        
        ${resources.length > 0 ? `
        <div style="margin-bottom: 2rem;">
            <h3>Additional Resources</h3>
            <ul>
                ${resources.map(resource => `<li style="margin-bottom: 0.5rem;">${resource}</li>`).join('')}
            </ul>
        </div>
        ` : ''}
        
        <div>
            <h3>Statistics</h3>
            <p><strong>Views:</strong> ${roadmap.views || 0}</p>
            <p><strong>Created:</strong> ${new Date(roadmap.createdAt).toLocaleDateString()}</p>
            <p><strong>Created by:</strong> ${roadmap.createdBy || 'Admin'}</p>
        </div>
    `;
    
    modal.style.display = 'block';
}

function closeDetailsModal() {
    document.getElementById('details-modal').style.display = 'none';
}

// Delete roadmap
function deleteRoadmap(roadmap) {
    if (confirm(`Are you sure you want to delete "${roadmap.title}"? This action cannot be undone.`)) {
        // Remove from allRoadmaps array
        allRoadmaps = allRoadmaps.filter(r => r.id !== roadmap.id);
        
        // Save to localStorage
        localStorage.setItem('roadmaps', JSON.stringify(allRoadmaps));
        
        // Remove from all student bookmarks
        const studentBookmarks = JSON.parse(localStorage.getItem('studentBookmarks') || '{}');
        Object.keys(studentBookmarks).forEach(studentId => {
            studentBookmarks[studentId] = studentBookmarks[studentId].filter(id => id !== roadmap.id);
        });
        localStorage.setItem('studentBookmarks', JSON.stringify(studentBookmarks));
        
        // Refresh display
        loadRoadmaps();
        loadStatistics();
        
        alert('Roadmap deleted successfully!');
    }
}

// Export roadmaps data
function exportRoadmaps() {
    const data = {
        roadmaps: allRoadmaps,
        exportDate: new Date().toISOString(),
        totalCount: allRoadmaps.length
    };
    
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    
    const a = document.createElement('a');
    a.href = url;
    a.download = `roadmaps-export-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    
    URL.revokeObjectURL(url);
    
    alert('Roadmaps data exported successfully!');
}

// Modal close handlers
window.onclick = function(event) {
    const editModal = document.getElementById('edit-modal');
    const detailsModal = document.getElementById('details-modal');
    
    if (event.target === editModal) {
        closeEditModal();
    } else if (event.target === detailsModal) {
        closeDetailsModal();
    }
};

// Keyboard shortcuts
document.addEventListener('keydown', function(event) {
    if (event.key === 'Escape') {
        closeEditModal();
        closeDetailsModal();
    }
});