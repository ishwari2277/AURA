# 👁️ Eye Tracking Toolkit - Integration Guide

## Quick Start (2 Lines of Code!)

Add these **2 lines** to any website's HTML, right before the closing `</body>` tag:

```html
<script src="https://api.gazerecorder.com/GazeCloudAPI.js"></script>
<script src="eye-tracking-toolkit.js"></script>
```

That's it! The toolkit will automatically add all eye tracking features to your website.

---

## Full Integration Example

```html
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>My Website with Eye Tracking</title>
</head>
<body>
  
  <!-- Your existing website content here -->
  <h1>Welcome to My Website</h1>
  <p>This website now has eye tracking!</p>
  
  <!-- ADD THESE 2 LINES AT THE END -->
  <script src="https://api.gazerecorder.com/GazeCloudAPI.js"></script>
  <script src="eye-tracking-toolkit.js"></script>
  
</body>
</html>
```

---

## Features Included

✅ **Auto-Scroll** - Scroll up/down by looking at top/bottom of screen  
✅ **Hover Effects** - Elements light up when you look at them  
✅ **Dwell-to-Click** - Look at something for 2 seconds to click it  
✅ **Visual Feedback** - Blue bubble shows where you're looking  
✅ **Control Panel** - Adjust all settings in real-time  
✅ **Fully Configurable** - Change scroll speed, dwell time, etc.  
✅ **Performance Optimized** - Won't slow down your website  

---

## Configuration Options

You can customize the toolkit by modifying the `CONFIG` object in `eye-tracking-toolkit.js`:

```javascript
const CONFIG = {
  // Scroll settings
  scrollZoneSize: 100,        // Scroll trigger zone size (pixels)
  scrollSpeedMultiplier: 20,  // Scroll speed multiplier
  minScrollSpeed: 3,          // Minimum scroll speed
  maxScrollSpeed: 25,         // Maximum scroll speed
  
  // Click/Dwell settings
  dwellDuration: 2000,        // Dwell time for click (milliseconds)
  hoverEnabled: true,         // Hover detection on/off
  clickEnabled: true,         // Dwell-to-click on/off
  
  // Bubble settings
  bubbleRadius: 50,           // Half of bubble size (100px / 2)
  
  // UI settings
  showControlPanel: true,     // Show/hide control panel
  controlPanelPosition: 'top-right', // 'top-right', 'top-left', 'bottom-right', 'bottom-left'
};
```

---

## Programmatic Control

You can control the toolkit via JavaScript:

```javascript
// Start eye tracking
window.EyeTrackingToolkit.start();

// Stop eye tracking
window.EyeTrackingToolkit.stop();

// Toggle hover effects
window.EyeTrackingToolkit.toggleHover();

// Toggle click functionality
window.EyeTrackingToolkit.toggleClick();

// Update dwell time (in seconds)
window.EyeTrackingToolkit.updateDwellTime(3);

// Update scroll zone size (in pixels)
window.EyeTrackingToolkit.updateScrollZone(150);

// Update scroll speed
window.EyeTrackingToolkit.updateScrollSpeed(30);

// Access configuration
console.log(window.EyeTrackingToolkit.config);
```

---

## Hide Control Panel

If you want to use eye tracking without the control panel:

1. Open `eye-tracking-toolkit.js`
2. Find the `CONFIG` object
3. Change `showControlPanel: true` to `showControlPanel: false`
4. Control everything via JavaScript API

---

## Browser Compatibility

✅ Chrome / Edge (Recommended)  
✅ Firefox  
✅ Safari  
⚠️ Requires camera permission  
⚠️ Works best in good lighting conditions  

---

## Keyboard Shortcuts

- **Spacebar**: Instant click on hovered element (when eye tracking is active)

---

## How It Works

1. **User clicks "Start Tracking"**
2. **Camera calibration** - Follow the dots with your eyes
3. **Eye tracking activated** - Blue bubble follows your gaze
4. **Look at top/bottom** - Page scrolls automatically
5. **Look at element** - Hover effect appears
6. **Dwell for 2 seconds** - Element is clicked

---

## Performance

- **Lightweight**: ~10KB minified
- **Optimized**: Throttled checks (not every frame)
- **GPU Accelerated**: Uses `transform` for smooth animations
- **No dependencies**: Only needs GazeCloudAPI

---

## Troubleshooting

### Bubble not visible
- Check if calibration completed successfully
- Ensure camera permission is granted
- Check browser console for errors

### Scrolling not working
- Look at the very top or bottom of the screen
- Adjust scroll zone size in settings
- Make sure page has scrollable content

### Clicking not working
- Enable "Dwell to Click" in settings
- Adjust dwell time if it's too fast/slow
- Check if element is actually clickable

---

## License

Free to use for personal and commercial projects.

---

## Support

For issues or questions:
- Check browser console for error messages
- Ensure GazeCloudAPI is loaded correctly
- Test in good lighting conditions
- Make sure camera is working

---

## Advanced: Custom Integration

If you want to integrate without the UI:

```javascript
// Set showControlPanel to false in CONFIG
const CONFIG = {
  showControlPanel: false,
  // ... other settings
};

// Then control via API
setTimeout(() => {
  window.EyeTrackingToolkit.start();
}, 1000);
```

---

## What Gets Added to Your Page

The toolkit automatically adds:
- Eye tracking bubble (blue circle)
- Virtual cursor (small dot)
- Scroll zone indicators (optional)
- Control panel (optional)
- All necessary CSS styles
- Event listeners for tracking

Everything is **prefixed with `et-`** to avoid conflicts with your existing CSS/JS.

---

## Example Websites

Use this toolkit on:
- ✅ Landing pages
- ✅ Blogs
- ✅ E-commerce sites
- ✅ Documentation sites
- ✅ Portfolios
- ✅ Any website!

---

## Quick Test

Create a file called `test.html`:

```html
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>Eye Tracking Test</title>
  <style>
    body { font-family: Arial; padding: 50px; }
    .box { 
      width: 200px; 
      height: 100px; 
      background: #3b82f6; 
      color: white; 
      display: flex; 
      align-items: center; 
      justify-content: center;
      margin: 20px;
      border-radius: 10px;
    }
  </style>
</head>
<body>
  <h1>Eye Tracking Test Page</h1>
  <p>Click "Start Tracking" in the control panel on the right.</p>
  <p>After calibration, look at the boxes below to hover and click!</p>
  
  <div class="box">Box 1</div>
  <div class="box">Box 2</div>
  <div class="box">Box 3</div>
  
  <!-- Make page scrollable -->
  <div style="height: 2000px;"></div>
  
  <!-- Eye Tracking Toolkit -->
  <script src="https://api.gazerecorder.com/GazeCloudAPI.js"></script>
  <script src="eye-tracking-toolkit.js"></script>
</body>
</html>
```

Open this file in a browser and click "Start Tracking"!

---

## That's It! 🎉

You now have a complete eye tracking toolkit that works on any website with just 2 lines of code!
