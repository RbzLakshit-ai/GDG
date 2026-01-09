/*=============== MAIN JAVASCRIPT ===============*/

// Global variables
let currentUser = null;
let currentSlide = 0;
let totalSlides = 0;

/*=============== DOM ELEMENTS ===============*/
const navMenu = document.getElementById('nav-menu');
const navToggle = document.getElementById('nav-toggle');
const navLinks = document.querySelectorAll('.nav__link');
const header = document.getElementById('header');
const backToTop = document.getElementById('back-to-top');
const loadingSpinner = document.getElementById('loading-spinner');

// Category and popular containers
const categoriesContainer = document.getElementById('categories-container');
const popularContainer = document.getElementById('popular-container');

// Navigation buttons for popular roadmaps
const popularPrev = document.getElementById('popular-prev');
const popularNext = document.getElementById('popular-next');

/*=============== NAVIGATION MENU ===============*/
if (navToggle) {
    navToggle.addEventListener('click', () => {
        navMenu.classList.toggle('show-menu');
    });
}

// Remove mobile menu when clicking nav links
navLinks.forEach(link => {
    link.addEventListener('click', () => {
        navMenu.classList.remove('show-menu');
    });
});

/*=============== CHANGE BACKGROUND HEADER ===============*/
function scrollHeader() {
    if (this.scrollY >= 50) {
        header.classList.add('scroll-header');
    } else {
        header.classList.remove('scroll-header');
    }
}
window.addEventListener('scroll', scrollHeader);

/*=============== SHOW SCROLL UP ===============*/
function scrollUp() {
    if (this.scrollY >= 560) {
        backToTop.classList.add('show-scroll');
    } else {
        backToTop.classList.remove('show-scroll');
    }
}
window.addEventListener('scroll', scrollUp);

// Scroll to top when clicking back to top button
if (backToTop) {
    backToTop.addEventListener('click', () => {
        window.scrollTo({
            top: 0,
            behavior: 'smooth'
        });
    });
}

/*=============== SCROLL SECTIONS ACTIVE LINK ===============*/
const sections = document.querySelectorAll('section[id]');

function scrollActive() {
    const scrollY = window.pageYOffset;

    sections.forEach(current => {
        const sectionHeight = current.offsetHeight;
        const sectionTop = current.offsetTop - 58;
        const sectionId = current.getAttribute('id');
        const sectionLink = document.querySelector(`.nav__menu a[href*=${sectionId}]`);

        if (scrollY > sectionTop && scrollY <= sectionTop + sectionHeight) {
            if (sectionLink) {
                sectionLink.classList.add('active-link');
            }
        } else {
            if (sectionLink) {
                sectionLink.classList.remove('active-link');
            }
        }
    });
}
window.addEventListener('scroll', scrollActive);

/*=============== LOADING SPINNER ===============*/
function showLoading() {
    if (loadingSpinner) {
        loadingSpinner.classList.add('show');
    }
}

function hideLoading() {
    if (loadingSpinner) {
        loadingSpinner.classList.remove('show');
    }
}

/*=============== STATS COUNTER ANIMATION ===============*/
function animateStats() {
    const statNumbers = document.querySelectorAll('.stats__number');
    
    statNumbers.forEach(stat => {
        const target = parseInt(stat.getAttribute('data-target'));
        const increment = target / 100;
        let count = 0;

        const updateCount = () => {
            if (count < target) {
                count += increment;
                if (target > 1000) {
                    stat.textContent = Math.ceil(count).toLocaleString();
                } else {
                    stat.textContent = Math.ceil(count * 10) / 10;
                }
                setTimeout(updateCount, 20);
            } else {
                if (target > 1000) {
                    stat.textContent = target.toLocaleString();
                } else {
                    stat.textContent = target;
                }
            }
        };
        
        updateCount();
    });
}

// Intersection Observer for stats animation
const statsObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            animateStats();
            statsObserver.unobserve(entry.target);
        }
    });
}, { threshold: 0.5 });

