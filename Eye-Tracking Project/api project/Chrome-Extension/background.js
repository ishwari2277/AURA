// Background service worker

chrome.runtime.onInstalled.addListener(() => {
  console.log('Eye Tracking Controller extension installed');
  
  // Set default settings
  chrome.storage.sync.set({
    hoverEnabled: true,
    clickEnabled: true,
    dwellTime: 2,
    scrollZone: 100,
    scrollSpeed: 20,
    showControlPanel: true,
    isTrackingActive: false  // Track global tracking state
  });
});

// Listen for tab updates (page navigation, refresh, etc.)
chrome.tabs.onUpdated.addListener(async (tabId, changeInfo, tab) => {
  // Only act when page is fully loaded
  if (changeInfo.status === 'complete' && tab.url) {
    // Skip chrome:// and extension pages
    if (tab.url.startsWith('chrome://') || tab.url.startsWith('chrome-extension://')) {
      return;
    }
    
    // Check if tracking is globally active
    const result = await chrome.storage.sync.get(['isTrackingActive']);
    
    if (result.isTrackingActive) {
      console.log('🔄 Page loaded, auto-injecting eye tracking on:', tab.url);
      
      // Get settings
      const settings = await chrome.storage.sync.get({
        hoverEnabled: true,
        clickEnabled: true,
        dwellTime: 2,
        scrollZone: 100,
        scrollSpeed: 20,
        showControlPanel: true
      });
      
      // Auto-inject on the new page
      try {
        await injectEyeTracking(tabId, settings);
        console.log('✅ Auto-injected on new page');
        
        // Update badge to show active state
        chrome.action.setBadgeText({ text: 'ON', tabId: tabId });
        chrome.action.setBadgeBackgroundColor({ color: '#4CAF50', tabId: tabId });
      } catch (error) {
        console.error('Failed to auto-inject:', error);
      }
    }
  }
});

// Listen for storage changes to update badge across all tabs
chrome.storage.onChanged.addListener(async (changes, namespace) => {
  if (changes.isTrackingActive) {
    const isActive = changes.isTrackingActive.newValue;
    
    // Update badge on all tabs
    const tabs = await chrome.tabs.query({});
    for (const tab of tabs) {
      if (isActive) {
        chrome.action.setBadgeText({ text: 'ON', tabId: tab.id });
        chrome.action.setBadgeBackgroundColor({ color: '#4CAF50', tabId: tab.id });
      } else {
        chrome.action.setBadgeText({ text: '', tabId: tab.id });
      }
    }
  }
});

// Function to inject eye tracking (reusable)
async function injectEyeTracking(tabId, settings) {
  // First, inject GazeCloudAPI using MAIN world (bypasses all CSP)
  await chrome.scripting.executeScript({
    target: { tabId: tabId },
    world: 'MAIN',
    func: () => {
      return new Promise((resolve, reject) => {
        const script = document.createElement('script');
        script.src = 'https://api.gazerecorder.com/GazeCloudAPI.js';
        script.onload = () => {
          console.log('✅ GazeCloudAPI loaded');
          resolve();
        };
        script.onerror = () => reject(new Error('Failed to load GazeCloudAPI'));
        document.head.appendChild(script);
      });
    }
  });
  
  // Then inject toolkit in MAIN world
  await chrome.scripting.executeScript({
    target: { tabId: tabId },
    world: 'MAIN',
    files: ['eye-tracking-toolkit.js']
  });
  
  console.log('✅ Scripts injected successfully');
  
  // Now configure and start in MAIN world
  await chrome.scripting.executeScript({
    target: { tabId: tabId },
    world: 'MAIN',
    func: (settings) => {
      if (window.EyeTrackingToolkit) {
        console.log('✅ Configuring toolkit...');
        window.EyeTrackingToolkit.config.hoverEnabled = settings.hoverEnabled;
        window.EyeTrackingToolkit.config.clickEnabled = settings.clickEnabled;
        window.EyeTrackingToolkit.config.dwellDuration = settings.dwellTime * 1000;
        window.EyeTrackingToolkit.config.scrollZoneSize = settings.scrollZone;
        window.EyeTrackingToolkit.config.scrollSpeedMultiplier = settings.scrollSpeed;
        window.EyeTrackingToolkit.config.showControlPanel = settings.showControlPanel;
        document.documentElement.style.setProperty('--et-scroll-zone-size', settings.scrollZone + 'px');
        window.EyeTrackingToolkit.start();
        console.log('🎉 Eye tracking started!');
      }
    },
    args: [settings]
  });
}

// Listen for messages from popup or content script
chrome.runtime.onMessage.addListener(async (request, sender, sendResponse) => {
  if (request.action === 'extensionInstalled') {
    sendResponse({installed: true});
    return true;
  }
  
  if (request.action === 'injectScripts') {
    try {
      console.log('Background: Injecting scripts into tab', request.tabId);
      
      // Use the reusable injection function
      await injectEyeTracking(request.tabId, request.settings);
      
      // Set global tracking state to active
      await chrome.storage.sync.set({ isTrackingActive: true });
      
      sendResponse({ success: true });
    } catch (error) {
      console.error('Background: Error injecting scripts:', error);
      sendResponse({ success: false, error: error.message });
    }
    return true;
  }
  
  if (request.action === 'stopTracking') {
    try {
      console.log('Background: Stopping eye tracking');
      
      // Set global tracking state to inactive
      await chrome.storage.sync.set({ isTrackingActive: false });
      
      // Stop tracking on the current tab
      await chrome.scripting.executeScript({
        target: { tabId: request.tabId },
        world: 'MAIN',
        func: () => {
          if (window.EyeTrackingToolkit && window.EyeTrackingToolkit.stop) {
            window.EyeTrackingToolkit.stop();
            console.log('🛑 Eye tracking stopped');
          }
        }
      });
      
      sendResponse({ success: true });
    } catch (error) {
      console.error('Background: Error stopping tracking:', error);
      sendResponse({ success: false, error: error.message });
    }
    return true;
  }
  
  return true;
});

// Handle extension icon click
chrome.action.onClicked.addListener((tab) => {
  // Open popup (default behavior)
});
