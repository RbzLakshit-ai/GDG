// Professional Portfolio Designer
// Comprehensive form handling, portfolio generation, and download functionality

// Global state management
const portfolioState = {
    currentStep: 1,
    totalSteps: 10,
    formData: {
        fullName: '',
        personalBio: '',
        education: [],
        experience: [],
        skills: [],
        services: [],
        projects: [],
        contact: {},
        theme: 'modern-blue',
        style: 'minimal',
        photo: null
    }
};

// Initialize the application
document.addEventListener('DOMContentLoaded', function() {
    initializePortfolioDesigner();
});

function initializePortfolioDesigner() {
    setupEventListeners();
    setupPhotoUpload();
    setupSkillsInput();
    setupThemeSelection();
    updateProgress();
    
    // Show first step
    showStep(1);
}

// Event listeners setup
function setupEventListeners() {
    // Navigation buttons
    const nextBtn = document.getElementById('nextBtn');
    const prevBtn = document.getElementById('prevBtn');
    const generateBtn = document.getElementById('generateBtn');
    
    if (nextBtn) nextBtn.addEventListener('click', nextStep);
    if (prevBtn) prevBtn.addEventListener('click', previousStep);
    if (generateBtn) generateBtn.addEventListener('click', generatePortfolio);
    
    // Form input listeners
    setupFormInputListeners();
}

function setupFormInputListeners() {
    // Basic inputs
    const fullNameInput = document.getElementById('fullName');
    const personalBioInput = document.getElementById('personalBio');
    const contactInputs = ['email', 'phone', 'linkedin', 'github', 'website', 'location'];
    
    if (fullNameInput) {
        fullNameInput.addEventListener('input', (e) => {
            portfolioState.formData.fullName = e.target.value;
        });
    }
    
    if (personalBioInput) {
        personalBioInput.addEventListener('input', (e) => {
            portfolioState.formData.personalBio = e.target.value;
        });
    }
    
    // Contact information
    contactInputs.forEach(field => {
        const input = document.getElementById(field);
        if (input) {
            input.addEventListener('input', (e) => {
                portfolioState.formData.contact[field] = e.target.value;
            });
        }
    });
    
    // Theme selection
    const styleRadios = document.querySelectorAll('input[name="portfolioStyle"]');
    styleRadios.forEach(radio => {
        radio.addEventListener('change', (e) => {
            if (e.target.checked) {
                portfolioState.formData.style = e.target.value;
            }
        });
    });
}

// Step navigation functions
function nextStep() {
    if (validateCurrentStep()) {
        if (portfolioState.currentStep < portfolioState.totalSteps) {
            portfolioState.currentStep++;
            showStep(portfolioState.currentStep);
            updateProgress();
            updateNavigation();
        }
    }
}

function previousStep() {
    if (portfolioState.currentStep > 1) {
        portfolioState.currentStep--;
        showStep(portfolioState.currentStep);
        updateProgress();
        updateNavigation();
    }
}

function showStep(stepNumber) {
    // Hide all steps
    const steps = document.querySelectorAll('.question-step');
    steps.forEach(step => step.classList.remove('active'));
    
    // Show current step
    const currentStep = document.getElementById(`step${stepNumber}`);
    if (currentStep) {
        currentStep.classList.add('active');
    }
}

function updateProgress() {
    const progressBar = document.getElementById('progressBar');
    const progressText = document.getElementById('progressText');
    
    if (progressBar) {
        const percentage = (portfolioState.currentStep / portfolioState.totalSteps) * 100;
        progressBar.style.width = `${percentage}%`;
    }
    
    if (progressText) {
        progressText.textContent = `Step ${portfolioState.currentStep} of ${portfolioState.totalSteps}`;
    }
}

function updateNavigation() {
    const prevBtn = document.getElementById('prevBtn');
    const nextBtn = document.getElementById('nextBtn');
    const generateBtn = document.getElementById('generateBtn');
    
    if (prevBtn) {
        prevBtn.style.display = portfolioState.currentStep === 1 ? 'none' : 'flex';
    }
    
    if (portfolioState.currentStep === portfolioState.totalSteps) {
        if (nextBtn) nextBtn.style.display = 'none';
        if (generateBtn) generateBtn.style.display = 'flex';
    } else {
        if (nextBtn) nextBtn.style.display = 'flex';
        if (generateBtn) generateBtn.style.display = 'none';
    }
}

