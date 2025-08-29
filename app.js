// ===========================
// SCHEPPER ERP - APPLICATION
// ===========================

// Application State
const app = {
    currentUser: null,
    currentProject: null,
    projects: [],
    users: [
        {id: 1, email: 'admin@schepper.in', password: 'Schepper@1234', name: 'Admin', role: 'admin'},
        {id: 2, email: 'nilesh@schepper.in', password: 'Schepper@1234', name: 'Nilesh', role: 'user'},
        {id: 3, email: 'paresh@schepper.in', password: 'Schepper@1234', name: 'Paresh', role: 'user'},
        {id: 4, email: 'dinesh@schepper.in', password: 'Schepper@1234', name: 'Dinesh', role: 'user'},
        {id: 5, email: 'manish@schepper.in', password: 'Schepper@1234', name: 'Manish', role: 'user'},
        {id: 6, email: 'jaswant@schepper.in', password: 'Schepper@1234', name: 'Jaswant', role: 'user'},
        {id: 7, email: 'saikiran@schepper.in', password: 'Schepper@1234', name: 'Saikiran', role: 'user'},
        {id: 8, email: 'naveed@schepper.in', password: 'Schepper@1234', name: 'Naveed', role: 'user'},
        {id: 9, email: 'rajesh@schepper.in', password: 'Schepper@1234', name: 'Rajesh', role: 'user'},
        {id: 10, email: 'p1@schepper.in', password: 'Schepper@1234', name: 'P1', role: 'user'}
    ],
    currentReport: '',
    uploadedPhotos: []
};

// Initialize Application
document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
});

function initializeApp() {
    // Load saved data
    loadDataFromStorage();
    
    // Check if user is already logged in
    checkAuthStatus();
    
    // Set up event listeners
    setupEventListeners();
    
    // Hide loading screen after initialization
    setTimeout(() => {
        document.getElementById('loadingScreen').style.display = 'none';
        
        if (!app.currentUser) {
            document.getElementById('loginScreen').style.display = 'block';
        }
    }, 1500);
}

// Setup Event Listeners
function setupEventListeners() {
    // Logo upload
    document.getElementById('logoInput').addEventListener('change', handleLogoUpload);
    
    // Enter key for login
    document.getElementById('loginPassword').addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            app.login();
        }
    });
    
    // Close modals on outside click
    document.querySelectorAll('.modal').forEach(modal => {
        modal.addEventListener('click', function(e) {
            if (e.target === this) {
                app.closeModal(this.id);
            }
        });
    });
}

// Load Data from LocalStorage
function loadDataFromStorage() {
    // Load projects
    const savedProjects = localStorage.getItem('schepperProjects');
    if (savedProjects) {
        app.projects = JSON.parse(savedProjects);
    }
    
    // Load users (in case passwords were changed)
    const savedUsers = localStorage.getItem('schepperUsers');
    if (savedUsers) {
        app.users = JSON.parse(savedUsers);
    }
    
    // Load company logo
    const savedLogo = localStorage.getItem('schepperLogo');
    if (savedLogo) {
        document.getElementById('companyLogo').src = savedLogo;
        document.getElementById('companyLogo').style.display = 'block';
        document.getElementById('logoPlaceholder').style.display = 'none';
        
        const navLogo = document.getElementById('navLogo');
        if (navLogo) {
            navLogo.src = savedLogo;
            navLogo.style.display = 'block';
        }
    }
}

// Save Data to LocalStorage
function saveDataToStorage() {
    localStorage.setItem('schepperProjects', JSON.stringify(app.projects));
    localStorage.setItem('schepperUsers', JSON.stringify(app.users));
}

// Check Authentication Status
function checkAuthStatus() {
    const savedUser = localStorage.getItem('schepperCurrentUser');
    if (savedUser) {
        app.currentUser = JSON.parse(savedUser);
        showDashboard();
    }
}