const statsSection = document.querySelector('.stats');
if (statsSection) {
    statsObserver.observe(statsSection);
}

/*=============== LOAD CATEGORIES DATA ===============*/
async function loadCategories() {
    try {
        showLoading();
        
        // Simulate API call - replace with actual API endpoint
        const categories = await fetchCategories();
        
        if (categoriesContainer) {
            categoriesContainer.innerHTML = '';
            
            categories.forEach((category, index) => {
                const categoryCard = createCategoryCard(category);
                categoriesContainer.appendChild(categoryCard);
                
                // Add animation delay
                categoryCard.style.animationDelay = `${index * 0.1}s`;
                categoryCard.classList.add('fade-in-up');
            });
        }
        
        hideLoading();
    } catch (error) {
        console.error('Error loading categories:', error);
        hideLoading();
        showError('Failed to load categories. Please try again later.');
    }
}

function createCategoryCard(category) {
    const card = document.createElement('div');
    card.className = 'category__card';
    card.onclick = () => navigateToCategory(category.slug);
    
    card.innerHTML = `
        <div class="category__icon" style="background-color: ${category.color_code}">
            <i class="${category.icon}"></i>
        </div>
        <h3 class="category__title">${category.name}</h3>
        <p class="category__description">${category.description}</p>
        <span class="category__count">${category.course_count} courses available</span>
    `;
    
    return card;
}

function navigateToCategory(slug) {
    window.location.href = `courses.html?category=${slug}`;
}

/*=============== LOAD POPULAR ROADMAPS ===============*/
async function loadPopularRoadmaps() {
    try {
        showLoading();
        
        // Simulate API call
        const roadmaps = await fetchPopularRoadmaps();
        
        if (popularContainer) {
            createPopularSlider(roadmaps);
        }
        
        hideLoading();
    } catch (error) {
        console.error('Error loading popular roadmaps:', error);
        hideLoading();
        showError('Failed to load popular roadmaps. Please try again later.');
    }
}

function createPopularSlider(roadmaps) {
    const itemsPerSlide = window.innerWidth <= 768 ? 1 : 3;
    const slides = [];
    
    // Group roadmaps into slides
    for (let i = 0; i < roadmaps.length; i += itemsPerSlide) {
        slides.push(roadmaps.slice(i, i + itemsPerSlide));
    }
    
    totalSlides = slides.length;
    
    const wrapper = document.createElement('div');
    wrapper.className = 'popular__wrapper';
    
    slides.forEach((slideRoadmaps, slideIndex) => {
        const slide = document.createElement('div');
        slide.className = 'popular__slide';
        
        slideRoadmaps.forEach(roadmap => {
            const roadmapCard = createRoadmapCard(roadmap);
            slide.appendChild(roadmapCard);
        });
        
        wrapper.appendChild(slide);
    });
    
    popularContainer.innerHTML = '';
    popularContainer.appendChild(wrapper);
    
    updateSliderButtons();
    setupSliderNavigation();
}

function createRoadmapCard(roadmap) {
    const card = document.createElement('div');
    card.className = 'roadmap__card';
    
    card.innerHTML = `
        <div class="roadmap__image">
            <i class="fas fa-map-marked-alt"></i>
        </div>
        <div class="roadmap__content">
            <h3 class="roadmap__title">${roadmap.title}</h3>
            <span class="roadmap__course">${roadmap.course_name}</span>
            <p class="roadmap__description">${roadmap.summary}</p>
            <div class="roadmap__meta">
                <div class="roadmap__rating">
                    <span class="roadmap__stars">${generateStars(roadmap.rating_average)}</span>
                    <span class="roadmap__rating-text">${roadmap.rating_average}</span>
                </div>
                <span class="roadmap__downloads">${roadmap.download_count.toLocaleString()} downloads</span>
            </div>
            <div class="roadmap__actions">
                <button class="btn btn--primary btn--small" onclick="viewRoadmap('${roadmap.id}')">
                    <i class="fas fa-eye"></i> View
                </button>
                <button class="btn btn--secondary btn--small" onclick="downloadRoadmap('${roadmap.id}', 'pdf')">
                    <i class="fas fa-download"></i> Download
                </button>
            </div>
        </div>
    `;
    
    return card;
}