// Validation functions
function validateCurrentStep() {
    switch (portfolioState.currentStep) {
        case 1:
            return validateFullName();
        case 2:
            return validatePersonalBio();
        case 8:
            return validateContactInfo();
        default:
            return true; // Other steps are optional
    }
}

function validateFullName() {
    const fullName = document.getElementById('fullName').value.trim();
    if (!fullName) {
        showValidationError('Please enter your full name.');
        return false;
    }
    return true;
}

function validatePersonalBio() {
    const bio = document.getElementById('personalBio').value.trim();
    if (!bio) {
        showValidationError('Please provide a brief personal bio.');
        return false;
    }
    return true;
}

function validateContactInfo() {
    const email = document.getElementById('email').value.trim();
    if (!email) {
        showValidationError('Please provide at least an email address.');
        return false;
    }
    return true;
}

function showValidationError(message) {
    alert(message); // Simple validation for now
}

// Dynamic form handling
function addEducation() {
    const container = document.getElementById('educationContainer');
    const educationItem = document.createElement('div');
    educationItem.className = 'education-item';
    educationItem.innerHTML = `
        <div class="input-row">
            <input type="text" placeholder="Degree (e.g., Bachelor of Science)" class="degree">
            <input type="text" placeholder="Institution" class="institution">
        </div>
        <div class="input-row">
            <input type="text" placeholder="Field of Study" class="field">
            <input type="number" placeholder="Year" class="year" min="1950" max="2030">
        </div>
        <button type="button" class="remove-btn" onclick="removeEducation(this)" style="background: #e74c3c; color: white; border: none; padding: 5px 10px; border-radius: 4px; margin-top: 10px; cursor: pointer;">
            <i class="fas fa-trash"></i> Remove
        </button>
    `;
    container.appendChild(educationItem);
}

function removeEducation(button) {
    button.closest('.education-item').remove();
}

function addExperience() {
    const container = document.getElementById('experienceContainer');
    const experienceItem = document.createElement('div');
    experienceItem.className = 'experience-item';
    experienceItem.innerHTML = `
        <div class="input-row">
            <input type="text" placeholder="Job Title" class="jobTitle">
            <input type="text" placeholder="Company" class="company">
        </div>
        <div class="input-row">
            <input type="text" placeholder="Start Date (e.g., Jan 2020)" class="startDate">
            <input type="text" placeholder="End Date (or 'Present')" class="endDate">
        </div>
        <textarea placeholder="Brief description of your role and achievements..." class="jobDescription" rows="3"></textarea>
        <button type="button" class="remove-btn" onclick="removeExperience(this)" style="background: #e74c3c; color: white; border: none; padding: 5px 10px; border-radius: 4px; margin-top: 10px; cursor: pointer;">
            <i class="fas fa-trash"></i> Remove
        </button>
    `;
    container.appendChild(experienceItem);
}

function removeExperience(button) {
    button.closest('.experience-item').remove();
}

function addService() {
    const container = document.getElementById('servicesContainer');
    const serviceItem = document.createElement('div');
    serviceItem.className = 'service-item';
    serviceItem.innerHTML = `
        <div class="input-row">
            <input type="text" placeholder="Service Name" class="serviceName">
            <input type="text" placeholder="Price Range (optional)" class="servicePrice">
        </div>
        <textarea placeholder="Service description..." class="serviceDescription" rows="2"></textarea>
        <button type="button" class="remove-btn" onclick="removeService(this)" style="background: #e74c3c; color: white; border: none; padding: 5px 10px; border-radius: 4px; margin-top: 10px; cursor: pointer;">
            <i class="fas fa-trash"></i> Remove
        </button>
    `;
    container.appendChild(serviceItem);
}

function removeService(button) {
    button.closest('.service-item').remove();
}