// Login Function
app.login = function() {
    const company = document.getElementById('loginCompany').value;
    const email = document.getElementById('loginEmail').value.toLowerCase().trim();
    const password = document.getElementById('loginPassword').value;
    
    // Clear previous alerts
    document.getElementById('loginAlert').innerHTML = '';
    
    // Validation
    if (!company) {
        showAlert('loginAlert', 'Please select a company', 'error');
        return;
    }
    
    if (!email || !password) {
        showAlert('loginAlert', 'Please enter email and password', 'error');
        return;
    }
    
    // Find user
    const user = app.users.find(u => u.email === email);
    
    if (!user) {
        showAlert('loginAlert', 'User not found', 'error');
        return;
    }
    
    if (user.password !== password) {
        showAlert('loginAlert', 'Incorrect password', 'error');
        return;
    }
    
    // Login successful
    app.currentUser = {...user, company};
    localStorage.setItem('schepperCurrentUser', JSON.stringify(app.currentUser));
    
    showAlert('loginAlert', 'Login successful! Redirecting...', 'success');
    
    setTimeout(() => {
        document.getElementById('loginScreen').style.display = 'none';
        showDashboard();
    }, 1000);
};

// Show Dashboard
function showDashboard() {
    document.getElementById('mainDashboard').style.display = 'block';
    
    // Update user info
    document.getElementById('welcomeUser').textContent = `Welcome, ${app.currentUser.name}!`;
    document.getElementById('userCompany').textContent = app.currentUser.company;
    
    // Update profile info
    document.getElementById('profileName').value = app.currentUser.name;
    document.getElementById('profileEmail').value = app.currentUser.email;
    document.getElementById('profileCompany').value = app.currentUser.company;
    document.getElementById('profileRole').value = app.currentUser.role === 'admin' ? 'Administrator' : 'User';
    
    // Load dashboard data
    loadDashboardData();
    
    // Load buddy list
    loadBuddyList();
    
    // Check for pending updates
    checkPendingUpdates();
    
    // Set up daily reminder
    setupDailyReminder();
}

// Load Dashboard Data
function loadDashboardData() {
    const userProjects = getUserProjects();
    
    // Update statistics
    document.getElementById('totalProjects').textContent = userProjects.length;
    document.getElementById('activeProjects').textContent = userProjects.filter(p => p.status === 'Active').length;
    document.getElementById('completedProjects').textContent = userProjects.filter(p => p.status === 'Completed').length;
    
    // Load recent projects
    loadRecentProjects();
    
    // Update pending count
    updatePendingCount();
}

// Get User's Projects
function getUserProjects() {
    if (app.currentUser.role === 'admin') {
        return app.projects.filter(p => p.company === app.currentUser.company);
    }
    return app.projects.filter(p => 
        p.userId === app.currentUser.id && 
        p.company === app.currentUser.company
    );
}

// Load Recent Projects
function loadRecentProjects() {
    const userProjects = getUserProjects();
    const recentDiv = document.getElementById('recentProjectsList');
    
    if (userProjects.length === 0) {
        recentDiv.innerHTML = '<p class="text-center text-muted">No projects yet. Create your first project!</p>';
        return;
    }
    
    const recent = userProjects.slice(-3).reverse();
    recentDiv.innerHTML = recent.map(project => createProjectCard(project)).join('');
}

// Create Project Card HTML
function createProjectCard(project) {
    const progress = project.progress || 0;
    const statusClass = project.status.toLowerCase().replace(' ', '-');
    
    return `
        <div class="project-card" onclick="app.openProject('${project.id}')">
            <div class="project-header">
                <div class="project-title">${project.name}</div>
                <span class="project-status status-${statusClass}">${project.status}</span>
            </div>
            <div class="project-meta">
                <span class="project-info">📍 ${project.location}</span>
                <span class="project-info">🔧 ${project.installationType}</span>
            </div>
            <div class="progress-bar">
                <div class="progress-fill" style="width: ${progress}%"></div>
            </div>
            <div class="project-meta">
                <span class="project-info">Progress: ${progress}%</span>
                <span class="project-info">Started: ${formatDate(project.startDate)}</span>
            </div>
        </div>
    `;
}