function generateStars(rating) {
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 !== 0;
    let starsHTML = '';
    
    for (let i = 0; i < fullStars; i++) {
        starsHTML += '<i class="fas fa-star"></i>';
    }
    
    if (hasHalfStar) {
        starsHTML += '<i class="fas fa-star-half-alt"></i>';
    }
    
    const emptyStars = 5 - fullStars - (hasHalfStar ? 1 : 0);
    for (let i = 0; i < emptyStars; i++) {
        starsHTML += '<i class="far fa-star"></i>';
    }
    
    return starsHTML;
}

function setupSliderNavigation() {
    if (popularPrev) {
        popularPrev.addEventListener('click', () => {
            if (currentSlide > 0) {
                currentSlide--;
                updateSlider();
            }
        });
    }
    
    if (popularNext) {
        popularNext.addEventListener('click', () => {
            if (currentSlide < totalSlides - 1) {
                currentSlide++;
                updateSlider();
            }
        });
    }
}

function updateSlider() {
    const wrapper = document.querySelector('.popular__wrapper');
    if (wrapper) {
        wrapper.style.transform = `translateX(-${currentSlide * 100}%)`;
    }
    updateSliderButtons();
}

function updateSliderButtons() {
    if (popularPrev) {
        popularPrev.disabled = currentSlide === 0;
    }
    if (popularNext) {
        popularNext.disabled = currentSlide === totalSlides - 1;
    }
}

/*=============== ROADMAP ACTIONS ===============*/
function viewRoadmap(id) {
    window.location.href = `roadmap-detail.html?id=${id}`;
}

async function downloadRoadmap(id, format = 'pdf') {
    try {
        showLoading();
        
        const response = await fetch(`/api/roadmaps/${id}/download`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ format })
        });
        
        const data = await response.json();
        
        if (data.success) {
            // Create a temporary link and trigger download
            const link = document.createElement('a');
            link.href = data.data.download_url;
            link.download = `roadmap-${id}.${format}`;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            
            showSuccess(`Roadmap downloaded successfully in ${format.toUpperCase()} format!`);
        } else {
            throw new Error(data.error.message);
        }
        
        hideLoading();
    } catch (error) {
        console.error('Download error:', error);
        hideLoading();
        showError('Failed to download roadmap. Please try again.');
    }
}

/*=============== UTILITY FUNCTIONS ===============*/
function showError(message) {
    // Simple error notification - can be replaced with a toast library
    const errorDiv = document.createElement('div');
    errorDiv.className = 'notification error';
    errorDiv.innerHTML = `
        <i class="fas fa-exclamation-triangle"></i>
        <span>${message}</span>
    `;
    
    document.body.appendChild(errorDiv);
    
    setTimeout(() => {
        errorDiv.remove();
    }, 5000);
}

function showSuccess(message) {
    const successDiv = document.createElement('div');
    successDiv.className = 'notification success';
    successDiv.innerHTML = `
        <i class="fas fa-check-circle"></i>
        <span>${message}</span>
    `;
    
    document.body.appendChild(successDiv);
    
    setTimeout(() => {
        successDiv.remove();
    }, 3000);
}

/*=============== FORM VALIDATION ===============*/
function validateEmail(email) {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
}

function validatePassword(password) {
    return password.length >= 8;
}

function showFieldError(field, message) {
    const errorElement = field.parentNode.querySelector('.field-error');
    if (errorElement) {
        errorElement.textContent = message;
        errorElement.style.display = 'block';
    }
    field.classList.add('error');
}

function clearFieldError(field) {
    const errorElement = field.parentNode.querySelector('.field-error');
    if (errorElement) {
        errorElement.style.display = 'none';
    }
    field.classList.remove('error');
}