function addProject() {
    const container = document.getElementById('projectsContainer');
    const projectItem = document.createElement('div');
    projectItem.className = 'project-item';
    projectItem.innerHTML = `
        <div class="input-row">
            <input type="text" placeholder="Project Name" class="projectName">
            <input type="url" placeholder="Project URL (optional)" class="projectUrl">
        </div>
        <textarea placeholder="Project description and technologies used..." class="projectDescription" rows="3"></textarea>
        <button type="button" class="remove-btn" onclick="removeProject(this)" style="background: #e74c3c; color: white; border: none; padding: 5px 10px; border-radius: 4px; margin-top: 10px; cursor: pointer;">
            <i class="fas fa-trash"></i> Remove
        </button>
    `;
    container.appendChild(projectItem);
}

function removeProject(button) {
    button.closest('.project-item').remove();
}

// Skills handling
function setupSkillsInput() {
    const skillsInput = document.getElementById('skillsInput');
    if (skillsInput) {
        skillsInput.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                e.preventDefault();
                addSkill();
            }
        });
    }
}

function addSkill() {
    const skillsInput = document.getElementById('skillsInput');
    const skillsTags = document.getElementById('skillsTags');
    const skill = skillsInput.value.trim();
    
    if (skill && !portfolioState.formData.skills.includes(skill)) {
        portfolioState.formData.skills.push(skill);
        
        const skillTag = document.createElement('div');
        skillTag.className = 'skill-tag';
        skillTag.innerHTML = `
            ${skill}
            <span class="remove" onclick="removeSkill('${skill}', this)">&times;</span>
        `;
        
        skillsTags.appendChild(skillTag);
        skillsInput.value = '';
    }
}

function removeSkill(skill, element) {
    const index = portfolioState.formData.skills.indexOf(skill);
    if (index > -1) {
        portfolioState.formData.skills.splice(index, 1);
    }
    element.closest('.skill-tag').remove();
}

// Theme selection
function setupThemeSelection() {
    const colorThemes = document.querySelectorAll('.color-theme');
    colorThemes.forEach(theme => {
        theme.addEventListener('click', function() {
            colorThemes.forEach(t => t.classList.remove('selected'));
            this.classList.add('selected');
            portfolioState.formData.theme = this.getAttribute('data-theme');
        });
    });
    
    // Set default theme
    const defaultTheme = document.querySelector('.color-theme[data-theme="modern-blue"]');
    if (defaultTheme) {
        defaultTheme.classList.add('selected');
    }
}

// Photo upload handling
function setupPhotoUpload() {
    const photoUpload = document.getElementById('photoUpload');
    const photoInput = document.getElementById('photoInput');
    const photoPreview = document.getElementById('photoPreview');
    const uploadPlaceholder = document.getElementById('uploadPlaceholder');
    
    if (photoUpload) {
        photoUpload.addEventListener('click', () => photoInput.click());
    }
    
    if (photoInput) {
        photoInput.addEventListener('change', function(e) {
            const file = e.target.files[0];
            if (file) {
                const reader = new FileReader();
                reader.onload = function(e) {
                    photoPreview.src = e.target.result;
                    photoPreview.style.display = 'block';
                    uploadPlaceholder.style.display = 'none';
                    portfolioState.formData.photo = e.target.result;
                };
                reader.readAsDataURL(file);
            }
        });
    }
    
    // Drag and drop functionality
    if (photoUpload) {
        photoUpload.addEventListener('dragover', function(e) {
            e.preventDefault();
            this.style.borderColor = '#667eea';
        });
        
        photoUpload.addEventListener('dragleave', function(e) {
            e.preventDefault();
            this.style.borderColor = '#ccc';
        });
        
        photoUpload.addEventListener('drop', function(e) {
            e.preventDefault();
            this.style.borderColor = '#ccc';
            const file = e.dataTransfer.files[0];
            if (file && file.type.startsWith('image/')) {
                photoInput.files = e.dataTransfer.files;
                photoInput.dispatchEvent(new Event('change'));
            }
        });
    }
}

// Portfolio generation
function generatePortfolio() {
    collectAllFormData();
    const portfolioHTML = createPortfolioHTML();
    showPortfolioModal(portfolioHTML);
}

