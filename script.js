// ============================================
// Fitness & Health Tracker Dashboard
// Main JavaScript File
// ============================================

// ============================================
// Data Storage & Management
// ============================================

/**
 * Storage Keys
 */
const STORAGE_KEYS = {
    WORKOUTS: 'fitness_workouts',
    MEALS: 'fitness_meals',
    WATER: 'fitness_water',
    NOTES: 'fitness_notes',
    THEME: 'fitness_theme'
};

/**
 * Get today's date string (YYYY-MM-DD)
 */
function getTodayDate() {
    const today = new Date();
    return today.toISOString().split('T')[0];
}

/**
 * Get current week dates (last 7 days)
 */
function getWeekDates() {
    const dates = [];
    for (let i = 6; i >= 0; i--) {
        const date = new Date();
        date.setDate(date.getDate() - i);
        dates.push(date.toISOString().split('T')[0]);
    }
    return dates;
}

/**
 * LocalStorage Helper Functions
 */
const Storage = {
    // Get data from localStorage
    get(key) {
        try {
            const data = localStorage.getItem(key);
            return data ? JSON.parse(data) : null;
        } catch (error) {
            console.error(`Error reading from localStorage (${key}):`, error);
            return null;
        }
    },

    // Save data to localStorage
    set(key, value) {
        try {
            localStorage.setItem(key, JSON.stringify(value));
        } catch (error) {
            console.error(`Error writing to localStorage (${key}):`, error);
        }
    },

    // Get data for a specific date
    getByDate(key, date) {
        const allData = this.get(key) || {};
        return allData[date] || [];
    },

    // Save data for a specific date
    saveByDate(key, date, data) {
        const allData = this.get(key) || {};
        allData[date] = data;
        this.set(key, allData);
    },

    // Add item to date-specific data
    addItem(key, date, item) {
        const items = this.getByDate(key, date);
        const newItem = {
            id: Date.now().toString(),
            ...item,
            date: date
        };
        items.push(newItem);
        this.saveByDate(key, date, items);
        return newItem;
    },

    // Delete item from date-specific data
    deleteItem(key, date, itemId) {
        const items = this.getByDate(key, date);
        const filtered = items.filter(item => item.id !== itemId);
        this.saveByDate(key, date, filtered);
    }
};

// ============================================
// Theme Management
// ============================================

/**
 * Initialize theme from localStorage
 */
function initTheme() {
    const savedTheme = Storage.get(STORAGE_KEYS.THEME) || 'light';
    document.documentElement.setAttribute('data-theme', savedTheme);
    updateThemeToggle(savedTheme);
}

/**
 * Toggle between light and dark theme
 */
function toggleTheme() {
    const currentTheme = document.documentElement.getAttribute('data-theme');
    const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', newTheme);
    Storage.set(STORAGE_KEYS.THEME, newTheme);
    updateThemeToggle(newTheme);
}

/**
 * Update theme toggle button text/icon
 */
function updateThemeToggle(theme) {
    const toggleBtn = document.getElementById('themeToggle');
    if (toggleBtn) {
        toggleBtn.innerHTML = theme === 'dark' 
            ? '<i class="fas fa-sun"></i> Light Mode'
            : '<i class="fas fa-moon"></i> Dark Mode';
    }
}

// ============================================
// Navigation & UI Management
// ============================================

/**
 * Show a specific section and hide others
 */
function showSection(sectionId) {
    // Hide all sections
    document.querySelectorAll('.section').forEach(section => {
        section.classList.remove('active');
    });

    // Show selected section
    const targetSection = document.getElementById(sectionId);
    if (targetSection) {
        targetSection.classList.add('active');
    }

    // Update navigation
    document.querySelectorAll('.nav-item').forEach(item => {
        item.classList.remove('active');
        if (item.getAttribute('data-section') === sectionId) {
            item.classList.add('active');
        }
    });

    // Close sidebar on mobile
    if (window.innerWidth <= 1024) {
        document.getElementById('sidebar').classList.remove('active');
    }

    // Update charts/data when switching sections
    if (sectionId === 'progress') {
        updateProgressChart();
    }
    if (sectionId === 'dashboard') {
        updateDashboardStats();
    }
}