// Switch Tab
app.switchTab = function(tabName) {
    // Update tab buttons
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.classList.remove('active');
        if (btn.dataset.tab === tabName) {
            btn.classList.add('active');
        }
    });
    
    // Update tab content
    document.querySelectorAll('.tab-pane').forEach(pane => {
        pane.classList.remove('active');
    });
    document.getElementById(tabName + 'Tab').classList.add('active');
    
    // Load tab-specific data
    if (tabName === 'projects') {
        loadProjectsList();
    } else if (tabName === 'reports') {
        loadReportOptions();
    } else if (tabName === 'dashboard') {
        loadDashboardData();
    }
};

// Load Projects List
function loadProjectsList() {
    const userProjects = getUserProjects();
    const listDiv = document.getElementById('projectsList');
    
    if (userProjects.length === 0) {
        listDiv.innerHTML = '<p class="text-center text-muted">No projects found. Create your first project!</p>';
        return;
    }
    
    listDiv.innerHTML = userProjects.map(project => createProjectCard(project)).join('');
}

// Filter Projects
app.filterProjects = function() {
    const filter = document.getElementById('projectFilter').value;
    const userProjects = getUserProjects();
    let filtered = userProjects;
    
    if (filter !== 'all') {
        filtered = userProjects.filter(p => {
            if (filter === 'active') return p.status === 'Active';
            if (filter === 'completed') return p.status === 'Completed';
            if (filter === 'on-hold') return p.status === 'On Hold';
            return true;
        });
    }
    
    const listDiv = document.getElementById('projectsList');
    if (filtered.length === 0) {
        listDiv.innerHTML = '<p class="text-center text-muted">No projects found with selected filter.</p>';
    } else {
        listDiv.innerHTML = filtered.map(project => createProjectCard(project)).join('');
    }
};

// Show New Project Form
app.showNewProject = function() {
    // Reset form
    document.getElementById('newProjectForm').reset();
    
    // Set today's date as default
    document.getElementById('startDate').value = new Date().toISOString().split('T')[0];
    
    // Show modal
    document.getElementById('newProjectModal').classList.add('show');
};

// Create Project
app.createProject = function() {
    const name = document.getElementById('projectName').value.trim();
    const location = document.getElementById('projectLocation').value.trim();
    const installationType = document.getElementById('installationType').value;
    const product = document.getElementById('projectProduct').value.trim();
    const salesPerson = document.getElementById('salesPerson').value.trim();
    const installerName = document.getElementById('installerName').value.trim();
    const startDate = document.getElementById('startDate').value;
    const completionDate = document.getElementById('completionDate').value;
    const manpower = document.getElementById('manpower').value;
    const executionPerson = document.getElementById('executionPerson').value.trim();
    
    // Validation
    if (!name || !location || !startDate) {
        showToast('Please fill all required fields', 'error');
        return;
    }
    
    // Create project object
    const project = {
        id: 'PRJ' + Date.now(),
        name: name,
        location: location,
        installationType: installationType,
        product: product,
        salesPerson: salesPerson,
        installerName: installerName,
        startDate: startDate,
        completionDate: completionDate,
        manpower: manpower || 0,
        executionPerson: executionPerson,
        status: 'Active',
        progress: 0,
        userId: app.currentUser.id,
        userName: app.currentUser.name,
        company: app.currentUser.company,
        createdAt: new Date().toISOString(),
        updates: []
    };
    
    // Add to projects array
    app.projects.push(project);
    saveDataToStorage();
    
    // Close modal
    app.closeModal('newProjectModal');
    
    // Refresh dashboard
    loadDashboardData();
    
    // Show success message
    showToast('Project created successfully!', 'success');
    
    // If on projects tab, refresh list
    if (document.getElementById('projectsTab').classList.contains('active')) {
        loadProjectsList();
    }
};