function collectAllFormData() {
    // Collect education data
    const educationItems = document.querySelectorAll('.education-item');
    portfolioState.formData.education = [];
    educationItems.forEach(item => {
        const degree = item.querySelector('.degree')?.value.trim();
        const institution = item.querySelector('.institution')?.value.trim();
        const field = item.querySelector('.field')?.value.trim();
        const year = item.querySelector('.year')?.value;
        
        if (degree || institution) {
            portfolioState.formData.education.push({ degree, institution, field, year });
        }
    });
    
    // Collect experience data
    const experienceItems = document.querySelectorAll('.experience-item');
    portfolioState.formData.experience = [];
    experienceItems.forEach(item => {
        const jobTitle = item.querySelector('.jobTitle')?.value.trim();
        const company = item.querySelector('.company')?.value.trim();
        const startDate = item.querySelector('.startDate')?.value.trim();
        const endDate = item.querySelector('.endDate')?.value.trim();
        const description = item.querySelector('.jobDescription')?.value.trim();
        
        if (jobTitle || company) {
            portfolioState.formData.experience.push({ jobTitle, company, startDate, endDate, description });
        }
    });
    
    // Collect services data
    const serviceItems = document.querySelectorAll('.service-item');
    portfolioState.formData.services = [];
    serviceItems.forEach(item => {
        const name = item.querySelector('.serviceName')?.value.trim();
        const price = item.querySelector('.servicePrice')?.value.trim();
        const description = item.querySelector('.serviceDescription')?.value.trim();
        
        if (name) {
            portfolioState.formData.services.push({ name, price, description });
        }
    });
    
    // Collect projects data
    const projectItems = document.querySelectorAll('.project-item');
    portfolioState.formData.projects = [];
    projectItems.forEach(item => {
        const name = item.querySelector('.projectName')?.value.trim();
        const url = item.querySelector('.projectUrl')?.value.trim();
        const description = item.querySelector('.projectDescription')?.value.trim();
        
        if (name) {
            portfolioState.formData.projects.push({ name, url, description });
        }
    });
}

