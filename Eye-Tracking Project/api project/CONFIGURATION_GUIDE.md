# ⚙️ Configurable Eye Tracking System

## 🎉 No More Hardcoded Values!

Your eye tracking system is now **fully configurable** with:
- ✅ All settings adjustable via UI sliders
- ✅ No hardcoded values in the code
- ✅ Website-specific configurations
- ✅ Preset profiles for different use cases
- ✅ 2-second default dwell time (as requested!)

---

## 🎛️ UI Controls (Right Panel)

### Real-Time Adjustable Settings

| Setting | Range | Default | Description |
|---------|-------|---------|-------------|
| **Dwell Time** | 0.5 - 5.0s | 2.0s | How long to look before clicking |
| **Scroll Zone** | 50 - 300px | 100px | Size of scroll trigger area |
| **Scroll Speed** | 5 - 50 | 20 | How fast page scrolls |

### Toggle Options

- ☑️ **Enable Hover Effects** - Show outline when looking at elements
- ☑️ **Dwell to Click** - Automatically click after dwelling

### Visual Feedback

- **Hovering:** Shows current element under gaze
- **Dwell Progress:** Live progress bar showing click countdown
- **Dwell Percent:** Numeric percentage (0-100%)

---

## 🚀 Quick Start

### 1. Open Any Website
```javascript
// Works on ANY website - no hardcoding!
http://localhost:8080/index.html
https://www.youtube.com
https://www.amazon.com
https://www.github.com
```

### 2. Adjust Settings Before Starting
```
1. Move sliders to desired values
2. Click "Start Tracking"
3. Complete calibration
4. Settings are active immediately!
```

### 3. Change Settings Anytime
```
Settings update in real-time while tracking!
- Adjust dwell time → Takes effect immediately
- Change scroll zone → Visual zones update
- Modify speed → Scrolling changes instantly
```

---

## 📋 Configuration File

### Location
```
eye-tracking-config.js
```

### Structure
```javascript
const EYE_TRACKING_CONFIG = {
  scroll: {
    zoneSize: 100,           // Scroll zone size (px)
    speedMultiplier: 20,     // Scroll speed
    minSpeed: 3,             // Minimum speed
    maxSpeed: 25             // Maximum speed
  },
  
  click: {
    dwellDuration: 2000,     // 2 seconds (ms)
    hoverEnabled: true,      // Show hover
    clickEnabled: true       // Enable clicking
  },
  
  visual: {
    bubbleRadius: 50,        // Bubble size
    showVirtualCursor: true, // Show cursor dot
    hideRealCursor: true     // Hide system cursor
  }
}
```

---

## 🌐 Website-Specific Settings

### Add Custom Settings for Different Websites

```javascript
// In eye-tracking-config.js

websiteOverrides: {
  // YouTube - Fast scrolling, quick clicks
  'youtube.com': {
    scroll: { zoneSize: 150, speedMultiplier: 30 },
    click: { dwellDuration: 1500 }
  },
  
  // Amazon - Slower for product browsing
  'amazon.com': {
    scroll: { zoneSize: 120, speedMultiplier: 18 },
    click: { dwellDuration: 2500 }
  },
  
  // GitHub - Fast navigation
  'github.com': {
    scroll: { zoneSize: 100, speedMultiplier: 25 },
    click: { dwellDuration: 1800 }
  },
  
  // Reading sites - Slow smooth scrolling
  'medium.com': {
    scroll: { 
      zoneSize: 80, 
      speedMultiplier: 15,
      minSpeed: 2,
      maxSpeed: 15
    },
    click: { dwellDuration: 2500 }
  }
}
```

### Auto-Apply Website Settings

```javascript
// Settings automatically load based on current domain!
const config = getConfigForCurrentWebsite();

// Check if website has custom settings
if (hasWebsiteOverride()) {
  console.log('Using custom settings for this website!');
}
```

---

## 🎯 Preset Profiles

### Available Presets