// Open Project for Update
app.openProject = function(projectId) {
    app.currentProject = app.projects.find(p => p.id === projectId);
    
    if (!app.currentProject) {
        showToast('Project not found', 'error');
        return;
    }
    
    // Open update modal
    app.quickUpdate(projectId);
};

// Quick Update
app.quickUpdate = function(projectId = null) {
    if (projectId) {
        app.currentProject = app.projects.find(p => p.id === projectId);
    } else {
        // Get first active project
        const userProjects = getUserProjects();
        const activeProject = userProjects.find(p => p.status === 'Active');
        
        if (!activeProject) {
            showToast('No active projects found', 'warning');
            app.showNewProject();
            return;
        }
        
        app.currentProject = activeProject;
    }
    
    // Update modal title
    document.getElementById('updateProjectTitle').textContent = 
        `Daily Update - ${app.currentProject.name}`;
    
    // Set current date
    document.getElementById('updateDate').textContent = 
        new Date().toLocaleDateString('en-IN', { 
            weekday: 'long', 
            year: 'numeric', 
            month: 'long', 
            day: 'numeric' 
        });
    
    // Set current progress
    const currentProgress = app.currentProject.progress || 0;
    document.getElementById('progressRange').value = currentProgress;
    document.getElementById('progressValue').value = currentProgress;
    document.getElementById('progressPreview').style.width = currentProgress + '%';
    
    // Clear form
    document.getElementById('workDescription').value = '';
    document.getElementById('issues').value = '';
    document.getElementById('tomorrowPlan').value = '';
    document.getElementById('siteStatus').value = app.currentProject.status || 'Active';
    document.getElementById('photoPreview').innerHTML = '';
    app.uploadedPhotos = [];
    
    // Show modal
    document.getElementById('updateModal').classList.add('show');
};

// Update Progress Value
app.updateProgressValue = function(value) {
    document.getElementById('progressValue').value = value;
    document.getElementById('progressPreview').style.width = value + '%';
};

// Update Progress Range
app.updateProgressRange = function(value) {
    if (value > 100) value = 100;
    if (value < 0) value = 0;
    document.getElementById('progressRange').value = value;
    document.getElementById('progressPreview').style.width = value + '%';
};

// Handle Photo Upload
app.handlePhotoUpload = function(event) {
    const files = event.target.files;
    const preview = document.getElementById('photoPreview');
    
    // Limit to 5 photos
    if (files.length > 5) {
        showToast('Maximum 5 photos allowed', 'warning');
        return;
    }
    
    // Clear previous photos
    preview.innerHTML = '';
    app.uploadedPhotos = [];
    
    // Process each file
    Array.from(files).forEach((file, index) => {
        if (file.size > 5 * 1024 * 1024) {
            showToast(`Photo ${index + 1} exceeds 5MB limit`, 'error');
            return;
        }
        
        const reader = new FileReader();
        reader.onload = function(e) {
            const photoData = e.target.result;
            app.uploadedPhotos.push(photoData);
            
            // Create preview
            const photoItem = document.createElement('div');
            photoItem.className = 'photo-item';
            photoItem.innerHTML = `
                <img src="${photoData}" alt="Photo ${index + 1}">
                <button class="photo-remove" onclick="app.removePhoto(${index})">×</button>
            `;
            preview.appendChild(photoItem);
        };
        reader.readAsDataURL(file);
    });
};

// Remove Photo
app.removePhoto = function(index) {
    app.uploadedPhotos.splice(index, 1);
    app.refreshPhotoPreview();
};

// Refresh Photo Preview
app.refreshPhotoPreview = function() {
    const preview = document.getElementById('photoPreview');
    preview.innerHTML = '';
    
    app.uploadedPhotos.forEach((photo, index) => {
        const photoItem = document.createElement('div');
        photoItem.className = 'photo-item';
        photoItem.innerHTML = `
            <img src="${photo}" alt="Photo ${index + 1}">
            <button class="photo-remove" onclick="app.removePhoto(${index})">×</button>
        `;
        preview.appendChild(photoItem);
    });
};