function createPortfolioHTML() {
    const data = portfolioState.formData;
    const themeColors = getThemeColors(data.theme);
    
    return `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${data.fullName} - Professional Portfolio</title>
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap" rel="stylesheet">
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css">
    <style>
        ${getPortfolioCSS(themeColors, data.style)}
    </style>
</head>
<body>
    <div class="portfolio-container">
        <!-- Header Section -->
        <header class="portfolio-header">
            <div class="header-content">
                ${data.photo ? `<img src="${data.photo}" alt="${data.fullName}" class="profile-photo">` : ''}
                <div class="header-text">
                    <h1 class="name">${data.fullName}</h1>
                    <p class="bio">${data.personalBio}</p>
                    <div class="contact-info">
                        ${data.contact.email ? `<a href="mailto:${data.contact.email}" class="contact-item"><i class="fas fa-envelope"></i> ${data.contact.email}</a>` : ''}
                        ${data.contact.phone ? `<a href="tel:${data.contact.phone}" class="contact-item"><i class="fas fa-phone"></i> ${data.contact.phone}</a>` : ''}
                        ${data.contact.location ? `<span class="contact-item"><i class="fas fa-map-marker-alt"></i> ${data.contact.location}</span>` : ''}
                    </div>
                    <div class="social-links">
                        ${data.contact.linkedin ? `<a href="${data.contact.linkedin}" target="_blank" class="social-link"><i class="fab fa-linkedin"></i></a>` : ''}
                        ${data.contact.github ? `<a href="${data.contact.github}" target="_blank" class="social-link"><i class="fab fa-github"></i></a>` : ''}
                        ${data.contact.website ? `<a href="${data.contact.website}" target="_blank" class="social-link"><i class="fas fa-globe"></i></a>` : ''}
                    </div>
                </div>
            </div>
        </header>

        <!-- Skills Section -->
        ${data.skills.length > 0 ? `
        <section class="portfolio-section">
            <h2 class="section-title"><i class="fas fa-cogs"></i> Skills & Expertise</h2>
            <div class="skills-grid">
                ${data.skills.map(skill => `<span class="skill-tag">${skill}</span>`).join('')}
            </div>
        </section>` : ''}

        <!-- Experience Section -->
        ${data.experience.length > 0 ? `
        <section class="portfolio-section">
            <h2 class="section-title"><i class="fas fa-briefcase"></i> Professional Experience</h2>
            <div class="timeline">
                ${data.experience.map(exp => `
                <div class="timeline-item">
                    <div class="timeline-content">
                        <h3 class="job-title">${exp.jobTitle}</h3>
                        <h4 class="company">${exp.company}</h4>
                        <p class="duration">${exp.startDate} - ${exp.endDate}</p>
                        ${exp.description ? `<p class="description">${exp.description}</p>` : ''}
                    </div>
                </div>`).join('')}
            </div>
        </section>` : ''}

        <!-- Education Section -->
        ${data.education.length > 0 ? `
        <section class="portfolio-section">
            <h2 class="section-title"><i class="fas fa-graduation-cap"></i> Education</h2>
            <div class="education-grid">
                ${data.education.map(edu => `
                <div class="education-item">
                    <h3 class="degree">${edu.degree}</h3>
                    <h4 class="institution">${edu.institution}</h4>
                    ${edu.field ? `<p class="field">${edu.field}</p>` : ''}
                    ${edu.year ? `<p class="year">${edu.year}</p>` : ''}
                </div>`).join('')}
            </div>
        </section>` : ''}

        <!-- Projects Section -->
        ${data.projects.length > 0 ? `
        <section class="portfolio-section">
            <h2 class="section-title"><i class="fas fa-project-diagram"></i> Featured Projects</h2>
            <div class="projects-grid">
                ${data.projects.map(project => `
                <div class="project-card">
                    <h3 class="project-title">${project.name}</h3>
                    ${project.description ? `<p class="project-description">${project.description}</p>` : ''}
                    ${project.url ? `<a href="${project.url}" target="_blank" class="project-link"><i class="fas fa-external-link-alt"></i> View Project</a>` : ''}
                </div>`).join('')}
            </div>
        </section>` : ''}

        <!-- Services Section -->
        ${data.services.length > 0 ? `
        <section class="portfolio-section">
            <h2 class="section-title"><i class="fas fa-handshake"></i> Services</h2>
            <div class="services-grid">
                ${data.services.map(service => `
                <div class="service-card">
                    <h3 class="service-title">${service.name}</h3>
                    ${service.price ? `<p class="service-price">${service.price}</p>` : ''}
                    ${service.description ? `<p class="service-description">${service.description}</p>` : ''}
                </div>`).join('')}
            </div>
        </section>` : ''}

        <!-- Footer -->
        <footer class="portfolio-footer">
            <p>&copy; ${new Date().getFullYear()} ${data.fullName}. All rights reserved.</p>
        </footer>
    </div>
</body>
</html>`;
}

function getThemeColors(theme) {
    const themes = {
        'modern-blue': {
            primary: '#2563eb',
            secondary: '#1e40af',
            accent: '#3b82f6'
        },
        'elegant-purple': {
            primary: '#7c3aed',
            secondary: '#6d28d9',
            accent: '#8b5cf6'
        },
        'professional-gray': {
            primary: '#374151',
            secondary: '#4b5563',
            accent: '#6b7280'
        },
        'creative-teal': {
            primary: '#0891b2',
            secondary: '#0e7490',
            accent: '#06b6d4'
        }
    };
    
    return themes[theme] || themes['modern-blue'];
}