/**
 * Initialize navigation
 */
function initNavigation() {
    // Sidebar navigation items
    document.querySelectorAll('.nav-item').forEach(item => {
        item.addEventListener('click', (e) => {
            e.preventDefault();
            const sectionId = item.getAttribute('data-section');
            showSection(sectionId);
        });
    });

    // Menu toggle for mobile
    const menuToggle = document.getElementById('menuToggle');
    const closeSidebar = document.getElementById('closeSidebar');
    const sidebar = document.getElementById('sidebar');

    if (menuToggle) {
        menuToggle.addEventListener('click', () => {
            sidebar.classList.add('active');
        });
    }

    if (closeSidebar) {
        closeSidebar.addEventListener('click', () => {
            sidebar.classList.remove('active');
        });
    }

    // Close sidebar when clicking outside on mobile
    document.addEventListener('click', (e) => {
        if (window.innerWidth <= 1024) {
            if (!sidebar.contains(e.target) && !menuToggle.contains(e.target)) {
                sidebar.classList.remove('active');
            }
        }
    });
}

/**
 * Update date display in header
 */
function updateDateDisplay() {
    const dateDisplay = document.getElementById('dateDisplay');
    if (dateDisplay) {
        const today = new Date();
        const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
        dateDisplay.textContent = today.toLocaleDateString('en-US', options);
    }
}

// ============================================
// Workout Management
// ============================================

/**
 * Initialize workout form
 */
function initWorkoutForm() {
    const form = document.getElementById('workoutForm');
    if (!form) return;

    form.addEventListener('submit', (e) => {
        e.preventDefault();
        
        const name = document.getElementById('workoutName').value.trim();
        const duration = parseInt(document.getElementById('workoutDuration').value);
        const calories = parseInt(document.getElementById('workoutCalories').value);

        // Validation
        if (!validateWorkoutForm(name, duration, calories)) {
            return;
        }

        // Clear errors
        clearErrors(['workoutNameError', 'workoutDurationError', 'workoutCaloriesError']);

        // Save workout
        const today = getTodayDate();
        Storage.addItem(STORAGE_KEYS.WORKOUTS, today, {
            name,
            duration,
            calories
        });

        // Reset form
        form.reset();

        // Update UI
        renderWorkouts();
        updateDashboardStats();
    });
}

/**
 * Validate workout form
 */
function validateWorkoutForm(name, duration, calories) {
    let isValid = true;

    if (!name || name.length < 2) {
        showError('workoutNameError', 'Workout name must be at least 2 characters');
        isValid = false;
    }

    if (!duration || duration < 1) {
        showError('workoutDurationError', 'Duration must be at least 1 minute');
        isValid = false;
    }

    if (calories === null || calories < 0) {
        showError('workoutCaloriesError', 'Calories must be 0 or greater');
        isValid = false;
    }

    return isValid;
}

/**
 * Render workouts list
 */
function renderWorkouts() {
    const container = document.getElementById('workoutsList');
    if (!container) return;

    const today = getTodayDate();
    const workouts = Storage.getByDate(STORAGE_KEYS.WORKOUTS, today);

    if (workouts.length === 0) {
        container.innerHTML = '<p class="empty-state">No workouts logged today. Start your fitness journey!</p>';
        return;
    }

    container.innerHTML = workouts.map(workout => `
        <div class="workout-item">
            <div class="item-info">
                <h4>${escapeHtml(workout.name)}</h4>
                <p>Duration: ${workout.duration} min | Calories: ${workout.calories} kcal</p>
            </div>
            <div class="item-actions">
                <button class="btn-icon delete" onclick="deleteWorkout('${workout.id}')" title="Delete">
                    <i class="fas fa-trash"></i>
                </button>
            </div>
        </div>
    `).join('');
}