/*=============== LOCAL STORAGE HELPERS ===============*/
function saveToStorage(key, data) {
    try {
        localStorage.setItem(key, JSON.stringify(data));
    } catch (error) {
        console.error('Error saving to storage:', error);
    }
}

function getFromStorage(key) {
    try {
        const data = localStorage.getItem(key);
        return data ? JSON.parse(data) : null;
    } catch (error) {
        console.error('Error reading from storage:', error);
        return null;
    }
}

function removeFromStorage(key) {
    try {
        localStorage.removeItem(key);
    } catch (error) {
        console.error('Error removing from storage:', error);
    }
}

/*=============== RESPONSIVE SLIDER UPDATE ===============*/
function updateSliderOnResize() {
    if (popularContainer && popularContainer.querySelector('.popular__wrapper')) {
        // Reload popular roadmaps to adjust for new screen size
        loadPopularRoadmaps();
    }
}

let resizeTimer;
window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(updateSliderOnResize, 250);
});

/*=============== INTERSECTION OBSERVER FOR ANIMATIONS ===============*/
const animationObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add('fade-in-up');
        }
    });
}, {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
});

// Observe elements for animation
function observeAnimations() {
    const animateElements = document.querySelectorAll('.category__card, .feature__card, .roadmap__card');
    animateElements.forEach(el => {
        animationObserver.observe(el);
    });
}

/*=============== INITIALIZE APP ===============*/
document.addEventListener('DOMContentLoaded', async function() {
    // Check if user is logged in
    currentUser = getFromStorage('currentUser');
    
    // Update UI based on auth state
    updateAuthUI();
    
    // Load dynamic content
    await loadCategories();
    await loadPopularRoadmaps();
    
    // Setup animations
    observeAnimations();
    
    // Setup smooth scrolling for anchor links
    setupSmoothScrolling();
    
    console.log('Career Roadmaps app initialized successfully!');
});

function updateAuthUI() {
    const authButtons = document.querySelector('.nav__auth');
    if (!authButtons) return;
    
    if (currentUser) {
        authButtons.innerHTML = `
            <div class="user-menu">
                <span class="user-greeting">Hello, ${currentUser.first_name}!</span>
                <button class="btn btn--secondary" onclick="logout()">
                    <i class="fas fa-sign-out-alt"></i> Logout
                </button>
            </div>
        `;
    } else {
        authButtons.innerHTML = `
            <a href="login.html" class="btn btn--secondary">Login</a>
            <a href="register.html" class="btn btn--primary">Register</a>
        `;
    }
}

function logout() {
    currentUser = null;
    removeFromStorage('currentUser');
    removeFromStorage('authToken');
    updateAuthUI();
    showSuccess('Logged out successfully!');
    
    // Redirect to home if on protected pages
    if (window.location.pathname.includes('dashboard') || window.location.pathname.includes('profile')) {
        window.location.href = 'index.html';
    }
}

function setupSmoothScrolling() {
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                target.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });
}

/*=============== ERROR BOUNDARY ===============*/
window.addEventListener('error', function(e) {
    console.error('Global error:', e.error);
    // You could send this to a logging service
});

window.addEventListener('unhandledrejection', function(e) {
    console.error('Unhandled promise rejection:', e.reason);
    e.preventDefault();
});

/*=============== PERFORMANCE MONITORING ===============*/
if ('performance' in window) {
    window.addEventListener('load', function() {
        setTimeout(function() {
            const perfData = performance.timing;
            const pageLoadTime = perfData.loadEventEnd - perfData.navigationStart;
            console.log('Page load time:', pageLoadTime + 'ms');
            
            // Send to analytics if needed
            // analytics.track('page_load_time', { duration: pageLoadTime });
        }, 0);
    });
}

// Export functions for testing or external use
window.CareerRoadmaps = {
    loadCategories,
    loadPopularRoadmaps,
    viewRoadmap,
    downloadRoadmap,
    showError,
    showSuccess,
    validateEmail,
    validatePassword
};
