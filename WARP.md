# WARP.md

This file provides guidance to WARP (warp.dev) when working with code in this repository.

## Overview

This is a client-side internship portal web application with dual user roles (Admin/Student). It's a pure frontend application using HTML, CSS, and vanilla JavaScript with localStorage for data persistence.

## Common Development Commands

### Serving the Application
```powershell
# Since this is a static website, serve with any local server
# Using Python (if available)
python -m http.server 8000

# Using Node.js serve package (install first: npm install -g serve)
serve .

# Using PHP (if available)
php -S localhost:8000
```

### Testing Locally
```powershell
# Open in browser directly
start index.html

# Or serve and open
python -m http.server 8000
# Then visit: http://localhost:8000
```

### File Structure Validation
```powershell
# Check all HTML files for syntax
Get-ChildItem -Filter "*.html" | ForEach-Object { Write-Host "Checking $($_.Name)" }

# Check JavaScript files
Get-ChildItem -Path "js" -Filter "*.js" | ForEach-Object { Write-Host "Found JS: $($_.Name)" }
```

## Architecture Overview

### Application Structure
- **Entry Point**: `index.html` - Dual login portal (Admin/Student)
- **Admin Flow**: `admin-dashboard.html` → Admin management features
- **Student Flow**: `student-dashboard.html` → Student portal features
- **Data Storage**: Browser localStorage (no backend/database)

### Key Components

#### Authentication System
- **Location**: `js/login.js`
- **Method**: Simple email/password validation against localStorage
- **Session**: Uses sessionStorage for current user state
- **User Types**: Admin (requires signup) vs Student (auto-registration on login)

#### Data Management
- **Storage**: All data persisted in browser localStorage
- **Data Types**: 
  - `admins` - Admin accounts
  - `students` - Student profiles
  - `internships` - Available opportunities
  - `applications` - Student applications
  - `roadmaps` - Career guidance content
- **Session**: User state in sessionStorage as `currentUser`

#### Page Protection
- All dashboard pages check authentication via `protectPage()` function
- Redirects unauthenticated users to `index.html`
- User type validation ensures correct dashboard access

### Core Modules

#### Login System (`js/login.js`)
- Handles dual login forms (Admin/Student)
- Admin signup/login with validation
- Student auto-registration on login
- Session management

#### Dashboard Controllers
- `js/dashboard.js` - Common dashboard functions
- `js/student-dashboard.js` - Student-specific functionality
- `js/internship.js` - Admin internship management

#### Feature Pages
- **Student Features**: Explore internships, portfolio builder, resume creator, prep zone, roadmaps
- **Admin Features**: Post internships, manage applications, create roadmaps

### Styling Architecture

#### CSS Organization (`css/style.css`)
- **Reset & Base**: Universal styles and typography
- **Layout**: Container and grid systems
- **Components**: Reusable UI components (cards, buttons, forms)
- **Responsive**: Mobile-first approach with flexible layouts
- **Theme**: Purple gradient theme with professional styling

#### Key Design Patterns
- **Cards**: Consistent card-based layouts for content
- **Modals**: Application forms and detailed views
- **Navigation**: Consistent navbar across all dashboard pages
- **Buttons**: Semantic button classes (submit, cancel, apply, etc.)

## Development Guidelines

### Adding New Features

#### For Student Features
1. Create new HTML page following dashboard pattern
2. Include standard navigation bar
3. Add page protection via `protectPage()`
4. Link from `student-dashboard.html` card grid
5. Create corresponding JavaScript file for functionality

#### For Admin Features
1. Follow admin dashboard pattern
2. Include admin-specific styling
3. Add data management for new entities
4. Update statistics in `loadAdminStats()`

### Data Management Patterns

#### Creating New Data Types
```javascript
// Initialize with sample data
const newDataType = JSON.parse(localStorage.getItem('newDataType') || '[]');

// Add new items
newDataType.push({
    id: Date.now().toString(),
    // ... other properties
    createdAt: new Date().toISOString()
});

// Save back to localStorage
localStorage.setItem('newDataType', JSON.stringify(newDataType));
```

#### User-Specific Data Filtering
```javascript
const currentUser = getCurrentUser();
const userSpecificData = allData.filter(item => item.userId === currentUser.id);
```

### Security Considerations
- This is a demo application - passwords stored in plain text
- No server-side validation
- No protection against localStorage manipulation
- Suitable for prototyping/demo purposes only

### Testing Pages
- **Admin Flow**: Create admin account → Login → Access admin features
- **Student Flow**: Login with name/email → Access student features
- **Data Persistence**: Test localStorage persistence across sessions

### Extending the Application

#### Adding Authentication Backend
- Replace localStorage authentication with API calls
- Implement proper password hashing
- Add JWT token management

#### Database Integration
- Replace localStorage with database persistence
- Implement proper data relationships
- Add data validation and sanitization

#### File Upload Features
- Implement resume/portfolio file uploads
- Add image handling for user profiles
- Integrate with cloud storage services