/**
 * Delete workout
 */
function deleteWorkout(workoutId) {
    if (confirm('Are you sure you want to delete this workout?')) {
        const today = getTodayDate();
        Storage.deleteItem(STORAGE_KEYS.WORKOUTS, today, workoutId);
        renderWorkouts();
        updateDashboardStats();
    }
}

// ============================================
// Meal/Calorie Management
// ============================================

/**
 * Initialize meal form
 */
function initMealForm() {
    const form = document.getElementById('mealForm');
    if (!form) return;

    form.addEventListener('submit', (e) => {
        e.preventDefault();
        
        const name = document.getElementById('mealName').value.trim();
        const calories = parseInt(document.getElementById('mealCalories').value);
        const time = document.getElementById('mealTime').value;

        // Validation
        if (!validateMealForm(name, calories, time)) {
            return;
        }

        // Clear errors
        clearErrors(['mealNameError', 'mealCaloriesError', 'mealTimeError']);

        // Save meal
        const today = getTodayDate();
        Storage.addItem(STORAGE_KEYS.MEALS, today, {
            name,
            calories,
            time
        });

        // Reset form
        form.reset();

        // Update UI
        renderMeals();
        updateDashboardStats();
    });
}

/**
 * Validate meal form
 */
function validateMealForm(name, calories, time) {
    let isValid = true;

    if (!name || name.length < 2) {
        showError('mealNameError', 'Meal name must be at least 2 characters');
        isValid = false;
    }

    if (calories === null || calories < 0) {
        showError('mealCaloriesError', 'Calories must be 0 or greater');
        isValid = false;
    }

    if (!time) {
        showError('mealTimeError', 'Please select a meal time');
        isValid = false;
    }

    return isValid;
}

/**
 * Render meals list
 */
function renderMeals() {
    const container = document.getElementById('mealsList');
    if (!container) return;

    const today = getTodayDate();
    const meals = Storage.getByDate(STORAGE_KEYS.MEALS, today);

    if (meals.length === 0) {
        container.innerHTML = '<p class="empty-state">No meals logged today. Track your nutrition!</p>';
        return;
    }

    container.innerHTML = meals.map(meal => `
        <div class="meal-item">
            <div class="item-info">
                <h4>${escapeHtml(meal.name)}</h4>
                <p>${meal.time} | ${meal.calories} kcal</p>
            </div>
            <div class="item-actions">
                <button class="btn-icon delete" onclick="deleteMeal('${meal.id}')" title="Delete">
                    <i class="fas fa-trash"></i>
                </button>
            </div>
        </div>
    `).join('');
}

/**
 * Delete meal
 */
function deleteMeal(mealId) {
    if (confirm('Are you sure you want to delete this meal?')) {
        const today = getTodayDate();
        Storage.deleteItem(STORAGE_KEYS.MEALS, today, mealId);
        renderMeals();
        updateDashboardStats();
    }
}

// ============================================
// Water Intake Management
// ============================================

/**
 * Initialize water tracker
 */
function initWaterTracker() {
    renderWaterProgress();
    renderWaterHistory();
}

/**
 * Add water intake
 */
function addWater(glasses) {
    const today = getTodayDate();
    const currentData = Storage.get(STORAGE_KEYS.WATER) || {};
    const todayIntake = currentData[today] || { total: 0, entries: [] };

    todayIntake.total += glasses;
    todayIntake.entries.push({
        id: Date.now().toString(),
        glasses: glasses,
        time: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })
    });

    currentData[today] = todayIntake;
    Storage.set(STORAGE_KEYS.WATER, currentData);

    renderWaterProgress();
    renderWaterHistory();
    updateDashboardStats();
}