function getPortfolioCSS(colors, style) {
    return `
        * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
        }
        
        body {
            font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
            line-height: 1.6;
            color: #333;
            background: #f8fafc;
        }
        
        .portfolio-container {
            max-width: 1000px;
            margin: 0 auto;
            background: white;
            box-shadow: 0 0 40px rgba(0,0,0,0.1);
        }
        
        .portfolio-header {
            background: linear-gradient(135deg, ${colors.primary} 0%, ${colors.secondary} 100%);
            color: white;
            padding: 60px 40px;
            text-align: ${style === 'minimal' ? 'left' : 'center'};
        }
        
        .header-content {
            display: ${style === 'minimal' ? 'flex' : 'block'};
            align-items: center;
            gap: 40px;
        }
        
        .profile-photo {
            width: 150px;
            height: 150px;
            border-radius: 50%;
            object-fit: cover;
            border: 5px solid rgba(255,255,255,0.3);
            ${style === 'minimal' ? 'flex-shrink: 0;' : 'margin: 0 auto 30px;'}
        }
        
        .name {
            font-size: 3rem;
            font-weight: 700;
            margin-bottom: 15px;
        }
        
        .bio {
            font-size: 1.2rem;
            opacity: 0.9;
            margin-bottom: 30px;
            max-width: 600px;
            ${style === 'minimal' ? '' : 'margin-left: auto; margin-right: auto;'}
        }
        
        .contact-info {
            display: flex;
            flex-wrap: wrap;
            gap: 25px;
            margin-bottom: 20px;
            ${style === 'minimal' ? 'justify-content: flex-start;' : 'justify-content: center;'}
        }
        
        .contact-item {
            color: white;
            text-decoration: none;
            display: flex;
            align-items: center;
            gap: 8px;
            font-weight: 500;
            opacity: 0.9;
            transition: opacity 0.3s;
        }
        
        .contact-item:hover {
            opacity: 1;
        }
        
        .social-links {
            display: flex;
            gap: 15px;
            ${style === 'minimal' ? 'justify-content: flex-start;' : 'justify-content: center;'}
        }
        
        .social-link {
            display: inline-flex;
            align-items: center;
            justify-content: center;
            width: 45px;
            height: 45px;
            background: rgba(255,255,255,0.2);
            border-radius: 50%;
            color: white;
            text-decoration: none;
            font-size: 1.2rem;
            transition: all 0.3s;
        }
        
        .social-link:hover {
            background: rgba(255,255,255,0.3);
            transform: translateY(-2px);
        }
        
        .portfolio-section {
            padding: 50px 40px;
            border-bottom: 1px solid #e2e8f0;
        }
        
        .section-title {
            font-size: 2rem;
            font-weight: 600;
            color: ${colors.primary};
            margin-bottom: 30px;
            display: flex;
            align-items: center;
            gap: 15px;
        }
        
        .skills-grid {
            display: flex;
            flex-wrap: wrap;
            gap: 12px;
        }
        
        .skill-tag {
            background: ${colors.primary};
            color: white;
            padding: 8px 16px;
            border-radius: 25px;
            font-size: 0.9rem;
            font-weight: 500;
        }
        
        .timeline {
            position: relative;
            padding-left: 30px;
        }
        
        .timeline::before {
            content: '';
            position: absolute;
            left: 15px;
            top: 0;
            bottom: 0;
            width: 2px;
            background: ${colors.accent};
        }
        
        .timeline-item {
            position: relative;
            margin-bottom: 40px;
        }
        
        .timeline-item::before {
            content: '';
            position: absolute;
            left: -23px;
            top: 10px;
            width: 12px;
            height: 12px;
            border-radius: 50%;
            background: ${colors.primary};
        }
        
        .job-title {
            font-size: 1.3rem;
            font-weight: 600;
            color: #1a202c;
            margin-bottom: 5px;
        }
        
        .company {
            font-size: 1.1rem;
            color: ${colors.primary};
            font-weight: 500;
            margin-bottom: 5px;
        }
        
        .duration {
            color: #666;
            font-weight: 500;
            margin-bottom: 10px;
        }
        
        .description {
            color: #4a5568;
        }
        
        .education-grid,
        .projects-grid,
        .services-grid {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
            gap: 25px;
        }
        
        .education-item,
        .project-card,
        .service-card {
            background: #f7fafc;
            padding: 25px;
            border-radius: 12px;
            border-left: 4px solid ${colors.primary};
        }
        
        .degree,
        .project-title,
        .service-title {
            font-size: 1.2rem;
            font-weight: 600;
            color: #1a202c;
            margin-bottom: 8px;
        }
        
        .institution {
            color: ${colors.primary};
            font-weight: 500;
            margin-bottom: 5px;
        }
        
        .field,
        .year {
            color: #666;
            font-size: 0.9rem;
        }
        
        .project-description,
        .service-description {
            color: #4a5568;
            margin-bottom: 15px;
        }
        
        .project-link {
            display: inline-flex;
            align-items: center;
            gap: 8px;
            color: ${colors.primary};
            text-decoration: none;
            font-weight: 500;
            transition: color 0.3s;
        }
        
        .project-link:hover {
            color: ${colors.secondary};
        }
        
        .service-price {
            font-weight: 600;
            color: ${colors.primary};
            font-size: 1.1rem;
            margin-bottom: 10px;
        }
        
        .portfolio-footer {
            background: #1a202c;
            color: white;
            text-align: center;
            padding: 30px 40px;
        }
        
        @media (max-width: 768px) {
            .portfolio-header {
                padding: 40px 20px;
            }
            
            .header-content {
                flex-direction: column;
                text-align: center;
            }
            
            .name {
                font-size: 2.2rem;
            }
            
            .bio {
                font-size: 1rem;
            }
            
            .contact-info {
                justify-content: center;
                flex-direction: column;
                align-items: center;
                gap: 15px;
            }
            
            .social-links {
                justify-content: center;
            }
            
            .portfolio-section {
                padding: 30px 20px;
            }
            
            .section-title {
                font-size: 1.6rem;
            }
            
            .education-grid,
            .projects-grid,
            .services-grid {
                grid-template-columns: 1fr;
            }
        }
    `;
}

