# Eye Tracking Persistence Guide

## 🎯 What's New

Your eye tracking extension now **persists across page navigation**!

## ✨ Features

### 1. **Global Tracking State**
- When you click "Start Tracking", it activates for ALL pages
- Navigate anywhere, the tracking continues automatically
- Click links, browse normally - tracking follows you!

### 2. **Auto-Injection**
- Extension automatically detects when you navigate to a new page
- Scripts are re-injected instantly when page loads
- No need to click "Start Tracking" again!

### 3. **Visual Badge Indicator**
- Extension icon shows **green "ON" badge** when tracking is active
- Badge visible on all tabs
- Easy to see tracking status at a glance

### 4. **One-Click Stop**
- Click "Stop Tracking" to disable globally
- Stops tracking on current page AND prevents auto-injection on new pages
- Badge disappears

## 🚀 How to Use

### Start Tracking:
1. Open any website (e.g., `http://localhost:8081/no-csp-test.html`)
2. Click the extension icon
3. Click **"Start Tracking"**
4. Grant camera permission when prompted
5. Complete calibration (look at 9 dots)
6. 🎉 Control panel appears on the right!

### Browse Normally:
1. Click any link on the page → Tracking continues on new page!
2. Type a URL → Tracking auto-starts when page loads!
3. Use back/forward buttons → Tracking persists!
4. Open new tabs with tracking active → New tabs get tracking too!

### Stop Tracking:
1. Click the extension icon
2. Click **"Stop Tracking"**
3. Tracking stops globally across all pages

## 🔍 Technical Details

### How It Works:
- **Background Script** listens for `chrome.tabs.onUpdated` events
- When a page finishes loading (`status === 'complete'`)
- Checks if `isTrackingActive` is true in storage
- If yes, automatically injects GazeCloudAPI + Toolkit
- Configures with your saved settings
- Starts tracking immediately

### Storage Keys:
- `isTrackingActive`: Global boolean tracking state
- `hoverEnabled`, `clickEnabled`, etc.: Your settings
- All settings persist across sessions

### Excluded Pages:
- `chrome://` pages (Chrome internal pages)
- `chrome-extension://` pages (other extensions)
- These pages can't run injected scripts for security

## 🎮 Try It Out!

1. **Remove and reload** the extension
2. Go to `http://localhost:8081/no-csp-test.html`
3. Click "Start Tracking" → Complete calibration
4. Click any link or navigate to `https://www.google.com`
5. Watch the tracking automatically continue! 🎉

You can now browse the entire internet with eye tracking enabled!