// Save Update
app.saveUpdate = function() {
    const progress = document.getElementById('progressValue').value;
    const workDescription = document.getElementById('workDescription').value.trim();
    const issues = document.getElementById('issues').value.trim();
    const tomorrowPlan = document.getElementById('tomorrowPlan').value.trim();
    const siteStatus = document.getElementById('siteStatus').value;
    
    // Validation
    if (!workDescription) {
        showToast('Please enter work description', 'error');
        return;
    }
    
    // Create update object
    const update = {
        date: new Date().toISOString(),
        progress: parseInt(progress),
        workDescription: workDescription,
        issues: issues,
        tomorrowPlan: tomorrowPlan,
        photos: [...app.uploadedPhotos],
        updatedBy: app.currentUser.name
    };
    
    // Find project and update
    const projectIndex = app.projects.findIndex(p => p.id === app.currentProject.id);
    if (projectIndex !== -1) {
        app.projects[projectIndex].progress = parseInt(progress);
        app.projects[projectIndex].status = siteStatus;
        app.projects[projectIndex].lastUpdate = new Date().toISOString();
        
        if (!app.projects[projectIndex].updates) {
            app.projects[projectIndex].updates = [];
        }
        app.projects[projectIndex].updates.push(update);
        
        // Save to storage
        saveDataToStorage();
        
        // Close modal
        app.closeModal('updateModal');
        
        // Refresh dashboard
        loadDashboardData();
        
        // Show success message
        showToast('Update saved successfully!', 'success');
        
        // Clear photos
        app.uploadedPhotos = [];
    }
};

// Check Pending Updates
function checkPendingUpdates() {
    const today = new Date().toDateString();
    const userProjects = getUserProjects();
    
    const pending = userProjects.filter(p => {
        if (p.status !== 'Active') return false;
        
        if (!p.lastUpdate) return true;
        
        const lastUpdateDate = new Date(p.lastUpdate).toDateString();
        return lastUpdateDate !== today;
    });
    
    // Update pending count
    document.getElementById('pendingUpdates').textContent = pending.length;
    
    // Show/hide notification badge
    const badge = document.getElementById('notificationCount');
    if (pending.length > 0) {
        badge.textContent = pending.length;
        badge.style.display = 'flex';
        
        // Show alert on dashboard
        const alertDiv = document.getElementById('pendingUpdatesAlert');
        if (alertDiv) {
            alertDiv.style.display = 'block';
            const listDiv = document.getElementById('pendingProjectsList');
            listDiv.innerHTML = pending.map(p => `
                <div class="alert alert-warning" onclick="app.openProject('${p.id}')" style="cursor: pointer;">
                    <strong>${p.name}</strong> - Click to update
                </div>
            `).join('');
        }
    } else {
        badge.style.display = 'none';
        const alertDiv = document.getElementById('pendingUpdatesAlert');
        if (alertDiv) {
            alertDiv.style.display = 'none';
        }
    }
    
    return pending.length;
}

// Update Pending Count
function updatePendingCount() {
    const count = checkPendingUpdates();
    document.getElementById('pendingUpdates').textContent = count;
}

// Setup Daily Reminder
function setupDailyReminder() {
    const reminderTime = localStorage.getItem('reminderTime') || '10:00';
    document.getElementById('reminderTime').value = reminderTime;
    
    // Check every minute if it's reminder time
    setInterval(() => {
        const now = new Date();
        const currentTime = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
        
        if (currentTime === reminderTime) {
            const pendingCount = checkPendingUpdates();
            if (pendingCount > 0) {
                showToast(`Reminder: You have ${pendingCount} projects pending update!`, 'warning');
            }
        }
    }, 60000); // Check every minute
}

// Save Reminder Settings
app.saveReminderSettings = function() {
    const time = document.getElementById('reminderTime').value;
    localStorage.setItem('reminderTime', time);
    showToast('Reminder settings saved', 'success');
};

