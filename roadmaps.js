// Roadmap posting functionality for admin
document.addEventListener('DOMContentLoaded', function() {
    // Protect the page
    if (!protectPage()) return;
    
    // Update welcome message
    updateWelcomeMessage();
    
    // Initialize form validation
    initializeFormValidation();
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

function updateWelcomeMessage() {
    // No welcome message in this page, but keeping for consistency
}

// Submit roadmap form
function submitRoadmap(event) {
    event.preventDefault();
    
    const formData = new FormData(event.target);
    const currentUser = getCurrentUser();
    
    // Create roadmap object
    const roadmap = {
        id: Date.now().toString(),
        title: formData.get('title'),
        category: formData.get('category'),
        description: formData.get('description'),
        skills: formData.get('skills'),
        education: formData.get('education'),
        difficulty: formData.get('difficulty') || 'Intermediate',
        duration: formData.get('duration') || '',
        steps: formData.get('steps').split('\n').filter(step => step.trim() !== ''),
        resources: formData.get('resources') || '',
        postedBy: currentUser.id,
        postedByName: currentUser.name,
        createdAt: new Date().toISOString(),
        status: 'active',
        views: 0,
        bookmarks: 0
    };
    
    // Validate required fields
    if (!roadmap.title || !roadmap.category || !roadmap.description || 
        !roadmap.skills || !roadmap.education || roadmap.steps.length === 0) {
        alert('Please fill in all required fields!');
        return;
    }
    
    // Validate steps
    if (roadmap.steps.length < 3) {
        alert('Please provide at least 3 roadmap steps!');
        return;
    }
    
    // Get existing roadmaps
    const roadmaps = JSON.parse(localStorage.getItem('roadmaps') || '[]');
    
    // Add new roadmap
    roadmaps.push(roadmap);
    
    // Save to localStorage
    localStorage.setItem('roadmaps', JSON.stringify(roadmaps));
    
    // Show success message
    alert('Roadmap posted successfully!');
    
    // Reset form
    event.target.reset();
    
    // Optionally redirect back to dashboard
    const redirectChoice = confirm('Roadmap posted successfully! Would you like to return to the dashboard?');
    if (redirectChoice) {
        window.location.href = 'admin-dashboard.html';
    }
}

// Reset form
function resetForm() {
    const form = document.getElementById('roadmap-form');
    if (form) {
        const confirmReset = confirm('Are you sure you want to reset the form? All data will be lost.');
        if (confirmReset) {
            form.reset();
            clearFieldErrors();
        }
    }
}

// Form validation
function initializeFormValidation() {
    const form = document.getElementById('roadmap-form');
    if (!form) return;
    
    // Add real-time validation
    const requiredFields = form.querySelectorAll('input[required], select[required], textarea[required]');
    
    requiredFields.forEach(field => {
        field.addEventListener('blur', function() {
            validateField(this);
        });
        
        field.addEventListener('input', function() {
            clearFieldError(this);
        });
    });
    
    // Special validation for steps
    const stepsField = document.getElementById('steps');
    if (stepsField) {
        stepsField.addEventListener('blur', function() {
            const steps = this.value.split('\n').filter(step => step.trim() !== '');
            if (steps.length < 3) {
                showFieldError(this, 'Please provide at least 3 roadmap steps');
            } else {
                clearFieldError(this);
            }
        });
    }
    
    // Skills field validation
    const skillsField = document.getElementById('skills');
    if (skillsField) {
        skillsField.addEventListener('blur', function() {
            const skills = this.value.split(',').map(s => s.trim()).filter(s => s !== '');
            if (skills.length < 2) {
                showFieldError(this, 'Please provide at least 2 skills separated by commas');
            } else {
                clearFieldError(this);
            }
        });
    }
}

// Validation helper functions
function validateField(field) {
    if (field.hasAttribute('required') && !field.value.trim()) {
        showFieldError(field, 'This field is required');
        return false;
    }
    
    clearFieldError(field);
    return true;
}

function showFieldError(field, message) {
    clearFieldError(field);
    
    field.style.borderColor = '#dc3545';
    
    const errorElement = document.createElement('div');
    errorElement.className = 'field-error';
    errorElement.style.color = '#dc3545';
    errorElement.style.fontSize = '0.875rem';
    errorElement.style.marginTop = '0.25rem';
    errorElement.textContent = message;
    
    field.parentNode.appendChild(errorElement);
}

function clearFieldError(field) {
    field.style.borderColor = '';
    
    const existingError = field.parentNode.querySelector('.field-error');
    if (existingError) {
        existingError.remove();
    }
}

function clearFieldErrors() {
    const errorElements = document.querySelectorAll('.field-error');
    errorElements.forEach(error => error.remove());
    
    const fields = document.querySelectorAll('input, select, textarea');
    fields.forEach(field => field.style.borderColor = '');
}

// Auto-save functionality for roadmaps
let autoSaveTimer;

document.addEventListener('DOMContentLoaded', function() {
    const form = document.getElementById('roadmap-form');
    if (!form) return;
    
    const formFields = form.querySelectorAll('input, select, textarea');
    
    formFields.forEach(field => {
        field.addEventListener('input', function() {
            // Clear existing timer
            clearTimeout(autoSaveTimer);
            
            // Set new timer for auto-save
            autoSaveTimer = setTimeout(() => {
                autoSaveRoadmapData();
            }, 3000); // Auto-save after 3 seconds of inactivity
        });
    });
    
    // Load saved data on page load
    loadAutoSavedRoadmapData();
});

function autoSaveRoadmapData() {
    const form = document.getElementById('roadmap-form');
    if (!form) return;
    
    const formData = new FormData(form);
    const data = {};
    
    for (let [key, value] of formData.entries()) {
        data[key] = value;
    }
    
    sessionStorage.setItem('roadmap_draft', JSON.stringify(data));
}

function loadAutoSavedRoadmapData() {
    const savedData = sessionStorage.getItem('roadmap_draft');
    if (!savedData) return;
    
    try {
        const data = JSON.parse(savedData);
        const form = document.getElementById('roadmap-form');
        
        for (let [key, value] of Object.entries(data)) {
            const field = form.querySelector(`[name="${key}"]`);
            if (field && value) {
                field.value = value;
            }
        }
        
        // Show notification about restored data
        showAutoSaveNotification();
    } catch (error) {
        console.error('Error loading auto-saved data:', error);
    }
}

function showAutoSaveNotification() {
    const notification = document.createElement('div');
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: #28a745;
        color: white;
        padding: 1rem;
        border-radius: 8px;
        z-index: 1000;
        font-size: 0.9rem;
    `;
    notification.textContent = 'Draft restored from auto-save';
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.remove();
    }, 3000);
}

function clearAutoSaveData() {
    sessionStorage.removeItem('roadmap_draft');
}

// Clear auto-save data after successful submission
const originalSubmitRoadmap = submitRoadmap;
submitRoadmap = function(event) {
    originalSubmitRoadmap(event);
    clearAutoSaveData();
};

// Form enhancement: Add step numbering
document.addEventListener('DOMContentLoaded', function() {
    const stepsTextarea = document.getElementById('steps');
    if (!stepsTextarea) return;
    
    stepsTextarea.addEventListener('input', function() {
        updateStepPreview();
    });
    
    // Create preview area
    const previewDiv = document.createElement('div');
    previewDiv.id = 'steps-preview';
    previewDiv.style.cssText = `
        margin-top: 1rem;
        padding: 1rem;
        background: #f8f9fa;
        border-radius: 8px;
        border: 1px solid #e9ecef;
    `;
    
    const previewTitle = document.createElement('h4');
    previewTitle.textContent = 'Steps Preview:';
    previewTitle.style.marginBottom = '0.5rem';
    previewDiv.appendChild(previewTitle);
    
    const previewList = document.createElement('ol');
    previewList.id = 'preview-list';
    previewDiv.appendChild(previewList);
    
    stepsTextarea.parentNode.appendChild(previewDiv);
});

function updateStepPreview() {
    const stepsTextarea = document.getElementById('steps');
    const previewList = document.getElementById('preview-list');
    
    if (!stepsTextarea || !previewList) return;
    
    const steps = stepsTextarea.value.split('\n').filter(step => step.trim() !== '');
    
    previewList.innerHTML = '';
    steps.forEach(step => {
        const li = document.createElement('li');
        li.textContent = step.trim();
        li.style.marginBottom = '0.25rem';
        previewList.appendChild(li);
    });
    
    if (steps.length === 0) {
        previewList.innerHTML = '<li style="color: #666; font-style: italic;">No steps added yet...</li>';
    }
}