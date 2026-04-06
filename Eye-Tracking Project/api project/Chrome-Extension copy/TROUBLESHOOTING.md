# 🔧 Extension Troubleshooting & Debugging Guide

## Issue: "Start Tracking" button switches to Active but nothing happens

### ✅ FIXED - What Was Wrong

**Problem**: Content scripts run in an **isolated context** and cannot directly access `window.EyeTrackingToolkit`. The scripts were loading but couldn't communicate with the page.

**Solution**: Updated `content.js` to inject code into the **main page context** using a script element, allowing proper access to `window.EyeTrackingToolkit`.

---

## 🚀 Steps to Apply Fix

### 1. Reload Extension
```
1. Go to chrome://extensions/
2. Find "Eye Tracking" extension
3. Click the 🔄 reload icon
4. Extension will reload with new content.js
```

### 2. Test on New Tab
```
1. Open a NEW tab (or refresh current page)
2. Open Chrome DevTools (F12)
3. Go to Console tab
4. Click extension icon
5. Click "Start Tracking"
```

### 3. What You Should See in Console

**✅ Success Messages:**
```
Content script: Starting eye tracking with settings: {...}
Content script: Injecting toolkit into page
✅ GazeCloudAPI loaded successfully
✅ Eye Tracking Toolkit loaded successfully
Configuring and starting toolkit...
👁️ Eye Tracking Started
✅ Eye tracking started!
✅ Eye Tracking Calibration Complete (after calibration)
```