/**
 * Reset water intake
 */
function resetWater() {
    if (confirm('Reset today\'s water intake?')) {
        const today = getTodayDate();
        const currentData = Storage.get(STORAGE_KEYS.WATER) || {};
        currentData[today] = { total: 0, entries: [] };
        Storage.set(STORAGE_KEYS.WATER, currentData);
        renderWaterProgress();
        renderWaterHistory();
        updateDashboardStats();
    }
}

/**
 * Render water progress circle
 */
function renderWaterProgress() {
    const canvas = document.getElementById('waterProgressCanvas');
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    const centerX = canvas.width / 2;
    const centerY = canvas.height / 2;
    const radius = 80;
    const lineWidth = 15;

    const today = getTodayDate();
    const waterData = Storage.get(STORAGE_KEYS.WATER) || {};
    const todayIntake = waterData[today] || { total: 0 };
    const currentGlasses = todayIntake.total;
    const targetGlasses = 8;
    const percentage = Math.min((currentGlasses / targetGlasses) * 100, 100);

    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Draw background circle
    ctx.beginPath();
    ctx.arc(centerX, centerY, radius, 0, 2 * Math.PI);
    ctx.strokeStyle = getComputedStyle(document.documentElement).getPropertyValue('--bg-secondary');
    ctx.lineWidth = lineWidth;
    ctx.stroke();

    // Draw progress circle
    ctx.beginPath();
    ctx.arc(centerX, centerY, radius, -Math.PI / 2, (-Math.PI / 2) + (2 * Math.PI * percentage / 100));
    ctx.strokeStyle = '#2196F3';
    ctx.lineWidth = lineWidth;
    ctx.lineCap = 'round';
    ctx.stroke();

    // Update text
    document.getElementById('waterProgressPercent').textContent = Math.round(percentage) + '%';
    document.getElementById('waterProgressGlasses').textContent = `${currentGlasses} / ${targetGlasses}`;
}

/**
 * Render water history
 */
function renderWaterHistory() {
    const container = document.getElementById('waterHistoryList');
    if (!container) return;

    const today = getTodayDate();
    const waterData = Storage.get(STORAGE_KEYS.WATER) || {};
    const todayIntake = waterData[today] || { total: 0, entries: [] };

    if (todayIntake.entries.length === 0) {
        container.innerHTML = '<p class="empty-state" style="padding: 1rem;">No water logged today</p>';
        return;
    }

    container.innerHTML = todayIntake.entries.slice().reverse().map(entry => `
        <div class="water-history-item">
            <span><i class="fas fa-tint"></i> ${entry.glasses} glass${entry.glasses > 1 ? 'es' : ''}</span>
            <span>${entry.time}</span>
        </div>
    `).join('');
}

// ============================================
// Notes Management
// ============================================

/**
 * Initialize notes form
 */
function initNotesForm() {
    const form = document.getElementById('noteForm');
    if (!form) return;

    form.addEventListener('submit', (e) => {
        e.preventDefault();
        
        const title = document.getElementById('noteTitle').value.trim();
        const content = document.getElementById('noteContent').value.trim();

        // Validation
        if (!validateNoteForm(title, content)) {
            return;
        }

        // Clear errors
        clearErrors(['noteTitleError', 'noteContentError']);

        // Save note
        const today = getTodayDate();
        Storage.addItem(STORAGE_KEYS.NOTES, today, {
            title,
            content
        });

        // Reset form
        form.reset();

        // Update UI
        renderNotes();
    });
}

/**
 * Validate note form
 */
function validateNoteForm(title, content) {
    let isValid = true;

    if (!title || title.length < 2) {
        showError('noteTitleError', 'Title must be at least 2 characters');
        isValid = false;
    }

    if (!content || content.length < 3) {
        showError('noteContentError', 'Content must be at least 3 characters');
        isValid = false;
    }

    return isValid;
}

