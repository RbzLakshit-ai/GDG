/*=============== SEARCH FUNCTIONALITY ===============*/

// Search configuration
const SEARCH_CONFIG = {
    minQueryLength: 2,
    debounceDelay: 300,
    maxSuggestions: 8,
    cacheTimeout: 5 * 60 * 1000 // 5 minutes
};

// Search cache
const searchCache = new Map();
let searchTimeout;
let currentRequest;

/*=============== DOM ELEMENTS ===============*/
const heroSearchInput = document.getElementById('hero-search');
const headerSearchInput = document.getElementById('header-search');
const searchBtn = document.getElementById('search-btn');
const searchSuggestions = document.getElementById('search-suggestions');

/*=============== INITIALIZE SEARCH ===============*/
document.addEventListener('DOMContentLoaded', function() {
    initializeSearch();
});

function initializeSearch() {
    // Setup hero search
    if (heroSearchInput) {
        setupSearchInput(heroSearchInput);
    }
    
    // Setup header search
    if (headerSearchInput) {
        setupSearchInput(headerSearchInput);
    }
    
    // Setup search button
    if (searchBtn) {
        searchBtn.addEventListener('click', handleSearchSubmit);
    }
    
    // Click outside to close suggestions
    document.addEventListener('click', handleClickOutside);
    
    // Keyboard navigation for suggestions
    document.addEventListener('keydown', handleKeyNavigation);
}

function setupSearchInput(input) {
    // Input event for real-time search
    input.addEventListener('input', function(e) {
        const query = e.target.value.trim();
        handleSearchInput(query, input);
    });
    
    // Focus event
    input.addEventListener('focus', function(e) {
        const query = e.target.value.trim();
        if (query.length >= SEARCH_CONFIG.minQueryLength) {
            showSuggestions();
        }
    });
    
    // Blur event (with delay to allow click on suggestions)
    input.addEventListener('blur', function() {
        setTimeout(() => {
            hideSuggestions();
        }, 150);
    });
    
    // Enter key to search
    input.addEventListener('keydown', function(e) {
        if (e.key === 'Enter') {
            e.preventDefault();
            handleSearchSubmit();
        }
    });
}

/*=============== SEARCH INPUT HANDLING ===============*/
function handleSearchInput(query, inputElement) {
    // Clear previous timeout
    if (searchTimeout) {
        clearTimeout(searchTimeout);
    }
    
    // Hide suggestions if query is too short
    if (query.length < SEARCH_CONFIG.minQueryLength) {
        hideSuggestions();
        return;
    }
    
    // Debounce search requests
    searchTimeout = setTimeout(() => {
        fetchSearchSuggestions(query, inputElement);
    }, SEARCH_CONFIG.debounceDelay);
}

async function fetchSearchSuggestions(query, inputElement) {
    try {
        // Check cache first
        const cacheKey = query.toLowerCase();
        const cached = searchCache.get(cacheKey);
        
        if (cached && Date.now() - cached.timestamp < SEARCH_CONFIG.cacheTimeout) {
            displaySuggestions(cached.data, inputElement);
            return;
        }
        
        // Cancel previous request
        if (currentRequest) {
            currentRequest.abort();
        }
        
        // Create new request
        const controller = new AbortController();
        currentRequest = controller;
        
        // Fetch suggestions from API
        const suggestions = await API.getSearchSuggestions(query);
        
        // Cache results
        searchCache.set(cacheKey, {
            data: suggestions,
            timestamp: Date.now()
        });
        
        // Display suggestions
        displaySuggestions(suggestions, inputElement);
        
    } catch (error) {
        if (error.name !== 'AbortError') {
            console.error('Search suggestions error:', error);
        }
    }
}

function displaySuggestions(suggestions, inputElement) {
    if (!searchSuggestions || !suggestions.length) {
        hideSuggestions();
        return;
    }
    
    // Clear previous suggestions
    searchSuggestions.innerHTML = '';
    
    // Group suggestions by type
    const grouped = groupSuggestionsByType(suggestions);
    
    // Create suggestion elements
    Object.keys(grouped).forEach(type => {
        if (grouped[type].length > 0) {
            // Add type header if multiple types
            if (Object.keys(grouped).length > 1) {
                const header = document.createElement('div');
                header.className = 'suggestion-header';
                header.textContent = capitalizeFirst(type);
                searchSuggestions.appendChild(header);
            }
            
            // Add suggestions for this type
            grouped[type].slice(0, SEARCH_CONFIG.maxSuggestions).forEach(suggestion => {
                const item = createSuggestionItem(suggestion);
                searchSuggestions.appendChild(item);
            });
        }
    });
    
    // Show suggestions
    showSuggestions();
}

