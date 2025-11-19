# Fitness & Health Tracker Dashboard

A complete, fully responsive fitness and health tracking web application built with pure HTML, CSS, and JavaScript. Features a modern glassmorphism design with dark/light mode support.

## 🎯 Features

- **Daily Workout Tracker**: Add, view, and delete workouts with duration and calories burned
- **Calorie Counter**: Log meals with calories and meal time (Breakfast, Lunch, Dinner, Snack)
- **Water Intake Tracker**: Track daily water consumption with a beautiful circular progress bar
- **Weekly Progress Chart**: Visualize your weekly progress with an interactive chart
- **Notes & Reminders**: Keep track of your fitness notes and reminders
- **Dark/Light Mode**: Toggle between themes with preference saved in localStorage
- **Fully Responsive**: Works seamlessly on mobile, tablet, and desktop devices
- **LocalStorage Persistence**: All data is saved locally in your browser

## 📁 File Structure

```
Web/
├── index.html      # Main HTML structure
├── style.css       # All styling with glassmorphism design
├── script.js       # All functionality and data management
└── README.md       # This file
```

## 🚀 How to Run Locally

### Option 1: Direct File Opening (Simplest)

1. **Download/Clone** the project files to your computer
2. **Open** `index.html` directly in your web browser
   - Double-click the file, or
   - Right-click → Open with → Your preferred browser

### Option 2: Using a Local Server (Recommended)

#### Using Python (if installed):

```bash
# Python 3
python -m http.server 8000

# Python 2
python -m SimpleHTTPServer 8000
```

Then open your browser and navigate to: `http://localhost:8000`

#### Using Node.js (if installed):

```bash
# Install http-server globally (one time)
npm install -g http-server

# Run the server
http-server

# Or specify a port
http-server -p 8000
```

Then open your browser and navigate to: `http://localhost:8080` (or your specified port)

#### Using PHP (if installed):

```bash
php -S localhost:8000
```

Then open your browser and navigate to: `http://localhost:8000`

### Option 3: Using VS Code Live Server Extension

1. Install the **Live Server** extension in VS Code
2. Right-click on `index.html`
3. Select **"Open with Live Server"**

## 📱 Browser Compatibility

- ✅ Chrome (recommended)
- ✅ Firefox
- ✅ Safari
- ✅ Edge
- ✅ Opera

## 🎨 Design Features

- **Glassmorphism UI**: Modern frosted glass effect with backdrop blur
- **Smooth Animations**: Transitions and hover effects throughout
- **Responsive Grid Layout**: Adapts to all screen sizes
- **Custom Scrollbars**: Styled scrollbars matching the theme
- **Icon Integration**: FontAwesome icons via CDN

## 💾 Data Storage

All data is stored locally in your browser using **localStorage**. This means:
- ✅ Your data persists between sessions
- ✅ No server or database required
- ✅ Works completely offline
- ⚠️ Data is browser-specific (clearing browser data will delete it)

## 🔧 Customization

### Changing Colors

Edit the CSS variables in `style.css` at the top of the file:

```css
:root {
    --accent-primary: #6366f1;  /* Change primary color */
    --accent-secondary: #8b5cf6; /* Change secondary color */
    /* ... more variables */
}
```

### Changing Water Goal

Edit the `targetGlasses` variable in `script.js`:

```javascript
const targetGlasses = 8; // Change to your preferred goal
```

## 📝 Usage Tips

1. **Dashboard**: View your daily statistics at a glance
2. **Workouts**: Log your exercises with duration and calories burned
3. **Calories**: Track your meals throughout the day
4. **Water**: Click buttons to add water intake (1 or 2 glasses)
5. **Progress**: View your weekly progress chart
6. **Notes**: Keep reminders and notes for your fitness journey

## 🐛 Troubleshooting

### Icons not showing
- Check your internet connection (FontAwesome loads from CDN)
- Ensure the CDN link in `index.html` is accessible

### Data not persisting
- Check if localStorage is enabled in your browser
- Ensure you're not using private/incognito mode (some browsers restrict localStorage)

### Chart not displaying
- Try refreshing the page
- Check browser console for any JavaScript errors

## 📄 License

This project is open source and available for personal and commercial use.

## 🙏 Credits

- **Icons**: FontAwesome (via CDN)
- **Design**: Custom glassmorphism design
- **No external frameworks**: Pure HTML, CSS, and JavaScript

---

**Enjoy tracking your fitness journey! 💪**

