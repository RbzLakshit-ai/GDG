/*=============== API SERVICE ===============*/

// API Configuration
const API_CONFIG = {
    baseURL: 'https://api.careerroadmaps.com/v1',
    timeout: 10000,
    retryAttempts: 3,
    retryDelay: 1000
};

// API Headers
function getHeaders(includeAuth = false) {
    const headers = {
        'Content-Type': 'application/json'
    };
    
    if (includeAuth) {
        const token = localStorage.getItem('authToken');
        if (token) {
            headers['Authorization'] = `Bearer ${token}`;
        }
    }
    
    return headers;
}

/*=============== HTTP CLIENT ===============*/
class ApiClient {
    constructor(config = API_CONFIG) {
        this.baseURL = config.baseURL;
        this.timeout = config.timeout;
        this.retryAttempts = config.retryAttempts;
        this.retryDelay = config.retryDelay;
    }
    
    async request(endpoint, options = {}) {
        const url = `${this.baseURL}${endpoint}`;
        const config = {
            timeout: this.timeout,
            ...options,
            headers: {
                ...getHeaders(options.auth),
                ...options.headers
            }
        };
        
        let lastError;
        
        for (let attempt = 0; attempt <= this.retryAttempts; attempt++) {
            try {
                const response = await this.fetchWithTimeout(url, config);
                
                if (!response.ok) {
                    throw new ApiError(
                        response.status,
                        await response.json().catch(() => ({ message: 'Request failed' }))
                    );
                }
                
                return await response.json();
            } catch (error) {
                lastError = error;
                
                // Don't retry on client errors (4xx) or auth errors
                if (error instanceof ApiError && error.status >= 400 && error.status < 500) {
                    break;
                }
                
                // Don't retry on the last attempt
                if (attempt < this.retryAttempts) {
                    await this.delay(this.retryDelay * Math.pow(2, attempt)); // Exponential backoff
                    console.log(`Retrying request (${attempt + 1}/${this.retryAttempts}):`, endpoint);
                }
            }
        }
        
        throw lastError;
    }
    
    async fetchWithTimeout(url, config) {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), config.timeout);
        
        try {
            const response = await fetch(url, {
                ...config,
                signal: controller.signal
            });
            clearTimeout(timeoutId);
            return response;
        } catch (error) {
            clearTimeout(timeoutId);
            if (error.name === 'AbortError') {
                throw new Error('Request timeout');
            }
            throw error;
        }
    }
    
    delay(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }
    
    // HTTP Methods
    async get(endpoint, params = {}) {
        const queryString = new URLSearchParams(params).toString();
        const url = queryString ? `${endpoint}?${queryString}` : endpoint;
        return this.request(url, { method: 'GET', auth: true });
    }
    
    async post(endpoint, data = {}) {
        return this.request(endpoint, {
            method: 'POST',
            body: JSON.stringify(data),
            auth: true
        });
    }
    
    async put(endpoint, data = {}) {
        return this.request(endpoint, {
            method: 'PUT',
            body: JSON.stringify(data),
            auth: true
        });
    }
    
    async patch(endpoint, data = {}) {
        return this.request(endpoint, {
            method: 'PATCH',
            body: JSON.stringify(data),
            auth: true
        });
    }
    
    async delete(endpoint) {
        return this.request(endpoint, {
            method: 'DELETE',
            auth: true
        });
    }
    
    async upload(endpoint, formData) {
        return this.request(endpoint, {
            method: 'POST',
            body: formData,
            auth: true,
            headers: {} // Don't set Content-Type for FormData
        });
    }
}

/*=============== CUSTOM ERROR CLASS ===============*/
class ApiError extends Error {
    constructor(status, data) {
        super(data.message || 'API request failed');
        this.name = 'ApiError';
        this.status = status;
        this.data = data;
    }
}

// Create API client instance
const api = new ApiClient();

/*=============== AUTHENTICATION API ===============*/
async function login(email, password) {
    try {
        const response = await api.post('/auth/admin/login', {
            email,
            password
        });
        
        if (response.success) {
            // Store auth token and user data
            localStorage.setItem('authToken', response.data.token);
            localStorage.setItem('currentUser', JSON.stringify(response.data.user));
            return response.data;
        }
        
        throw new Error(response.error?.message || 'Login failed');
    } catch (error) {
        console.error('Login error:', error);
        throw error;
    }
}

async function register(userData) {
    try {
        const response = await api.post('/auth/student/register', userData);
        return response.data;
    } catch (error) {
        console.error('Registration error:', error);
        throw error;
    }
}

