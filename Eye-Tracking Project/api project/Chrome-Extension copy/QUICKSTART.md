# 🚀 Chrome Extension - Quick Start Guide

Complete Chrome Extension for Eye Tracking on ALL websites!

---

## ⚡ 5-Minute Setup

### Step 1: Generate Icons (2 minutes)

**Option A: Use HTML Generator (Recommended)**
1. Open `Chrome-Extension/icons/generate-icons.html` in Chrome
2. Click "✨ Generate All Icons" button
3. 4 PNG files will auto-download (icon16.png, icon32.png, icon48.png, icon128.png)
4. Save all 4 files to `Chrome-Extension/icons/` folder

**Option B: Use SVG (Quick Test)**
1. Skip icon generation for now
2. Extension will work with SVG icon
3. Update `manifest.json` line 5-8 to use "icons/icon.svg" for all sizes

### Step 2: Load Extension in Chrome (3 minutes)

1. **Open Chrome Extensions**
   - Type in address bar: `chrome://extensions/`
   - OR: Menu (⋮) → Extensions → Manage Extensions

2. **Enable Developer Mode**
   - Toggle switch in top-right corner

3. **Load Extension**
   - Click "Load unpacked" button
   - Navigate to and select `Chrome-Extension` folder
   - Click "Select Folder"

4. **Verify Installation**
   - Extension should appear in list
   - Look for "Eye Tracking" with eye icon 👁️
   - Status should be "ON"

5. **Pin to Toolbar** (Optional but Recommended)
   - Click puzzle icon (🧩) in Chrome toolbar
   - Find "Eye Tracking" extension
   - Click pin icon 📌

---

## 🎯 First Use

### Starting Eye Tracking

1. **Click Extension Icon** in toolbar
2. **Allow Camera Access** when prompted (first time only)
3. **Click "Start Tracking"** green button
4. **Follow Calibration**:
   - 9 dots will appear on screen
   - Click each dot accurately with mouse
   - Entire screen will show dots (calibration overlay)
   - Website navigation temporarily hidden during calibration
   - Takes about 30 seconds

5. **Ready!**
   - Blue bubble appears following your gaze
   - Small cursor shows precise gaze point
   - Look at top/bottom to scroll
   - Stare at elements for 2 seconds to click

### Stopping Eye Tracking

1. Click extension icon
2. Click red "Stop Tracking" button
3. Camera stops, tracking ends

---

## ⚙️ Settings Explained

Access settings from extension popup:

### Enable Hover Effects ✅
- **ON**: Elements highlight when you look at them
- **OFF**: No hover effects
- **Use when**: You want visual feedback on what you're looking at

### Dwell to Click ✅
- **ON**: Staring at element triggers click
- **OFF**: No automatic clicking
- **Use when**: You want to click with your eyes

### Dwell Time: 2.0s
- **Range**: 0.5 - 5.0 seconds
- **What it does**: How long to stare before click
- **Tip**: 
  - Lower = faster clicks, more accidental
  - Higher = slower, more deliberate
  - 2.0s is sweet spot for most users

### Scroll Zone: 100px
- **Range**: 50 - 300 pixels
- **What it does**: Size of top/bottom scroll trigger area
- **Tip**:
  - Larger = easier to trigger, harder to avoid
  - Smaller = more precise, harder to trigger
  - 100px works for most screen sizes

### Scroll Speed: 20
- **Range**: 5 - 50
- **What it does**: How fast page scrolls
- **Tip**:
  - Lower = slower, more control
  - Higher = faster, less control
  - 20 is moderate speed

### Show Control Panel ❌
- **ON**: Shows info overlay on webpage
- **OFF**: Clean page, no overlay
- **What it shows**: Gaze coordinates, hovered element, tracking status
- **Tip**: Turn ON for debugging, OFF for clean experience

---

## 🎮 Using Eye Tracking

### Scrolling
1. Look at **top 100px** of page → Scrolls **UP** ⬆️
2. Look at **bottom 100px** of page → Scrolls **DOWN** ⬇️
3. Scroll speed increases the deeper you look into zone
4. Red/green indicators show active scroll zones

### Hovering
1. Look at any element
2. Blue outline appears around it
3. Element receives hover effects (same as mouse hover)
4. Great for exploring interactive elements

### Clicking
1. Stare at clickable element (button, link, etc.)
2. Virtual cursor grows and turns purple
3. After 2 seconds (default), element is clicked
4. Works on: buttons, links, inputs, menus, etc.

### Best Practices
- ✅ **Calibrate well**: Take time, be accurate
- ✅ **Keep head still**: Better accuracy
- ✅ **Good lighting**: Improves tracking
- ✅ **Re-calibrate**: If accuracy drops
- ✅ **Practice**: Gets easier with use!

---

## 🐛 Troubleshooting

### Extension Won't Load
**Error: "Manifest file is missing or unreadable"**
- ✅ Make sure you selected the `Chrome-Extension` folder (not parent folder)
- ✅ Check that `manifest.json` exists in the folder

**Error: "Could not load icon"**
- ✅ Generate PNG icons (see Step 1)
- ✅ OR update manifest.json to use SVG

### Camera Not Working
- ✅ Check camera permission: `chrome://settings/content/camera`
- ✅ Ensure Chrome has camera access in system settings
- ✅ Close other apps using camera (Zoom, Teams, etc.)
- ✅ Try different website/tab