/**
 * Render notes list
 */
function renderNotes() {
    const container = document.getElementById('notesList');
    if (!container) return;

    const today = getTodayDate();
    const notes = Storage.getByDate(STORAGE_KEYS.NOTES, today);

    if (notes.length === 0) {
        container.innerHTML = '<p class="empty-state">No notes yet. Add your first note!</p>';
        return;
    }

    container.innerHTML = notes.slice().reverse().map(note => `
        <div class="note-item">
            <div class="item-info">
                <h4>${escapeHtml(note.title)}</h4>
                <p>${escapeHtml(note.content)}</p>
            </div>
            <div class="item-actions">
                <button class="btn-icon delete" onclick="deleteNote('${note.id}')" title="Delete">
                    <i class="fas fa-trash"></i>
                </button>
            </div>
        </div>
    `).join('');
}

/**
 * Delete note
 */
function deleteNote(noteId) {
    if (confirm('Are you sure you want to delete this note?')) {
        const today = getTodayDate();
        Storage.deleteItem(STORAGE_KEYS.NOTES, today, noteId);
        renderNotes();
    }
}

// ============================================
// Dashboard Stats
// ============================================

/**
 * Update dashboard statistics
 */
function updateDashboardStats() {
    const today = getTodayDate();

    // Calculate total calories consumed
    const meals = Storage.getByDate(STORAGE_KEYS.MEALS, today);
    const totalCalories = meals.reduce((sum, meal) => sum + meal.calories, 0);
    document.getElementById('totalCalories').textContent = totalCalories;

    // Calculate total water
    const waterData = Storage.get(STORAGE_KEYS.WATER) || {};
    const todayWater = waterData[today] || { total: 0 };
    document.getElementById('totalWater').textContent = todayWater.total;

    // Calculate total workouts
    const workouts = Storage.getByDate(STORAGE_KEYS.WORKOUTS, today);
    document.getElementById('totalWorkouts').textContent = workouts.length;

    // Calculate total minutes
    const totalMinutes = workouts.reduce((sum, workout) => sum + workout.duration, 0);
    document.getElementById('totalMinutes').textContent = totalMinutes;
}

// ============================================
// Progress Chart
// ============================================

/**
 * Update weekly progress chart
 */