// Modal functions
function showPortfolioModal(portfolioHTML) {
    const modal = document.getElementById('portfolioModal');
    const previewContainer = document.getElementById('portfolioPreview');
    
    if (modal && previewContainer) {
        previewContainer.innerHTML = `<iframe srcdoc='${portfolioHTML.replace(/'/g, "&quot;")}' style="width: 100%; height: 600px; border: none; border-radius: 8px;"></iframe>`;
        modal.classList.add('active');
        document.body.style.overflow = 'hidden';
    }
}

function closeModal() {
    const modal = document.getElementById('portfolioModal');
    if (modal) {
        modal.classList.remove('active');
        document.body.style.overflow = 'auto';
    }
}

function editPortfolio() {
    closeModal();
    portfolioState.currentStep = 1;
    showStep(1);
    updateProgress();
    updateNavigation();
}

// Download functions
function downloadPDF() {
    const portfolioHTML = createPortfolioHTML();
    
    // Create a temporary iframe with the portfolio content
    const iframe = document.createElement('iframe');
    iframe.style.position = 'absolute';
    iframe.style.left = '-9999px';
    iframe.srcdoc = portfolioHTML;
    document.body.appendChild(iframe);
    
    iframe.onload = function() {
        html2canvas(iframe.contentDocument.body, {
            scale: 2,
            useCORS: true,
            scrollX: 0,
            scrollY: 0
        }).then(canvas => {
            const { jsPDF } = window.jspdf;
            const pdf = new jsPDF('p', 'mm', 'a4');
            
            const imgData = canvas.toDataURL('image/png');
            const imgWidth = 210;
            const pageHeight = 295;
            const imgHeight = (canvas.height * imgWidth) / canvas.width;
            let heightLeft = imgHeight;
            let position = 0;
            
            pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
            heightLeft -= pageHeight;
            
            while (heightLeft >= 0) {
                position = heightLeft - imgHeight;
                pdf.addPage();
                pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
                heightLeft -= pageHeight;
            }
            
            const fileName = portfolioState.formData.fullName ? 
                `${portfolioState.formData.fullName.replace(/\s+/g, '_')}_Portfolio.pdf` : 
                'My_Portfolio.pdf';
            
            pdf.save(fileName);
            document.body.removeChild(iframe);
        });
    };
}

function downloadHTML() {
    const portfolioHTML = createPortfolioHTML();
    const blob = new Blob([portfolioHTML], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    
    const a = document.createElement('a');
    a.href = url;
    const fileName = portfolioState.formData.fullName ? 
        `${portfolioState.formData.fullName.replace(/\s+/g, '_')}_Portfolio.html` : 
        'My_Portfolio.html';
    a.download = fileName;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
}

// Window click handler for modal
window.addEventListener('click', function(e) {
    const modal = document.getElementById('portfolioModal');
    if (e.target === modal) {
        closeModal();
    }
});