### Poor Tracking Accuracy
- 🎯 **Re-calibrate**: Stop and start tracking again
- 💡 **Better lighting**: Move to well-lit area
- 📏 **Adjust distance**: Sit 50-70cm from screen
- 👓 **Remove reflections**: Tilt screen, remove glasses if possible
- 🖥️ **Close tabs**: Free up CPU/GPU

### Scrolling Not Working
- ✅ Ensure you're looking at extreme top/bottom
- ⚙️ Increase "Scroll Zone" size in settings
- 🎯 Re-calibrate - zones might be misaligned
- 📜 Check page is scrollable (has content above/below)

### Clicking Wrong Elements
- ⏱️ Increase "Dwell Time" to 3-4 seconds
- 🎯 Re-calibrate for better accuracy
- 💡 Improve lighting conditions
- 🔄 Keep head more still

### Extension Icon Not Showing
- 🧩 Click puzzle icon in toolbar
- 📌 Pin "Eye Tracking" extension
- 🔄 Reload extension: `chrome://extensions/` → Reload icon

---

## 📁 File Structure

Your `Chrome-Extension` folder should contain:

```
Chrome-Extension/
├── manifest.json              ← Extension config
├── popup.html                 ← Extension popup UI
├── popup.js                   ← Popup logic
├── background.js              ← Service worker
├── content.js                 ← Content script
├── eye-tracking-toolkit.js    ← Core toolkit
├── icons/
│   ├── icon.svg              ← SVG icon (works immediately)
│   ├── icon16.png            ← 16x16 toolbar icon
│   ├── icon32.png            ← 32x32 toolbar icon @2x
│   ├── icon48.png            ← 48x48 extensions page
│   ├── icon128.png           ← 128x128 web store
│   ├── generate-icons.html   ← Icon generator tool
│   └── ICON-SETUP.md         ← Icon generation guide
├── README.md                  ← Full documentation
└── QUICKSTART.md             ← This file
```

**Required Files** (minimum):
- manifest.json ✅
- popup.html ✅
- popup.js ✅
- background.js ✅
- content.js ✅
- eye-tracking-toolkit.js ✅
- At least one icon file ✅

---

## 🌐 Testing on Websites

### Good Test Sites
- ✅ **Google.com** - Simple, minimal
- ✅ **Wikipedia** - Long pages, lots of links
- ✅ **YouTube** - Videos, buttons, interactions
- ✅ **GitHub** - Complex UI, code blocks
- ✅ **Reddit** - Infinite scroll, many elements

### Known Issues
- ⚠️ Some sites block webcam (rare)
- ⚠️ Heavy sites may lag (close other tabs)
- ⚠️ Iframes may not respond to clicks
- ⚠️ Some popup menus disappear when hovering elsewhere

---

## 🔥 Pro Tips

### Faster Calibration
- Use mouse shortcuts during calibration
- Click quickly but accurately
- Don't move head during calibration
- Calibrate in the position you'll use

### Better Performance
- ❌ Close unused tabs
- ❌ Disable other extensions temporarily
- ✅ Use on simple websites first
- ✅ Restart browser if slow

### Accessibility Use
- Great for hands-free browsing
- Helpful for motor disabilities
- Practice on familiar websites first
- Combine with keyboard for best results

### Power User Settings
```
Dwell Time: 1.5s     (faster clicks)
Scroll Zone: 80px    (precise control)
Scroll Speed: 30     (faster scrolling)
Hover: ON            (always useful)
Click: ON            (hands-free)
Control Panel: OFF   (clean UI)
```

---

## 📊 Performance Stats

**Optimized for speed:**
- GPU Accelerated rendering
- 81% operation reduction vs unoptimized
- Throttled to ~35 operations/sec
- Smooth 60 FPS on most devices

**Resource Usage:**
- CPU: Medium (eye tracking AI)
- GPU: Low (optimized CSS)
- Camera: Always on when tracking
- Memory: ~50-100MB

---

## 🎓 Next Steps

1. ✅ **Install extension** (5 minutes)
2. ✅ **Test on simple page** (Google)
3. ✅ **Adjust settings** to your preference
4. ✅ **Practice scrolling** and clicking
5. ✅ **Try complex sites** (YouTube, Reddit)
6. ✅ **Fine-tune settings** for your needs

---

## 💡 Need Help?

### Check Console for Errors
1. Right-click extension icon → Inspect popup
2. OR press F12 on any page → Console tab
3. Look for red error messages

### Common Console Messages
- ✅ "Eye Tracking Toolkit (Extension) - Ready" = Good!
- ✅ "Eye Tracking Started" = Calibration began
- ✅ "Calibration Complete" = Ready to use
- ❌ "GazeCloudAPI not loaded" = API failed to load
- ❌ "Camera access denied" = Allow camera permission

---

## 🎉 You're Ready!

Extension is now installed and ready to use on ANY website!

**Quick Test:**
1. Go to google.com
2. Click extension icon
3. Click "Start Tracking"
4. Complete calibration
5. Look around - bubble follows eyes!
6. Look at top/bottom to scroll
7. Stare at Google logo for 2 seconds to click

Have fun! 👁️✨

---

**Version**: 1.0.0  
**Updated**: 2024  
**Support**: See README.md for full documentation