function updateProgressChart() {
    const canvas = document.getElementById('progressChart');
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    const weekDates = getWeekDates();
    const padding = 60;
    const chartWidth = canvas.width - (padding * 2);
    const chartHeight = canvas.height - (padding * 2);
    const barWidth = chartWidth / (weekDates.length * 3 + 2);

    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Get data for the week
    const weekData = weekDates.map(date => {
        const meals = Storage.getByDate(STORAGE_KEYS.MEALS, date);
        const workouts = Storage.getByDate(STORAGE_KEYS.WORKOUTS, date);
        const waterData = Storage.get(STORAGE_KEYS.WATER) || {};
        const water = waterData[date] || { total: 0 };

        return {
            date,
            caloriesConsumed: meals.reduce((sum, meal) => sum + meal.calories, 0),
            caloriesBurned: workouts.reduce((sum, workout) => sum + workout.calories, 0),
            water: water.total
        };
    });

    // Find max values for scaling
    const maxCalories = Math.max(
        ...weekData.map(d => Math.max(d.caloriesConsumed, d.caloriesBurned)),
        100
    );
    const maxWater = Math.max(...weekData.map(d => d.water), 8);

    // Draw grid lines
    ctx.strokeStyle = getComputedStyle(document.documentElement).getPropertyValue('--border-color');
    ctx.lineWidth = 1;
    for (let i = 0; i <= 5; i++) {
        const y = padding + (chartHeight / 5) * i;
        ctx.beginPath();
        ctx.moveTo(padding, y);
        ctx.lineTo(canvas.width - padding, y);
        ctx.stroke();
    }

    // Draw bars
    weekData.forEach((data, index) => {
        const x = padding + (index * barWidth * 3) + barWidth;
        const baseY = padding + chartHeight;

        // Calories Consumed (Green)
        const caloriesConsumedHeight = (data.caloriesConsumed / maxCalories) * chartHeight;
        ctx.fillStyle = '#4CAF50';
        ctx.fillRect(x, baseY - caloriesConsumedHeight, barWidth, caloriesConsumedHeight);

        // Calories Burned (Red)
        const caloriesBurnedHeight = (data.caloriesBurned / maxCalories) * chartHeight;
        ctx.fillStyle = '#FF5722';
        ctx.fillRect(x + barWidth, baseY - caloriesBurnedHeight, barWidth, caloriesBurnedHeight);

        // Water Intake (Blue) - scaled to fit
        const waterHeight = (data.water / maxWater) * chartHeight;
        ctx.fillStyle = '#2196F3';
        ctx.fillRect(x + barWidth * 2, baseY - waterHeight, barWidth, waterHeight);

        // Date labels
        ctx.fillStyle = getComputedStyle(document.documentElement).getPropertyValue('--text-secondary');
        ctx.font = '12px sans-serif';
        ctx.textAlign = 'center';
        const dateLabel = new Date(data.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
        ctx.fillText(dateLabel, x + barWidth * 1.5, canvas.height - padding + 20);
    });

    // Y-axis labels
    ctx.fillStyle = getComputedStyle(document.documentElement).getPropertyValue('--text-secondary');
    ctx.font = '12px sans-serif';
    ctx.textAlign = 'right';
    for (let i = 0; i <= 5; i++) {
        const value = Math.round((maxCalories / 5) * (5 - i));
        const y = padding + (chartHeight / 5) * i;
        ctx.fillText(value.toString(), padding - 10, y + 4);
    }
}

// ============================================
// Utility Functions
// ============================================

/**
 * Show error message
 */
function showError(elementId, message) {
    const errorElement = document.getElementById(elementId);
    if (errorElement) {
        errorElement.textContent = message;
    }
}

/**
 * Clear error messages
 */
function clearErrors(elementIds) {
    elementIds.forEach(id => {
        const errorElement = document.getElementById(id);
        if (errorElement) {
            errorElement.textContent = '';
        }
    });
}

/**
 * Escape HTML to prevent XSS
 */
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// ============================================
// Initialize Application
// ============================================

/**
 * Initialize the entire application
 */
function initApp() {
    // Initialize theme
    initTheme();

    // Initialize navigation
    initNavigation();

    // Update date display
    updateDateDisplay();

    // Initialize forms
    initWorkoutForm();
    initMealForm();
    initNotesForm();

    // Initialize water tracker
    initWaterTracker();

    // Render initial data
    renderWorkouts();
    renderMeals();
    renderNotes();
    updateDashboardStats();
    updateProgressChart();

    // Set up theme toggle
    const themeToggle = document.getElementById('themeToggle');
    if (themeToggle) {
        themeToggle.addEventListener('click', toggleTheme);
    }

    // Update water progress on theme change
    const observer = new MutationObserver(() => {
        renderWaterProgress();
        updateProgressChart();
    });
    observer.observe(document.documentElement, {
        attributes: true,
        attributeFilter: ['data-theme']
    });

    // Handle window resize for responsive chart
    let resizeTimeout;
    window.addEventListener('resize', () => {
        clearTimeout(resizeTimeout);
        resizeTimeout = setTimeout(() => {
            updateProgressChart();
        }, 250);
    });
}

// Start the application when DOM is loaded
document.addEventListener('DOMContentLoaded', initApp);

// Make functions globally available for onclick handlers
window.showSection = showSection;
window.addWater = addWater;
window.resetWater = resetWater;
window.deleteWorkout = deleteWorkout;
window.deleteMeal = deleteMeal;
window.deleteNote = deleteNote;

