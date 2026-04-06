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
    showControlPanel: true
  });
});

// Listen for messages from popup or content script
chrome.runtime.onMessage.addListener(async (request, sender, sendResponse) => {
  if (request.action === 'extensionInstalled') {
    sendResponse({installed: true});
    return true;
  }
  
  if (request.action === 'injectScripts') {
    try {
      console.log('Background: Injecting scripts into tab', request.tabId);
      
      // First, inject GazeCloudAPI using MAIN world (bypasses all CSP)
      await chrome.scripting.executeScript({
        target: { tabId: request.tabId },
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
        target: { tabId: request.tabId },
        world: 'MAIN',
        files: ['eye-tracking-toolkit.js']
      });
      
      console.log('✅ Scripts injected successfully');
      
      // Now configure and start in MAIN world
      await chrome.scripting.executeScript({
        target: { tabId: request.tabId },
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
        args: [request.settings]
      });
      
      sendResponse({ success: true });
    } catch (error) {
      console.error('Background: Error injecting scripts:', error);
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