**❌ Error Messages (if something's wrong):**
```
❌ Failed to load GazeCloudAPI
❌ Failed to load eye tracking toolkit from: ...
❌ EyeTrackingToolkit not found on window object
```

---

## 🔍 Debugging Checklist

### If Still Not Working:

#### ✅ 1. Check Extension Reload
- [ ] Reloaded extension in `chrome://extensions/`
- [ ] Opened a NEW tab (old tabs keep old code)
- [ ] Extension icon is visible and clickable

#### ✅ 2. Check Console Logs
Open DevTools (F12) → Console tab

**Expected logs when clicking "Start Tracking":**
1. "Content script: Starting eye tracking..."
2. "Content script: Injecting toolkit..."
3. "✅ GazeCloudAPI loaded successfully"
4. "✅ Eye Tracking Toolkit loaded successfully"
5. "Configuring and starting toolkit..."
6. "👁️ Eye Tracking Started"

**If you see errors:**
- Check if GazeCloudAPI URL is accessible: https://api.gazerecorder.com/GazeCloudAPI.js
- Check if eye-tracking-toolkit.js is in manifest web_accessible_resources

#### ✅ 3. Check Manifest (should already be correct)
```json
"web_accessible_resources": [{
  "resources": ["eye-tracking-toolkit.js"],
  "matches": ["<all_urls>"]
}]
```

#### ✅ 4. Check Camera Permission
- Chrome should prompt for camera access
- Go to `chrome://settings/content/camera`
- Ensure Chrome can access camera
- Check site-specific permissions (lock icon in address bar)

#### ✅ 5. Test on Simple Page
Try on: `https://www.google.com`
- Simple page
- No conflicting scripts
- Easy to debug

---

## 🎯 Step-by-Step Testing

### Test 1: Basic Load
1. Open `https://www.google.com`
2. Open DevTools (F12) → Console
3. Click extension icon → "Start Tracking"
4. **Look for**: "✅ GazeCloudAPI loaded successfully"

**✅ Pass**: API loaded  
**❌ Fail**: Network issue or blocked

### Test 2: Toolkit Injection
1. After Test 1 passes
2. **Look for**: "✅ Eye Tracking Toolkit loaded successfully"
3. Type in console: `window.EyeTrackingToolkit`
4. Should show an object with `start`, `stop`, `config` methods

**✅ Pass**: Toolkit accessible  
**❌ Fail**: Injection failed

### Test 3: Calibration
1. After Test 2 passes
2. Camera permission should be requested
3. 9 calibration dots should appear
4. Click each dot
5. **Look for**: "✅ Eye Tracking Calibration Complete"

**✅ Pass**: Calibration worked  
**❌ Fail**: Camera or GazeAPI issue

### Test 4: Visual Elements
1. After calibration
2. Look for blue bubble following your gaze
3. Look for small cursor (20px)
4. Look at top/bottom for scroll zones (red/green)

**✅ Pass**: Extension working!  
**❌ Fail**: CSS or DOM issue

---

## 🔧 Common Issues & Fixes

### Issue: "Nothing happens when clicking Start"

**Check:**
```javascript
// Open Console (F12) and run:
chrome.runtime.lastError
```

**Fix:**
1. Reload extension
2. Refresh page
3. Check content.js is listed in `chrome://extensions/` details

---

### Issue: "GazeCloudAPI not loading"

**Check:**
```javascript
// In console:
fetch('https://api.gazerecorder.com/GazeCloudAPI.js')
  .then(r => console.log('✅ API accessible'))
  .catch(e => console.error('❌ API blocked', e))
```

**Fix:**
- Check internet connection
- Check if site blocks external scripts (CSP)
- Try on different website

---

### Issue: "Toolkit loaded but not starting"

**Check:**
```javascript
// In console after toolkit loads:
window.EyeTrackingToolkit
// Should show: {start: ƒ, stop: ƒ, config: {...}}
```

**If undefined:**
- Toolkit not in page context
- Check content.js is using executeInPageContext()

**Fix:**
1. Verify content.js has latest code
2. Reload extension
3. Open fresh tab

---

### Issue: "Camera permission denied"

**Fix:**
1. Click lock icon in address bar
2. Click "Site settings"
3. Camera → Allow
4. Refresh page
5. Start tracking again

---

### Issue: "Calibration dots not appearing"

**Check:**
```javascript
// In console:
typeof GazeCloudAPI
// Should be: "object"

GazeCloudAPI.StartEyeTracking
// Should be: function
```

**Fix:**
- Allow camera permission
- Check GazeCloudAPI loaded successfully
- Try refreshing page and restarting

---

## 📊 Debug Commands

### Check if Extension is Active
```javascript
// Run in console:
document.getElementById('eye-tracking-toolkit')
// Should return: <div id="eye-tracking-toolkit">...</div>
```

### Check if Bubble Exists
```javascript
document.getElementById('et-gaze')
// Should return: <div id="et-gaze">...</div>
```

### Manually Start Tracking
```javascript
// If toolkit is loaded but not started:
window.EyeTrackingToolkit.start()
```

### Check Config
```javascript
window.EyeTrackingToolkit.config
// Shows all settings
```

### Force Show Bubble (for testing)
```javascript
const bubble = document.getElementById('et-gaze');
if (bubble) {
  bubble.style.display = 'block';
  bubble.style.transform = 'translate(500px, 300px)';
}
```

---

## 🎯 Verification Script

Run this in console to check everything:

```javascript
console.log('=== Eye Tracking Debug Info ===');
console.log('1. Toolkit injected:', !!document.getElementById('eye-tracking-toolkit'));
console.log('2. GazeCloudAPI loaded:', typeof GazeCloudAPI !== 'undefined');
console.log('3. EyeTrackingToolkit loaded:', typeof window.EyeTrackingToolkit !== 'undefined');
console.log('4. Bubble element:', !!document.getElementById('et-gaze'));
console.log('5. Virtual cursor:', !!document.getElementById('et-virtual-cursor'));
console.log('6. Scroll zones:', document.querySelectorAll('.et-scroll-zone-top, .et-scroll-zone-bottom').length);
console.log('7. Styles injected:', !!document.getElementById('eye-tracking-toolkit-styles'));
if (window.EyeTrackingToolkit) {
  console.log('8. Config:', window.EyeTrackingToolkit.config);
}
console.log('============================');
```

**Expected Output:**
```
1. Toolkit injected: true
2. GazeCloudAPI loaded: true
3. EyeTrackingToolkit loaded: true
4. Bubble element: true
5. Virtual cursor: true
6. Scroll zones: 2
7. Styles injected: true
8. Config: {hoverEnabled: true, clickEnabled: true, ...}
```

---

## 🚨 Last Resort Fixes

### Complete Reset
1. Remove extension completely
2. Close ALL Chrome tabs
3. Restart Chrome
4. Reload extension
5. Test on google.com

### Check File Integrity
```
Chrome-Extension/
├── manifest.json        ✅ Check exists
├── content.js           ✅ Check has NEW code with executeInPageContext
├── eye-tracking-toolkit.js  ✅ Check exists
└── popup.js             ✅ Check exists
```

### Verify Manifest
Open `manifest.json` and check:
```json
"content_scripts": [{
  "matches": ["<all_urls>"],
  "js": ["content.js"],
  "run_at": "document_idle"
}],
"web_accessible_resources": [{
  "resources": ["eye-tracking-toolkit.js"],
  "matches": ["<all_urls>"]
}]
```

---

## ✅ Success Indicators

You'll know it's working when you see:

1. ✅ Console logs showing successful injection
2. ✅ Camera permission prompt
3. ✅ 9 calibration dots appear
4. ✅ Blue bubble following your mouse during calibration
5. ✅ Blue bubble following your eyes after calibration
6. ✅ Red zone at top, green zone at bottom
7. ✅ Scroll happens when looking at zones
8. ✅ Elements highlight when you look at them

---

## 📞 Still Having Issues?

### Quick Diagnostics:
1. What do you see in console?
2. Does camera prompt appear?
3. Do calibration dots appear?
4. Which website are you testing on?
5. Any errors in console?

### Share This Info:
```javascript
// Run in console and share output:
{
  hasToolkit: !!document.getElementById('eye-tracking-toolkit'),
  hasAPI: typeof GazeCloudAPI !== 'undefined',
  hasWindow: typeof window.EyeTrackingToolkit !== 'undefined',
  errors: // any errors shown in console
}
```

---

**Updated**: After content.js fix  
**Status**: Should work now! 🎉  
**Next**: Reload extension → Test on google.com