async function logout() {
    try {
        await api.post('/auth/logout');
        localStorage.removeItem('authToken');
        localStorage.removeItem('currentUser');
    } catch (error) {
        console.error('Logout error:', error);
        // Clear local storage even if API call fails
        localStorage.removeItem('authToken');
        localStorage.removeItem('currentUser');
    }
}

async function refreshToken() {
    try {
        const response = await api.post('/auth/refresh');
        if (response.success) {
            localStorage.setItem('authToken', response.data.token);
            return response.data.token;
        }
    } catch (error) {
        console.error('Token refresh error:', error);
        // Redirect to login if refresh fails
        window.location.href = 'login.html';
    }
}

/*=============== CATEGORIES API ===============*/
async function fetchCategories() {
    try {
        const response = await api.get('/courses/categories');
        return response.data || [];
    } catch (error) {
        console.error('Fetch categories error:', error);
        // Return mock data as fallback
        return getMockCategories();
    }
}

async function createCategory(categoryData) {
    try {
        const response = await api.post('/admin/categories', categoryData);
        return response.data;
    } catch (error) {
        console.error('Create category error:', error);
        throw error;
    }
}

async function updateCategory(categoryId, categoryData) {
    try {
        const response = await api.put(`/admin/categories/${categoryId}`, categoryData);
        return response.data;
    } catch (error) {
        console.error('Update category error:', error);
        throw error;
    }
}

async function deleteCategory(categoryId) {
    try {
        const response = await api.delete(`/admin/categories/${categoryId}`);
        return response.success;
    } catch (error) {
        console.error('Delete category error:', error);
        throw error;
    }
}

/*=============== COURSES API ===============*/
async function fetchCourses(params = {}) {
    try {
        const response = await api.get('/courses', params);
        return response.data;
    } catch (error) {
        console.error('Fetch courses error:', error);
        return { courses: [], pagination: { total: 0 } };
    }
}

async function fetchCourse(courseId) {
    try {
        const response = await api.get(`/courses/${courseId}`);
        return response.data;
    } catch (error) {
        console.error('Fetch course error:', error);
        throw error;
    }
}

async function createCourse(courseData) {
    try {
        const response = await api.post('/admin/courses', courseData);
        return response.data;
    } catch (error) {
        console.error('Create course error:', error);
        throw error;
    }
}

async function updateCourse(courseId, courseData) {
    try {
        const response = await api.put(`/admin/courses/${courseId}`, courseData);
        return response.data;
    } catch (error) {
        console.error('Update course error:', error);
        throw error;
    }
}

async function deleteCourse(courseId) {
    try {
        const response = await api.delete(`/admin/courses/${courseId}`);
        return response.success;
    } catch (error) {
        console.error('Delete course error:', error);
        throw error;
    }
}

/*=============== ROADMAPS API ===============*/
async function fetchRoadmaps(params = {}) {
    try {
        const response = await api.get('/admin/roadmaps', params);
        return response.data;
    } catch (error) {
        console.error('Fetch roadmaps error:', error);
        return { roadmaps: [], pagination: { total: 0 } };
    }
}

async function fetchPopularRoadmaps() {
    try {
        const response = await api.get('/courses/popular');
        return response.data || [];
    } catch (error) {
        console.error('Fetch popular roadmaps error:', error);
        // Return mock data as fallback
        return getMockRoadmaps();
    }
}

async function fetchRoadmap(roadmapId) {
    try {
        const response = await api.get(`/roadmaps/${roadmapId}`);
        return response.data;
    } catch (error) {
        console.error('Fetch roadmap error:', error);
        throw error;
    }
}

async function fetchCourseRoadmaps(courseId) {
    try {
        const response = await api.get(`/courses/${courseId}/roadmaps`);
        return response.data;
    } catch (error) {
        console.error('Fetch course roadmaps error:', error);
        throw error;
    }
}

async function createRoadmap(formData) {
    try {
        const response = await api.upload('/admin/roadmaps', formData);
        return response.data;
    } catch (error) {
        console.error('Create roadmap error:', error);
        throw error;
    }
}

async function updateRoadmap(roadmapId, roadmapData) {
    try {
        const response = await api.put(`/admin/roadmaps/${roadmapId}`, roadmapData);
        return response.data;
    } catch (error) {
        console.error('Update roadmap error:', error);
        throw error;
    }
}

async function updateRoadmapStatus(roadmapId, status) {
    try {
        const response = await api.patch(`/admin/roadmaps/${roadmapId}/status`, { status });
        return response.data;
    } catch (error) {
        console.error('Update roadmap status error:', error);
        throw error;
    }
}