function groupSuggestionsByType(suggestions) {
    const grouped = {
        courses: [],
        roadmaps: [],
        categories: [],
        general: []
    };
    
    suggestions.forEach(suggestion => {
        const type = suggestion.type || 'general';
        if (grouped[type]) {
            grouped[type].push(suggestion);
        } else {
            grouped.general.push(suggestion);
        }
    });
    
    return grouped;
}

function createSuggestionItem(suggestion) {
    const item = document.createElement('div');
    item.className = 'suggestion-item';
    item.setAttribute('data-type', suggestion.type || 'general');
    item.setAttribute('data-value', suggestion.value);
    
    const icon = getSuggestionIcon(suggestion.type);
    const highlight = highlightSearchTerm(suggestion.text, getCurrentQuery());
    
    item.innerHTML = `
        <i class="${icon}"></i>
        <span class="suggestion-text">${highlight}</span>
        ${suggestion.category ? `<span class="suggestion-category">${suggestion.category}</span>` : ''}
    `;
    
    // Click handler
    item.addEventListener('click', () => {
        handleSuggestionClick(suggestion);
    });
    
    return item;
}

function getSuggestionIcon(type) {
    const icons = {
        course: 'fas fa-book',
        roadmap: 'fas fa-map-marked-alt',
        category: 'fas fa-th-large',
        general: 'fas fa-search'
    };
    
    return icons[type] || icons.general;
}

function highlightSearchTerm(text, query) {
    if (!query) return text;
    
    const regex = new RegExp(`(${escapeRegex(query)})`, 'gi');
    return text.replace(regex, '<mark>$1</mark>');
}

