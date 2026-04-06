# 🚨 NOTHING HAPPENS - Debug Guide

## The Problem
When you click "Start Tracking", the button changes to "Active" but:
- ❌ Camera doesn't open
- ❌ No calibration dots appear
- ❌ Nothing visible happens on the page
- ❌ No console messages

---

## 🔍 Step-by-Step Debugging

### STEP 1: Reload Extension (CRITICAL)
```
1. Go to: chrome://extensions/
2. Find "Eye Tracking Controller"
3. Click the 🔄 RELOAD button (circular arrow)
4. Extension must reload with new code
```

**Why**: The content.js and popup.js files were just updated. Chrome needs to reload them.

---

### STEP 2: Open Test Page

**Option A: Use Diagnostic Page**
```
1. Open file in Chrome: 
   Chrome-Extension/test-page.html
   
2. This gives you diagnostic tools
```

**Option B: Use Simple Page**
```
1. Go to: https://www.google.com
2. Simple page, no conflicts
```

---

### STEP 3: Open DevTools (F12) - BEFORE Clicking Extension

```
1. Press F12 key
2. Go to "Console" tab
3. Keep it open!
4. You'll see messages here
```

---

### STEP 4: Open Extension Popup

**IMPORTANT: Right-click the extension icon!**

```
1. Find extension icon in toolbar (eye icon 👁️)
2. RIGHT-CLICK the icon
3. Select "Inspect popup"
4. New DevTools window opens for the popup
5. Go to Console tab in popup DevTools
```

**Why**: This shows you what happens when you click buttons in the popup!

---

### STEP 5: Click "Start Tracking" - Watch BOTH Consoles

**Popup Console Should Show:**
```
Start button clicked
Current tab: https://www.google.com
Settings: {hoverEnabled: true, ...}
Injecting content script...
Sending start message to content script...
Response from content script: {success: true}
Eye tracking started successfully!
```

**Page Console Should Show:**
```
Content script: Starting eye tracking with settings: {...}
Content script: Injecting toolkit into page
✅ GazeCloudAPI loaded successfully
✅ Eye Tracking Toolkit loaded successfully
Configuring and starting toolkit...
👁️ Eye Tracking Started
✅ Eye tracking started!
```

---

## 🎯 What to Look For

### If POPUP console shows errors:

**Error: "Cannot access contents of url"**
```
Cause: You're on a Chrome internal page
Solution: Go to a regular website (google.com)
```

**Error: "Could not establish connection"**
```
Cause: Content script not loaded
Solution: 
1. Reload extension
2. Refresh page
3. Try again
```

**No messages at all**
```
Cause: popup.js not loaded or error
Solution:
1. Check for red errors in popup console
2. Reload extension
3. Re-open popup
```

---

### If PAGE console shows errors:

**Error: "Failed to load GazeCloudAPI"**
```
Cause: Network blocked or CSP
Solution:
1. Check internet connection
2. Try different website
3. Check if site blocks external scripts
```

**Error: "Failed to load eye tracking toolkit"**
```
Cause: Toolkit not in web_accessible_resources
Solution:
1. Check manifest.json has toolkit in resources
2. Reload extension
```

**No messages at all**
```
Cause: Content script never ran
Solution:
1. Reload extension
2. Refresh page
3. Check manifest.json content_scripts
```

---

## 🔧 Quick Fixes

### Fix 1: Complete Reset
```powershell
# In PowerShell at extension folder:
1. Go to chrome://extensions/
2. Click "Remove" on Eye Tracking extension
3. Reload this page in browser
4. Click "Load unpacked" 
5. Select Chrome-Extension folder
6. Try again
```

### Fix 2: Check File Permissions
```powershell
# Make sure all files are readable:
Get-ChildItem -Path "Chrome-Extension" -Recurse | Select-Object Name, Length

# Should show all files with sizes
```