async function deleteRoadmap(roadmapId) {
    try {
        const response = await api.delete(`/admin/roadmaps/${roadmapId}`);
        return response.success;
    } catch (error) {
        console.error('Delete roadmap error:', error);
        throw error;
    }
}

async function downloadRoadmap(roadmapId, format = 'pdf') {
    try {
        const response = await api.post(`/roadmaps/${roadmapId}/download`, { format });
        return response.data;
    } catch (error) {
        console.error('Download roadmap error:', error);
        throw error;
    }
}

/*=============== ANALYTICS API ===============*/
async function fetchDashboardStats() {
    try {
        const response = await api.get('/admin/analytics/dashboard');
        return response.data;
    } catch (error) {
        console.error('Fetch dashboard stats error:', error);
        return getMockDashboardStats();
    }
}

async function fetchRoadmapAnalytics(roadmapId = null) {
    try {
        const endpoint = roadmapId 
            ? `/admin/analytics/roadmaps/${roadmapId}` 
            : '/admin/analytics/roadmaps';
        const response = await api.get(endpoint);
        return response.data;
    } catch (error) {
        console.error('Fetch roadmap analytics error:', error);
        return {};
    }
}

/*=============== SEARCH API ===============*/
async function searchRoadmaps(query, filters = {}) {
    try {
        const params = { q: query, ...filters };
        const response = await api.get('/search/roadmaps', params);
        return response.data;
    } catch (error) {
        console.error('Search roadmaps error:', error);
        return { results: [], pagination: { total: 0 } };
    }
}

async function getSearchSuggestions(query) {
    try {
        const response = await api.get('/search/suggestions', { q: query });
        return response.data || [];
    } catch (error) {
        console.error('Get search suggestions error:', error);
        return [];
    }
}

/*=============== USER API ===============*/
async function fetchUserProfile() {
    try {
        const response = await api.get('/users/profile');
        return response.data;
    } catch (error) {
        console.error('Fetch user profile error:', error);
        throw error;
    }
}

async function updateUserProfile(userData) {
    try {
        const response = await api.put('/users/profile', userData);
        return response.data;
    } catch (error) {
        console.error('Update user profile error:', error);
        throw error;
    }
}

async function getUserDownloads() {
    try {
        const response = await api.get('/users/downloads');
        return response.data || [];
    } catch (error) {
        console.error('Get user downloads error:', error);
        return [];
    }
}

async function getUserBookmarks() {
    try {
        const response = await api.get('/users/bookmarks');
        return response.data || [];
    } catch (error) {
        console.error('Get user bookmarks error:', error);
        return [];
    }
}

async function addBookmark(roadmapId) {
    try {
        const response = await api.post('/users/bookmarks', { roadmap_id: roadmapId });
        return response.success;
    } catch (error) {
        console.error('Add bookmark error:', error);
        throw error;
    }
}

async function removeBookmark(roadmapId) {
    try {
        const response = await api.delete(`/users/bookmarks/${roadmapId}`);
        return response.success;
    } catch (error) {
        console.error('Remove bookmark error:', error);
        throw error;
    }
}

/*=============== RATINGS API ===============*/
async function submitRating(roadmapId, rating, review = '') {
    try {
        const response = await api.post(`/roadmaps/${roadmapId}/ratings`, {
            rating,
            review
        });
        return response.data;
    } catch (error) {
        console.error('Submit rating error:', error);
        throw error;
    }
}

async function fetchRoadmapRatings(roadmapId) {
    try {
        const response = await api.get(`/roadmaps/${roadmapId}/ratings`);
        return response.data;
    } catch (error) {
        console.error('Fetch roadmap ratings error:', error);
        return { reviews: [], average_rating: 0, total_ratings: 0 };
    }
}

/*=============== FILE UPLOAD API ===============*/
async function uploadFile(file, context = 'general') {
    try {
        const formData = new FormData();
        formData.append('file', file);
        formData.append('context', context);
        
        const response = await api.upload('/upload', formData);
        return response.data;
    } catch (error) {
        console.error('File upload error:', error);
        throw error;
    }
}