// Load Report Options
function loadReportOptions() {
    const userProjects = getUserProjects();
    const select = document.getElementById('reportProject');
    
    select.innerHTML = '<option value="all">All Projects</option>';
    userProjects.forEach(project => {
        select.innerHTML += `<option value="${project.id}">${project.name}</option>`;
    });
    
    // Load progress chart
    loadProgressChart();
}

// Load Progress Chart
function loadProgressChart() {
    const userProjects = getUserProjects();
    const chartDiv = document.getElementById('progressChart');
    
    if (userProjects.length === 0) {
        chartDiv.innerHTML = '<p class="text-center text-muted">No projects to display</p>';
        return;
    }
    
    chartDiv.innerHTML = userProjects.map(project => {
        const progress = project.progress || 0;
        return `
            <div class="mb-20">
                <div style="display: flex; justify-content: space-between; margin-bottom: 5px;">
                    <span style="font-weight: 500;">${project.name}</span>
                    <span>${progress}%</span>
                </div>
                <div class="progress-bar">
                    <div class="progress-fill" style="width: ${progress}%"></div>
                </div>
            </div>
        `;
    }).join('');
}

// Generate Report
app.generateReport = function() {
    const projectId = document.getElementById('reportProject').value;
    const reportType = document.getElementById('reportType').value;
    
    let projects = [];
    if (projectId === 'all') {
        projects = getUserProjects();
    } else {
        const project = app.projects.find(p => p.id === projectId);
        if (project) projects = [project];
    }
    
    if (projects.length === 0) {
        showToast('No projects found', 'error');
        return;
    }
    
    // Generate report content
    let report = `SCHEPPER SITE PROGRESS REPORT\n`;
    report += `Company: ${app.currentUser.company}\n`;
    report += `Generated by: ${app.currentUser.name}\n`;
    report += `Date: ${new Date().toLocaleString('en-IN')}\n`;
    report += `Report Type: ${reportType.toUpperCase()}\n`;
    report += `${'='.repeat(50)}\n\n`;
    
    projects.forEach(project => {
        report += `PROJECT: ${project.name}\n`;
        report += `Location: ${project.location}\n`;
        report += `Type: ${project.installationType}\n`;
        report += `Status: ${project.status}\n`;
        report += `Progress: ${project.progress || 0}%\n`;
        report += `Start Date: ${formatDate(project.startDate)}\n`;
        report += `Expected Completion: ${formatDate(project.completionDate) || 'TBD'}\n`;
        
        if (project.updates && project.updates.length > 0) {
            report += `\nRECENT UPDATES:\n`;
            
            // Get updates based on report type
            let updates = [...project.updates];
            if (reportType === 'daily') {
                const today = new Date().toDateString();
                updates = updates.filter(u => new Date(u.date).toDateString() === today);
            } else if (reportType === 'weekly') {
                const weekAgo = new Date();
                weekAgo.setDate(weekAgo.getDate() - 7);
                updates = updates.filter(u => new Date(u.date) >= weekAgo);
            } else if (reportType === 'monthly') {
                const monthAgo = new Date();
                monthAgo.setMonth(monthAgo.getMonth() - 1);
                updates = updates.filter(u => new Date(u.date) >= monthAgo);
            }
            
            updates.slice(-5).forEach(update => {
                report += `\n  Date: ${formatDate(update.date)}\n`;
                report += `  Progress: ${update.progress}%\n`;
                report += `  Work: ${update.workDescription}\n`;
                if (update.issues) {
                    report += `  Issues: ${update.issues}\n`;
                }
                if (update.tomorrowPlan) {
                    report += `  Next Plan: ${update.tomorrowPlan}\n`;
                }
                if (update.photos && update.photos.length > 0) {
                    report += `  Photos: ${update.photos.length} attached\n`;
                }
            });
        } else {
            report += `\nNo updates available\n`;
        }
        
        report += `\n${'='.repeat(50)}\n\n`;
    });
    
    // Save report for sharing
    app.currentReport = report;
    
    // Show report preview
    document.getElementById('reportPreview').textContent = report;
    document.getElementById('reportModal').classList.add('show');
};