function escapeRegex(string) {
    return string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function getCurrentQuery() {
    return (heroSearchInput?.value || headerSearchInput?.value || '').trim();
}

/*=============== SUGGESTION INTERACTIONS ===============*/
function handleSuggestionClick(suggestion) {
    // Update search input
    const activeInput = document.activeElement === headerSearchInput ? headerSearchInput : heroSearchInput;
    if (activeInput) {
        activeInput.value = suggestion.text;
    }
    
    // Hide suggestions
    hideSuggestions();
    
    // Navigate based on suggestion type
    navigateToSuggestion(suggestion);
}

function navigateToSuggestion(suggestion) {
    switch (suggestion.type) {
        case 'course':
            window.location.href = `course-detail.html?id=${suggestion.id}`;
            break;
        case 'roadmap':
            window.location.href = `roadmap-detail.html?id=${suggestion.id}`;
            break;
        case 'category':
            window.location.href = `courses.html?category=${suggestion.slug}`;
            break;
        default:
            performSearch(suggestion.value);
            break;
    }
}

/*=============== SEARCH EXECUTION ===============*/
function handleSearchSubmit() {
    const query = getCurrentQuery();
    if (query.length < SEARCH_CONFIG.minQueryLength) {
        showError('Please enter at least 2 characters to search.');
        return;
    }
    
    hideSuggestions();
    performSearch(query);
}

async function performSearch(query, filters = {}) {
    try {
        showLoading();
        
        // Save search query to history
        saveSearchHistory(query);
        
        // Perform search
        const results = await API.searchRoadmaps(query, filters);
        
        // Navigate to search results page
        const params = new URLSearchParams({ q: query, ...filters });
        window.location.href = `search-results.html?${params.toString()}`;
        
    } catch (error) {
        console.error('Search error:', error);
        showError('Search failed. Please try again.');
    } finally {
        hideLoading();
    }
}

/*=============== ADVANCED SEARCH FILTERS ===============*/
function createAdvancedSearchFilters(container) {
    const filtersHTML = `
        <div class="search-filters">
            <h3 class="filters-title">Filter Results</h3>
            
            <div class="filter-group">
                <label for="category-filter">Category</label>
                <select id="category-filter" multiple>
                    <!-- Options populated dynamically -->
                </select>
            </div>
            
            <div class="filter-group">
                <label for="difficulty-filter">Difficulty</label>
                <div class="checkbox-group">
                    <label><input type="checkbox" value="beginner"> Beginner</label>
                    <label><input type="checkbox" value="intermediate"> Intermediate</label>
                    <label><input type="checkbox" value="advanced"> Advanced</label>
                </div>
            </div>
            
            <div class="filter-group">
                <label for="rating-filter">Minimum Rating</label>
                <div class="rating-filter">
                    <input type="range" id="rating-filter" min="0" max="5" step="0.5" value="0">
                    <span class="rating-value">Any rating</span>
                </div>
            </div>
            
            <div class="filter-group">
                <label for="duration-filter">Duration (weeks)</label>
                <div class="range-filter">
                    <input type="range" id="duration-min" min="1" max="52" value="1">
                    <input type="range" id="duration-max" min="1" max="52" value="52">
                    <span class="range-value">1 - 52 weeks</span>
                </div>
            </div>
            
            <div class="filter-actions">
                <button type="button" class="btn btn--secondary" onclick="clearFilters()">
                    Clear Filters
                </button>
                <button type="button" class="btn btn--primary" onclick="applyFilters()">
                    Apply Filters
                </button>
            </div>
        </div>
    `;
    
    container.innerHTML = filtersHTML;
    initializeFilters();
}

function initializeFilters() {
    // Load categories for filter
    loadCategoryOptions();
    
    // Setup range sliders
    setupRangeSliders();
    
    // Setup change listeners
    setupFilterListeners();
}

async function loadCategoryOptions() {
    try {
        const categories = await API.fetchCategories();
        const categoryFilter = document.getElementById('category-filter');
        
        if (categoryFilter) {
            categories.forEach(category => {
                const option = document.createElement('option');
                option.value = category.id;
                option.textContent = category.name;
                categoryFilter.appendChild(option);
            });
        }
    } catch (error) {
        console.error('Failed to load categories for filter:', error);
    }
}

function setupRangeSliders() {
    const ratingFilter = document.getElementById('rating-filter');
    const durationMin = document.getElementById('duration-min');
    const durationMax = document.getElementById('duration-max');
    
    if (ratingFilter) {
        ratingFilter.addEventListener('input', function() {
            const value = parseFloat(this.value);
            const label = value === 0 ? 'Any rating' : `${value}+ stars`;
            document.querySelector('.rating-value').textContent = label;
        });
    }
    
    if (durationMin && durationMax) {
        [durationMin, durationMax].forEach(slider => {
            slider.addEventListener('input', function() {
                const min = parseInt(durationMin.value);
                const max = parseInt(durationMax.value);
                
                // Ensure min is not greater than max
                if (min > max) {
                    if (this === durationMin) {
                        durationMax.value = min;
                    } else {
                        durationMin.value = max;
                    }
                }
                
                const minVal = parseInt(durationMin.value);
                const maxVal = parseInt(durationMax.value);
                document.querySelector('.range-value').textContent = `${minVal} - ${maxVal} weeks`;
            });
        });
    }
}

function setupFilterListeners() {
    // Auto-apply filters on change
    const filterInputs = document.querySelectorAll('.search-filters input, .search-filters select');
    
    filterInputs.forEach(input => {
        input.addEventListener('change', debounce(applyFilters, 500));
    });
}

/*=============== FILTER ACTIONS ===============*/
function getActiveFilters() {
    const filters = {};
    
    // Category filter
    const categoryFilter = document.getElementById('category-filter');
    if (categoryFilter) {
        const selectedCategories = Array.from(categoryFilter.selectedOptions).map(opt => opt.value);
        if (selectedCategories.length > 0) {
            filters.categories = selectedCategories;
        }
    }
    
    // Difficulty filter
    const difficultyBoxes = document.querySelectorAll('input[type="checkbox"]:checked');
    const difficulties = Array.from(difficultyBoxes).map(box => box.value);
    if (difficulties.length > 0) {
        filters.difficulty = difficulties;
    }
    
    // Rating filter
    const ratingFilter = document.getElementById('rating-filter');
    if (ratingFilter && parseFloat(ratingFilter.value) > 0) {
        filters.rating = parseFloat(ratingFilter.value);
    }
    
    // Duration filter
    const durationMin = document.getElementById('duration-min');
    const durationMax = document.getElementById('duration-max');
    if (durationMin && durationMax) {
        filters.duration_min = parseInt(durationMin.value);
        filters.duration_max = parseInt(durationMax.value);
    }
    
    return filters;
}

function applyFilters() {
    const query = getCurrentQuery();
    const filters = getActiveFilters();
    
    if (query.length >= SEARCH_CONFIG.minQueryLength) {
        performSearch(query, filters);
    }
}

function clearFilters() {
    // Reset all filter inputs
    const categoryFilter = document.getElementById('category-filter');
    if (categoryFilter) {
        categoryFilter.selectedIndex = -1;
    }
    
    const checkboxes = document.querySelectorAll('.search-filters input[type="checkbox"]');
    checkboxes.forEach(box => box.checked = false);
    
    const ratingFilter = document.getElementById('rating-filter');
    if (ratingFilter) {
        ratingFilter.value = 0;
        document.querySelector('.rating-value').textContent = 'Any rating';
    }
    
    const durationMin = document.getElementById('duration-min');
    const durationMax = document.getElementById('duration-max');
    if (durationMin && durationMax) {
        durationMin.value = 1;
        durationMax.value = 52;
        document.querySelector('.range-value').textContent = '1 - 52 weeks';
    }
    
    // Reapply search without filters
    applyFilters();
}

/*=============== SUGGESTION VISIBILITY ===============*/
function showSuggestions() {
    if (searchSuggestions) {
        searchSuggestions.classList.add('show');
    }
}

function hideSuggestions() {
    if (searchSuggestions) {
        searchSuggestions.classList.remove('show');
    }
}

function handleClickOutside(event) {
    const searchContainer = event.target.closest('.search-hero');
    if (!searchContainer && searchSuggestions) {
        hideSuggestions();
    }
}

/*=============== KEYBOARD NAVIGATION ===============*/
let selectedSuggestionIndex = -1;

function handleKeyNavigation(event) {
    if (!searchSuggestions || !searchSuggestions.classList.contains('show')) {
        return;
    }
    
    const suggestions = searchSuggestions.querySelectorAll('.suggestion-item');
    if (!suggestions.length) return;
    
    switch (event.key) {
        case 'ArrowDown':
            event.preventDefault();
            selectedSuggestionIndex = Math.min(selectedSuggestionIndex + 1, suggestions.length - 1);
            updateSuggestionHighlight(suggestions);
            break;
            
        case 'ArrowUp':
            event.preventDefault();
            selectedSuggestionIndex = Math.max(selectedSuggestionIndex - 1, -1);
            updateSuggestionHighlight(suggestions);
            break;
            
        case 'Enter':
            if (selectedSuggestionIndex >= 0 && selectedSuggestionIndex < suggestions.length) {
                event.preventDefault();
                suggestions[selectedSuggestionIndex].click();
            }
            break;
            
        case 'Escape':
            hideSuggestions();
            selectedSuggestionIndex = -1;
            break;
    }
}

function updateSuggestionHighlight(suggestions) {
    // Remove previous highlight
    suggestions.forEach((item, index) => {
        item.classList.toggle('highlighted', index === selectedSuggestionIndex);
    });
    
    // Scroll highlighted item into view
    if (selectedSuggestionIndex >= 0) {
        const highlighted = suggestions[selectedSuggestionIndex];
        highlighted.scrollIntoView({ block: 'nearest' });
    }
}

/*=============== SEARCH HISTORY ===============*/
function saveSearchHistory(query) {
    try {
        let history = JSON.parse(localStorage.getItem('searchHistory') || '[]');
        
        // Remove query if it already exists
        history = history.filter(item => item.query !== query);
        
        // Add to beginning
        history.unshift({
            query,
            timestamp: Date.now()
        });
        
        // Keep only last 20 searches
        history = history.slice(0, 20);
        
        localStorage.setItem('searchHistory', JSON.stringify(history));
    } catch (error) {
        console.error('Failed to save search history:', error);
    }
}

function getSearchHistory() {
    try {
        return JSON.parse(localStorage.getItem('searchHistory') || '[]');
    } catch (error) {
        console.error('Failed to get search history:', error);
        return [];
    }
}

function clearSearchHistory() {
    try {
        localStorage.removeItem('searchHistory');
    } catch (error) {
        console.error('Failed to clear search history:', error);
    }
}

/*=============== UTILITY FUNCTIONS ===============*/
function capitalizeFirst(str) {
    return str.charAt(0).toUpperCase() + str.slice(1);
}

function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

// Export search functions for external use
window.Search = {
    performSearch,
    getActiveFilters,
    applyFilters,
    clearFilters,
    saveSearchHistory,
    getSearchHistory,
    clearSearchHistory
};