/*=============== MOCK DATA FOR DEVELOPMENT ===============*/
function getMockCategories() {
    return [
        {
            id: '1',
            name: 'Technology',
            slug: 'technology',
            description: 'Software development, data science, and tech careers',
            icon: 'fas fa-laptop-code',
            color_code: '#2563EB',
            course_count: 15
        },
        {
            id: '2',
            name: 'Engineering',
            slug: 'engineering',
            description: 'Civil, mechanical, electrical, and other engineering fields',
            icon: 'fas fa-cogs',
            color_code: '#059669',
            course_count: 12
        },
        {
            id: '3',
            name: 'Business',
            slug: 'business',
            description: 'MBA, finance, marketing, and business management',
            icon: 'fas fa-briefcase',
            color_code: '#DC2626',
            course_count: 8
        },
        {
            id: '4',
            name: 'Healthcare',
            slug: 'healthcare',
            description: 'Medical, nursing, pharmacy, and health sciences',
            icon: 'fas fa-heartbeat',
            color_code: '#7C3AED',
            course_count: 10
        },
        {
            id: '5',
            name: 'Government',
            slug: 'government',
            description: 'UPSC, banking, teaching, and public sector jobs',
            icon: 'fas fa-university',
            color_code: '#F59E0B',
            course_count: 6
        }
    ];
}

function getMockRoadmaps() {
    return [
        {
            id: '1',
            title: 'Full Stack Developer Roadmap 2024',
            course_name: 'Web Development',
            summary: 'Complete guide to becoming a full stack developer with modern technologies',
            rating_average: 4.8,
            download_count: 2547
        },
        {
            id: '2',
            title: 'Data Science Career Path',
            course_name: 'Data Science',
            summary: 'Step-by-step roadmap for data science career in India',
            rating_average: 4.6,
            download_count: 1823
        },
        {
            id: '3',
            title: 'Civil Engineering Career Guide',
            course_name: 'Civil Engineering',
            summary: 'Comprehensive roadmap for civil engineering professionals',
            rating_average: 4.4,
            download_count: 1456
        },
        {
            id: '4',
            title: 'Digital Marketing Specialist',
            course_name: 'Digital Marketing',
            summary: 'Modern digital marketing career roadmap with practical insights',
            rating_average: 4.7,
            download_count: 1987
        }
    ];
}

function getMockDashboardStats() {
    return {
        total_roadmaps: 150,
        total_downloads: 45230,
        active_courses: 25,
        average_rating: 4.3,
        growth_metrics: {
            downloads_growth: 15.5,
            roadmaps_growth: 8.2
        },
        popular_courses: [
            { course_name: 'Web Development', download_count: 5420, roadmap_count: 8 },
            { course_name: 'Data Science', download_count: 4250, roadmap_count: 6 },
            { course_name: 'Digital Marketing', download_count: 3180, roadmap_count: 5 }
        ],
        download_trends: [
            { date: '2024-01-01', downloads: 150 },
            { date: '2024-01-02', downloads: 165 },
            { date: '2024-01-03', downloads: 180 }
        ]
    };
}

/*=============== ERROR HANDLING ===============*/
// Global error handler for API calls
window.addEventListener('unhandledrejection', function(event) {
    if (event.reason instanceof ApiError) {
        console.error('Unhandled API error:', event.reason);
        
        // Handle specific error cases
        if (event.reason.status === 401) {
            // Unauthorized - redirect to login
            localStorage.removeItem('authToken');
            localStorage.removeItem('currentUser');
            window.location.href = 'login.html';
        } else if (event.reason.status === 403) {
            // Forbidden - show access denied message
            if (window.showError) {
                window.showError('Access denied. You don\'t have permission to perform this action.');
            }
        } else if (event.reason.status >= 500) {
            // Server error
            if (window.showError) {
                window.showError('Server error. Please try again later.');
            }
        }
        
        event.preventDefault();
    }
});

// Export API functions for global use
window.API = {
    // Auth
    login,
    register,
    logout,
    refreshToken,
    
    // Categories
    fetchCategories,
    createCategory,
    updateCategory,
    deleteCategory,
    
    // Courses
    fetchCourses,
    fetchCourse,
    createCourse,
    updateCourse,
    deleteCourse,
    
    // Roadmaps
    fetchRoadmaps,
    fetchPopularRoadmaps,
    fetchRoadmap,
    fetchCourseRoadmaps,
    createRoadmap,
    updateRoadmap,
    updateRoadmapStatus,
    deleteRoadmap,
    downloadRoadmap,
    
    // Analytics
    fetchDashboardStats,
    fetchRoadmapAnalytics,
    
    // Search
    searchRoadmaps,
    getSearchSuggestions,
    
    // User
    fetchUserProfile,
    updateUserProfile,
    getUserDownloads,
    getUserBookmarks,
    addBookmark,
    removeBookmark,
    
    // Ratings
    submitRating,
    fetchRoadmapRatings,
    
    // Files
    uploadFile
};