// Generate Quick Report
app.generateQuickReport = function() {
    const userProjects = getUserProjects();
    const activeProjects = userProjects.filter(p => p.status === 'Active');
    
    if (activeProjects.length === 0) {
        showToast('No active projects found', 'warning');
        return;
    }
    
    // Generate summary report
    let report = `QUICK STATUS REPORT\n`;
    report += `Date: ${new Date().toLocaleDateString('en-IN')}\n`;
    report += `${'='.repeat(30)}\n\n`;
    
    activeProjects.forEach(project => {
        report += `${project.name}\n`;
        report += `Progress: ${project.progress || 0}%\n`;
        report += `Status: ${project.status}\n\n`;
    });
    
    app.currentReport = report;
    showToast('Quick report generated', 'success');
    
    // Show options to share
    if (confirm('Share this report via WhatsApp?')) {
        app.shareReportWhatsApp();
    }
};

// Share Report via WhatsApp
app.shareReportWhatsApp = function() {
    if (!app.currentReport) {
        showToast('No report to share', 'error');
        return;
    }
    
    const text = encodeURIComponent(app.currentReport);
    const url = `https://wa.me/?text=${text}`;
    window.open(url, '_blank');
    
    showToast('Opening WhatsApp...', 'success');
};

// Share Report via Email
app.shareReportEmail = function() {
    if (!app.currentReport) {
        showToast('No report to share', 'error');
        return;
    }
    
    const subject = encodeURIComponent('Schepper Site Progress Report');
    const body = encodeURIComponent(app.currentReport);
    const url = `mailto:?subject=${subject}&body=${body}`;
    window.location.href = url;
    
    showToast('Opening email client...', 'success');
};

// Share via WhatsApp (General)
app.shareViaWhatsApp = function() {
    app.generateReport();
};

// Share via Email (General)
app.shareViaEmail = function() {
    app.generateReport();
};

