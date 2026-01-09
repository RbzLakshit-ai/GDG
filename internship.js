// Internship posting functionality
document.addEventListener('DOMContentLoaded', function() {
    // Protect the page
    if (!protectPage()) return;
    
    // Update welcome message
    updateWelcomeMessage();
});

// Include common functions from dashboard.js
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
    const currentUser = getCurrentUser();
    if (currentUser) {
        const welcomeElements = document.querySelectorAll('.welcome-msg');
        welcomeElements.forEach(element => {
            element.innerHTML = `Welcome, ${currentUser.name}!`;
        });
    }
}

// Submit internship form
function submitInternship(event) {
    event.preventDefault();
    
    const formData = new FormData(event.target);
    const currentUser = getCurrentUser();
    
    // Create internship object
    const internship = {
        id: Date.now().toString(),
        title: formData.get('title'),
        organisation: formData.get('organisation'),
        description: formData.get('description'),
        skills: formData.get('skills'),
        category: formData.get('category'),
        education: formData.get('education'),
        location: formData.get('location'),
        seats: parseInt(formData.get('seats')),
        availableSeats: parseInt(formData.get('seats')), // Initially, all seats are available
        duration: formData.get('duration') || '',
        stipend: formData.get('stipend') || '',
        applicationDeadline: formData.get('applicationDeadline') || '',
        requirements: formData.get('requirements') || '',
        postedBy: currentUser.id,
        postedByName: currentUser.name,
        createdAt: new Date().toISOString(),
        status: 'active'
    };
    
    // Validate required fields
    if (!internship.title || !internship.organisation || !internship.description || 
        !internship.skills || !internship.category || !internship.education || 
        !internship.location || !internship.seats) {
        alert('Please fill in all required fields!');
        return;
    }
    
    if (internship.seats < 1) {
        alert('Number of seats must be at least 1!');
        return;
    }
    
    // Get existing internships
    const internships = JSON.parse(localStorage.getItem('internships') || '[]');
    
    // Add new internship
    internships.push(internship);
    
    // Save to localStorage
    localStorage.setItem('internships', JSON.stringify(internships));
    
    // Show success message
    alert('Internship posted successfully!');
    
    // Reset form
    event.target.reset();
    
    // Optionally redirect back to dashboard
    const redirectChoice = confirm('Internship posted successfully! Would you like to return to the dashboard?');
    if (redirectChoice) {
        window.location.href = 'admin-dashboard.html';
    }
}

// Reset form
function resetForm() {
    const form = document.getElementById('internship-form');
    if (form) {
        const confirmReset = confirm('Are you sure you want to reset the form? All data will be lost.');
        if (confirmReset) {
            form.reset();
        }
    }
}

// Form validation helpers
document.addEventListener('DOMContentLoaded', function() {
    const form = document.getElementById('internship-form');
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
    
    // Special validation for seats
    const seatsField = document.getElementById('seats');
    if (seatsField) {
        seatsField.addEventListener('input', function() {
            const value = parseInt(this.value);
            if (value < 1) {
                showFieldError(this, 'Number of seats must be at least 1');
            } else if (value > 100) {
                showFieldError(this, 'Number of seats seems too high. Please verify.');
            } else {
                clearFieldError(this);
            }
        });
    }
    
    // Date validation for application deadline
    const deadlineField = document.getElementById('application-deadline');
    if (deadlineField) {
        deadlineField.addEventListener('change', function() {
            const selectedDate = new Date(this.value);
            const today = new Date();
            today.setHours(0, 0, 0, 0);
            
            if (selectedDate < today) {
                showFieldError(this, 'Application deadline cannot be in the past');
            } else {
                clearFieldError(this);
            }
        });
    }
});

// Validation helper functions
function validateField(field) {
    if (field.hasAttribute('required') && !field.value.trim()) {
        showFieldError(field, 'This field is required');
        return false;
    }
    
    if (field.type === 'email' && field.value && !isValidEmail(field.value)) {
        showFieldError(field, 'Please enter a valid email address');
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

function isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

// Auto-save functionality (optional)
let autoSaveTimer;

document.addEventListener('DOMContentLoaded', function() {
    const form = document.getElementById('internship-form');
    if (!form) return;
    
    const formFields = form.querySelectorAll('input, select, textarea');
    
    formFields.forEach(field => {
        field.addEventListener('input', function() {
            // Clear existing timer
            clearTimeout(autoSaveTimer);
            
            // Set new timer for auto-save
            autoSaveTimer = setTimeout(() => {
                autoSaveFormData();
            }, 2000); // Auto-save after 2 seconds of inactivity
        });
    });
    
    // Load saved data on page load
    loadAutoSavedData();
});

function autoSaveFormData() {
    const form = document.getElementById('internship-form');
    if (!form) return;
    
    const formData = new FormData(form);
    const data = {};
    
    for (let [key, value] of formData.entries()) {
        data[key] = value;
    }
    
    sessionStorage.setItem('internship_draft', JSON.stringify(data));
}

function loadAutoSavedData() {
    const savedData = sessionStorage.getItem('internship_draft');
    if (!savedData) return;
    
    try {
        const data = JSON.parse(savedData);
        const form = document.getElementById('internship-form');
        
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

// Clear auto-save data after successful submission
function clearAutoSaveData() {
    sessionStorage.removeItem('internship_draft');
}

// Update original submitInternship function to clear auto-save data
function submitInternshipWithClearance(event) {
    event.preventDefault();
    
    const formData = new FormData(event.target);
    const currentUser = getCurrentUser();
    
    // Create internship object
    const internship = {
        id: Date.now().toString(),
        title: formData.get('title'),
        organisation: formData.get('organisation'),
        description: formData.get('description'),
        skills: formData.get('skills'),
        category: formData.get('category'),
        education: formData.get('education'),
        location: formData.get('location'),
        seats: parseInt(formData.get('seats')),
        availableSeats: parseInt(formData.get('seats')), // Initially, all seats are available
        duration: formData.get('duration') || '',
        stipend: formData.get('stipend') || '',
        applicationDeadline: formData.get('applicationDeadline') || '',
        requirements: formData.get('requirements') || '',
        postedBy: currentUser.id,
        postedByName: currentUser.name,
        createdAt: new Date().toISOString(),
        status: 'active'
    };
    
    // Validate required fields
    if (!internship.title || !internship.organisation || !internship.description || 
        !internship.skills || !internship.category || !internship.education || 
        !internship.location || !internship.seats) {
        alert('Please fill in all required fields!');
        return;
    }
    
    if (internship.seats < 1) {
        alert('Number of seats must be at least 1!');
        return;
    }
    
    // Get existing internships
    const internships = JSON.parse(localStorage.getItem('internships') || '[]');
    
    // Add new internship
    internships.push(internship);
    
    // Save to localStorage
    localStorage.setItem('internships', JSON.stringify(internships));
    
    // Clear auto-save data
    clearAutoSaveData();
    
    // Show success message
    alert('Internship posted successfully!');
    
    // Reset form
    event.target.reset();
    
    // Optionally redirect back to dashboard
    const redirectChoice = confirm('Internship posted successfully! Would you like to return to the dashboard?');
    if (redirectChoice) {
        window.location.href = 'admin-dashboard.html';
    }
}
