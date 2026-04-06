# 👁️ Eye Tracking Scroll Feature Guide

## ✅ Fixed Issues

### 1. **Bubble appearing before calibration**
- **Problem**: The bubble was visible immediately when starting tracking, even before calibration
- **Solution**: Added `isCalibrated` flag that's set to `true` only after calibration completes
- **Result**: Bubble now only appears AFTER successful calibration

### 2. **Scroll triggers based on bubble edges, not gaze coordinates**
- **Problem**: Scrolling was based on raw Y coordinates, making it hard to control
- **Solution**: Scroll now triggers when the **bubble's edge** touches the scroll zones
- **Result**: More intuitive - you literally push the bubble to the edge to scroll

## 🎯 How It Works Now

### Bubble Detection
```
Bubble dimensions: 100px × 100px (radius = 50px)
Bubble center: (GazeX, GazeY)
Bubble top edge: GazeY - 50
Bubble bottom edge: GazeY + 50
```

### Scroll Zones
```
Top scroll zone: 0px to 100px from top of viewport
Bottom scroll zone: Last 100px from bottom of viewport
```

### Scroll Trigger Logic
1. **Scroll UP**: When `bubbleTop < 100px`
   - The further the bubble penetrates into the top zone, the faster you scroll
   - Speed: 3px to 25px per frame
   
2. **Scroll DOWN**: When `bubbleBottom > (windowHeight - 100px)`
   - The further the bubble penetrates into the bottom zone, the faster you scroll
   - Speed: 3px to 25px per frame

3. **Stop**: When bubble is in the middle (not touching either zone)

### Visual Indicators
- **Red zone at top** (100px): Appears when scrolling up
- **Green zone at bottom** (100px): Appears when scrolling down
- **Dashed borders**: Show the exact trigger boundaries

## 📋 Usage Instructions

### Main Page (index.html)
1. Open `http://localhost:8080/index.html`
2. Click **"Start Tracking"** in the control panel (top right)
3. Allow camera access when prompted
4. Complete the **calibration** by following the on-screen dots
5. After calibration, the bubble will appear
6. **Look at the top** of the screen → bubble moves up → touches red zone → scrolls UP
7. **Look at the bottom** of the screen → bubble moves down → touches green zone → scrolls DOWN

### Test Page (test-scroll.html)
1. Open `http://localhost:8080/test-scroll.html`
2. Click **"Start Mouse Tracking"**
3. Move your mouse to control the bubble
4. **Move mouse to top** → bubble edge touches top → scrolls UP
5. **Move mouse to bottom** → bubble edge touches bottom → scrolls DOWN

## 🔧 Technical Details

### State Management
```javascript
isCalibrated = false  // Initially false
↓
User clicks "Start Tracking"
↓
Calibration process runs (bubble hidden)
↓
Calibration complete → isCalibrated = true
↓
Bubble appears and scrolling is enabled
↓
User clicks "Stop Tracking" → isCalibrated = false
```

### Scroll Speed Calculation
```javascript
// Calculate penetration into scroll zone
penetration = Math.abs(bubbleEdge - zoneEdge)
penetrationRatio = penetration / zoneSize
scrollSpeed = Math.max(3, Math.min(25, 20 * penetrationRatio))
```

### Animation Loop
- Uses `requestAnimationFrame` for smooth 60fps scrolling
- Continuously checks for:
  - Valid scroll direction and speed
  - Document boundaries (stops at top/bottom)
  - Gaze state validity

## 🐛 Debugging

### Console Logs
When scrolling, you'll see:
```
🔼 BUBBLE TOP at 45px touching TOP zone (100px), penetration=55px, ratio=0.55, speed=11
⬆️ Scrolling UP: 11.0px
```

### What to Check
1. **No bubble appearing after calibration?**
   - Check console for calibration complete message
   - Verify `isCalibrated = true` in console

2. **Bubble appears but no scrolling?**
   - Check if bubble edge is actually touching the zones (look for red/green indicators)
   - Verify console shows penetration values

3. **Scrolling too fast/slow?**
   - Adjust the multiplier in: `20 * penetrationRatio`
   - Adjust min/max values: `Math.max(3, Math.min(25, ...))`

## 🎨 Customization

### Change Scroll Zone Size
```javascript
// In PlotGaze function
const scrollTopZone = 100;     // Change this (in pixels)
const scrollBottomZone = 100;  // Change this (in pixels)
```

### Change Scroll Speed
```javascript
// Minimum and maximum speed
scrollSpeed = Math.max(3, Math.min(25, 20 * penetrationRatio));
//                      ↑         ↑   ↑
//                     min       max  multiplier
```

### Change Bubble Size
```javascript
// In CSS
#gaze {
  width: 100px;   // Change this
  height: 100px;  // Change this
}

// In JavaScript (must match CSS / 2)
const bubbleRadius = 50;  // Change this (half of CSS size)
```

## 📊 Performance

- **Animation**: 60 FPS using `requestAnimationFrame`
- **Eye tracking**: ~30-60 Hz depending on GazeCloudAPI
- **Scroll smoothness**: Variable speed based on position
- **CPU usage**: Minimal (browser-optimized animation)

## 🚀 Next Steps

### Potential Improvements
1. Add acceleration curves for more natural scrolling
2. Add haptic feedback (if supported)
3. Add sound effects when entering scroll zones
4. Add dwell time (require looking for X seconds before scrolling)
5. Add horizontal scrolling support
6. Add gesture-based commands (blink to click, etc.)

### Known Limitations
- Requires good lighting for eye tracking
- Calibration accuracy varies by individual
- May need recalibration after position changes
- Scroll zones are fixed (not user-adjustable via UI)

---

**Version**: 2.0  
**Last Updated**: October 13, 2025  
**Author**: GitHub Copilot