### Fix 3: Verify Manifest
```json
// Open manifest.json and verify:
{
  "content_scripts": [{
    "matches": ["http://*/*", "https://*/*"],
    "js": ["content.js"],
    "run_at": "document_idle"
  }],
  "web_accessible_resources": [{
    "resources": ["eye-tracking-toolkit.js"],
    "matches": ["http://*/*", "https://*/*"]
  }]
}
```

---

## 📋 Diagnostic Checklist

Run through this checklist:

### Extension Status
- [ ] Extension appears in chrome://extensions/
- [ ] Extension is "ON" (blue toggle)
- [ ] No errors shown under extension
- [ ] Extension icon visible in toolbar

### Files Check
- [ ] manifest.json exists and opens
- [ ] content.js exists (updated version)
- [ ] popup.js exists (updated version)
- [ ] eye-tracking-toolkit.js exists
- [ ] Icon files exist in icons/ folder

### Browser Check
- [ ] Chrome version 88+ (check: chrome://version/)
- [ ] Not on chrome:// internal page
- [ ] Internet connection working
- [ ] Camera permission available

### Testing Steps
- [ ] Extension reloaded after file changes
- [ ] Page refreshed after extension reload
- [ ] DevTools (F12) open before clicking
- [ ] Popup DevTools open (right-click icon → inspect)
- [ ] Watching both consoles

---

## 💡 Use the Diagnostic Page

**Open this file in Chrome:**
```
file:///C:/Users/patel/Desktop/api%20project/Chrome-Extension/test-page.html
```

**Or double-click:**
```
Chrome-Extension/test-page.html
```

**This page has:**
- ✅ Automated tests
- ✅ Manual injection test
- ✅ Console instructions
- ✅ Visual feedback
- ✅ Full diagnostic report

---

## 🎯 Most Common Issues

### Issue #1: Extension Not Reloaded
**Solution**: Go to chrome://extensions/ → Click reload button

### Issue #2: Popup Console Not Open
**Solution**: Right-click extension icon → "Inspect popup"

### Issue #3: Old Code Still Running
**Solution**: 
1. Remove extension
2. Close ALL Chrome tabs
3. Restart Chrome
4. Reload extension

### Issue #4: Wrong Page Type
**Solution**: Must be http:// or https:// page, NOT:
- ❌ chrome://
- ❌ edge://
- ❌ file://
- ❌ about:
- ❌ chrome-extension://

---

## 📞 Share This Info

If still not working, share:

1. **Popup Console Output** (right-click icon → inspect)
2. **Page Console Output** (F12 → Console)
3. **What URL you're testing on**
4. **Chrome version** (chrome://version/)
5. **Screenshot of chrome://extensions/** showing your extension

---

## ✅ Success Indicators

You'll know it's working when:

1. ✅ Popup console shows: "Eye tracking started successfully!"
2. ✅ Page console shows: "✅ Eye tracking started!"
3. ✅ Camera permission prompt appears
4. ✅ Calibration dots appear (9 dots)
5. ✅ Blue bubble visible after calibration

---

## 🚀 Quick Test Command

**Run this in PAGE console after clicking Start:**
```javascript
// Quick diagnostic
console.log('=== QUICK CHECK ===');
console.log('1. Toolkit container:', !!document.getElementById('eye-tracking-toolkit'));
console.log('2. GazeCloudAPI:', typeof GazeCloudAPI);
console.log('3. EyeTrackingToolkit:', typeof window.EyeTrackingToolkit);
console.log('4. Bubble:', !!document.getElementById('et-gaze'));
console.log('==================');
```

**Expected if working:**
```
1. Toolkit container: true
2. GazeCloudAPI: object
3. EyeTrackingToolkit: object
4. Bubble: true
```

---

**Updated**: After popup.js and manifest.json fixes  
**Key Change**: Extension now INJECTS content.js if not present  
**Test On**: test-page.html or google.com  
**Remember**: RELOAD extension, REFRESH page, OPEN consoles!