1. **Default** - Balanced for general use
   - Dwell: 2.0s | Scroll Zone: 100px | Speed: 20

2. **Fast** - For experienced users
   - Dwell: 1.0s | Scroll Zone: 120px | Speed: 35

3. **Accessible** - Slow and precise
   - Dwell: 3.0s | Scroll Zone: 150px | Speed: 12

4. **Reading** - Optimized for reading
   - Dwell: 2.5s | Scroll Zone: 80px | Speed: 10

5. **Gaming** - Fast response times
   - Dwell: 0.8s | Scroll Zone: 150px | Speed: 40

6. **Presentation** - Scroll only, no clicking
   - Dwell: OFF | Scroll Zone: 200px | Speed: 15

### Apply a Preset

```javascript
// In browser console (F12)
applyPreset('fast');
applyPreset('accessible');
applyPreset('reading');
```

---

## 🔧 Advanced Configuration

### Modify Settings Programmatically

```javascript
// Open console (F12) and type:

// Change dwell time to 3 seconds
dwellDuration = 3000;

// Change scroll zone to 150px
scrollZoneSize = 150;
updateScrollZone(150); // Update visual zones too

// Change scroll speed
scrollSpeedMultiplier = 30;

// Export current settings
exportConfig();
```

### Export/Import Settings

```javascript
// Export current configuration
const mySettings = exportConfig();

// Copy the JSON output and save it

// Later, import by setting variables:
dwellDuration = 2500;
scrollZoneSize = 120;
// ... etc
```

---

## 📊 All Configurable Variables

### Scroll Variables
```javascript
scrollZoneSize = 100;         // Zone size (px)
scrollSpeedMultiplier = 20;   // Speed multiplier
minScrollSpeed = 3;           // Min speed (px/frame)
maxScrollSpeed = 25;          // Max speed (px/frame)
```

### Click Variables
```javascript
dwellDuration = 2000;         // 2 seconds (ms)
hoverEnabled = true;          // Show hover outline
clickEnabled = true;          // Enable dwell-to-click
```

### Visual Variables
```javascript
bubbleRadius = 50;            // Half of bubble size (px)
```

### Internal State (Don't modify)
```javascript
currentScrollSpeed            // Current scroll speed
currentScrollDirection        // 'up' or 'down'
isCalibrated                  // Calibration status
currentHoveredElement         // Element under gaze
dwellStartTime                // Dwell timer start
```

---

## 🎨 How Dwell-to-Click Works (2 Seconds)

### Visual Feedback Timeline

```
0.0s → Start looking at element
       ├─ Blue outline appears
       ├─ Dwell progress bar appears
       └─ Virtual cursor starts growing

0.5s → Progress: 25%
       ├─ Progress bar: 25% filled
       └─ Virtual cursor: scale(1.2)

1.0s → Progress: 50%
       ├─ Progress bar: 50% filled (blue → purple gradient)
       └─ Virtual cursor: scale(1.4), color changing

1.5s → Progress: 75%
       ├─ Progress bar: 75% filled
       └─ Virtual cursor: scale(1.6), brighter color

2.0s → Progress: 100% → CLICK! 🖱️
       ├─ Click event dispatched
       ├─ Element shrinks briefly (scale 0.95)
       ├─ Virtual cursor pulses
       └─ Progress bar resets
```

### Progress Bar Visual
```
┌─────────────────────────────────────┐
│ Dwell: 75%                          │
│ ████████████████████░░░░░░░░░░░░░   │ ← Blue to purple gradient
└─────────────────────────────────────┘
```

---

## 💡 Usage Scenarios

### Scenario 1: Browsing Product Pages (Slow & Precise)
```javascript
// Settings
dwellDuration = 3000;        // 3 seconds (careful selection)
scrollZoneSize = 120;        // Medium zones
scrollSpeedMultiplier = 15;  // Slow scrolling
```