// Download Report
app.downloadReport = function() {
    if (!app.currentReport) {
        showToast('No report to download', 'error');
        return;
    }
    
    const blob = new Blob([app.currentReport], { type: 'text/plain' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `schepper-report-${Date.now()}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);
    
    showToast('Report downloaded', 'success');
};

// Share Report (General)
app.shareReport = function() {
    app.generateQuickReport();
};

// Load Buddy List
function loadBuddyList() {
    const select = document.getElementById('buddySelect');
    const otherUsers = app.users.filter(u => 
        u.id !== app.currentUser.id && 
        u.role === 'user'
    );
    
    select.innerHTML = '<option value="">-- Select Colleague --</option>';
    otherUsers.forEach(user => {
        select.innerHTML += `<option value="${user.id}">${user.name} (${user.email})</option>`;
    });
}

// Assign Buddy
app.assignBuddy = function() {
    const buddyId = document.getElementById('buddySelect').value;
    
    if (!buddyId) {
        showToast('Please select a colleague', 'error');
        return;
    }
    
    const buddy = app.users.find(u => u.id == buddyId);
    if (!buddy) {
        showToast('Invalid selection', 'error');
        return;
    }
    
    // Assign all user's projects to buddy
    let count = 0;
    app.projects.forEach(project => {
        if (project.userId === app.currentUser.id && project.company === app.currentUser.company) {
            project.userId = parseInt(buddyId);
            project.userName = buddy.name;
            count++;
        }
    });
    
    if (count > 0) {
        saveDataToStorage();
        showToast(`${count} project(s) assigned to ${buddy.name}`, 'success');
        loadDashboardData();
    } else {
        showToast('No projects to assign', 'warning');
    }
};

// Change Password
app.changePassword = function() {
    const currentPassword = prompt('Enter current password:');
    if (!currentPassword) return;
    
    const user = app.users.find(u => u.id === app.currentUser.id);
    if (user.password !== currentPassword) {
        showToast('Incorrect current password', 'error');
        return;
    }
    
    const newPassword = prompt('Enter new password (min 6 characters):');
    if (!newPassword || newPassword.length < 6) {
        showToast('Password must be at least 6 characters', 'error');
        return;
    }
    
    const confirmPassword = prompt('Confirm new password:');
    if (newPassword !== confirmPassword) {
        showToast('Passwords do not match', 'error');
        return;
    }
    
    // Update password
    const userIndex = app.users.findIndex(u => u.id === app.currentUser.id);
    app.users[userIndex].password = newPassword;
    saveDataToStorage();
    
    showToast('Password changed successfully', 'success');
};

// Show Forgot Password
app.showForgotPassword = function() {
    const email = prompt('Enter your email address:');
    if (!email) return;
    
    const user = app.users.find(u => u.email === email.toLowerCase());
    if (!user) {
        showToast('Email not found', 'error');
        return;
    }
    
    // In real app, would send email
    showToast('Password reset instructions sent to your email', 'success');
    alert('Default password is: Schepper@1234');
};

// Show Notifications
app.showNotifications = function() {
    const pending = checkPendingUpdates();
    if (pending > 0) {
        alert(`You have ${pending} projects pending today's update!`);
    } else {
        showToast('No new notifications', 'success');
    }
};

// Upload Logo
app.uploadLogo = function() {
    document.getElementById('logoInput').click();
};

// Handle Logo Upload
function handleLogoUpload(event) {
    const file = event.target.files[0];
    if (!file) return;
    
    if (file.size > 2 * 1024 * 1024) {
        showToast('Logo size must be less than 2MB', 'error');
        return;
    }
    
    const reader = new FileReader();
    reader.onload = function(e) {
        const logoData = e.target.result;
        
        // Update logo displays
        document.getElementById('companyLogo').src = logoData;
        document.getElementById('companyLogo').style.display = 'block';
        document.getElementById('logoPlaceholder').style.display = 'none';
        
        const navLogo = document.getElementById('navLogo');
        if (navLogo) {
            navLogo.src = logoData;
            navLogo.style.display = 'block';
        }
        
        // Save to storage
        localStorage.setItem('schepperLogo', logoData);
        
        showToast('Logo uploaded successfully', 'success');
    };
    reader.readAsDataURL(file);
}

// Logout
app.logout = function() {
    if (!confirm('Are you sure you want to logout?')) return;
    
    app.currentUser = null;
    app.currentProject = null;
    localStorage.removeItem('schepperCurrentUser');
    
    // Hide dashboard, show login
    document.getElementById('mainDashboard').style.display = 'none';
    document.getElementById('loginScreen').style.display = 'block';
    
    // Clear login form
    document.getElementById('loginCompany').value = '';
    document.getElementById('loginEmail').value = '';
    document.getElementById('loginPassword').value = '';
    
    showToast('Logged out successfully', 'success');
};

// Close Modal
app.closeModal = function(modalId) {
    document.getElementById(modalId).classList.remove('show');
};

// Show Alert
function showAlert(containerId, message, type) {
    const container = document.getElementById(containerId);
    container.innerHTML = `
        <div class="alert alert-${type}">
            ${message}
        </div>
    `;
    
    // Auto-hide after 5 seconds
    setTimeout(() => {
        container.innerHTML = '';
    }, 5000);
}

// Show Toast Notification
function showToast(message, type = 'success') {
    const toast = document.getElementById('toast');
    toast.textContent = message;
    toast.className = `toast ${type} show`;
    
    // Hide after 3 seconds
    setTimeout(() => {
        toast.classList.remove('show');
    }, 3000);
}

// Format Date
function formatDate(dateString) {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-IN', { 
        day: '2-digit', 
        month: 'short', 
        year: 'numeric' 
    });
}

// Auto-save every 30 seconds
setInterval(() => {
    if (app.currentUser) {
        saveDataToStorage();
    }
}, 30000);

// Check for updates every 5 minutes
setInterval(() => {
    if (app.currentUser) {
        checkPendingUpdates();
    }
}, 300000);