### Scenario 2: Social Media Scrolling (Fast & Responsive)
```javascript
// Settings
dwellDuration = 1500;        // 1.5 seconds (quick likes)
scrollZoneSize = 150;        // Large zones
scrollSpeedMultiplier = 35;  // Fast scrolling
```

### Scenario 3: Reading Articles (Smooth)
```javascript
// Settings
dwellDuration = 2500;        // 2.5 seconds (no accidental clicks)
scrollZoneSize = 80;         // Small zones
scrollSpeedMultiplier = 10;  // Very slow, smooth
```

### Scenario 4: Video Platforms (Balanced)
```javascript
// Settings
dwellDuration = 2000;        // 2 seconds (default)
scrollZoneSize = 140;        // Medium-large zones
scrollSpeedMultiplier = 25;  // Medium-fast
```

---

## 🐛 Testing & Debugging

### Console Commands

```javascript
// View all settings
exportConfig();

// Test click on current element
performClick(currentHoveredElement, lastCursorX, lastCursorY);

// Check what element you're looking at
console.log(currentHoveredElement);

// See dwell progress
console.log('Dwell time:', dwellDuration + 'ms');
console.log('Current element:', getElementInfo(currentHoveredElement));

// Apply test preset
applyPreset('fast');
```

### Debug Info Panel

The panel shows real-time information:
- **Gaze:** X, Y coordinates and tracking state
- **Hovering:** Current element (tag, id, classes, clickability)
- **Dwell:** Progress percentage and visual bar

---

## 🌟 Best Practices

### For Different Users

**Beginners:**
- Dwell: 3.0s (slow, careful)
- Scroll Zone: 150px (large, easy to trigger)
- Speed: 15 (slow, controlled)

**Experienced:**
- Dwell: 1.5s (fast, efficient)
- Scroll Zone: 100px (standard)
- Speed: 25 (quick navigation)

**Accessibility Needs:**
- Dwell: 3.5-4.0s (very slow, no accidents)
- Scroll Zone: 180px (very large)
- Speed: 10 (very slow, smooth)

### For Different Tasks

**Reading/Research:**
- Small zones (70-90px)
- Slow speed (8-12)
- Long dwell (2.5-3.0s)

**Shopping/Browsing:**
- Medium zones (100-120px)
- Medium speed (18-22)
- Medium dwell (2.0-2.5s)

**Gaming/Interactive:**
- Large zones (130-160px)
- Fast speed (30-40)
- Short dwell (1.0-1.5s)

---

## 📱 Platform-Specific Settings

### Desktop (Default)
```javascript
scrollZoneSize: 100
dwellDuration: 2000
```

### Laptop (Smaller Screen)
```javascript
scrollZoneSize: 120  // Larger zones
dwellDuration: 2000
```

### Large Monitor (More Space)
```javascript
scrollZoneSize: 80   // Smaller zones
dwellDuration: 1800  // Slightly faster
```

---

## 🚀 Future: Universal Browser Extension

This configuration system is designed to work as a **browser extension** in the future:

1. **Install Extension** → Works on ALL websites
2. **Per-Site Settings** → Auto-saved for each domain
3. **Cloud Sync** → Settings sync across devices
4. **Preset Library** → Share presets with community
5. **Learning Mode** → AI adjusts settings based on your usage

---

## 📝 Quick Reference Card

```
┌─────────────────────────────────────────────┐
│  EYE TRACKING QUICK REFERENCE               │
├─────────────────────────────────────────────┤
│  DWELL TO CLICK:     2.0 seconds (default)  │
│  SCROLL ZONE:        100px (adjustable)     │
│  SCROLL SPEED:       20 (adjustable)        │
│  SPACEBAR:           Instant click          │
│  SETTINGS:           Change anytime!        │
└─────────────────────────────────────────────┘
```

---

**Version**: 4.0 - Fully Configurable  
**Last Updated**: October 13, 2025  
**Features**: No hardcoded values, 2s dwell, universal compatibility
