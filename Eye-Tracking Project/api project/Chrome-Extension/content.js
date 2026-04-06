// Content script - injected into all web pages
// Prevent duplicate injection
if (window.eyeTrackingExtensionLoaded) {
  console.log('⚠️ Eye Tracking Content Script already loaded, skipping duplicate injection');
} else {
  window.eyeTrackingExtensionLoaded = true;
  console.log('👁️ Eye Tracking Content Script Loaded!', window.location.href);
}

let isEyeTrackingActive = false;
let toolkitInjected = false;

// Listen for messages from popup
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  console.log('Content script received message:', request.action);
  if (request.action === 'ping') {
    sendResponse({loaded: true});
  } else if (request.action === 'start') {
    startEyeTracking(request.settings);
    sendResponse({success: true});
  } else if (request.action === 'stop') {
    stopEyeTracking();
    sendResponse({success: true});
  } else if (request.action === 'getStatus') {
    sendResponse({isActive: isEyeTrackingActive});
  } else if (request.action === 'updateSetting') {
    updateSetting(request.key, request.value);
    sendResponse({success: true});
  }
  return true;
});

async function startEyeTracking(settings) {
  console.log('Content script: Starting eye tracking with settings:', settings);
  
  if (!toolkitInjected) {
    await injectToolkit(settings);
  } else {
    // Toolkit already injected, just start it
    executeInPageContext(`
      if (window.EyeTrackingToolkit) {
        window.EyeTrackingToolkit.config.hoverEnabled = ${settings.hoverEnabled};
        window.EyeTrackingToolkit.config.clickEnabled = ${settings.clickEnabled};
        window.EyeTrackingToolkit.config.dwellDuration = ${settings.dwellTime * 1000};
        window.EyeTrackingToolkit.config.scrollZoneSize = ${settings.scrollZone};
        window.EyeTrackingToolkit.config.scrollSpeedMultiplier = ${settings.scrollSpeed};
        window.EyeTrackingToolkit.config.showControlPanel = ${settings.showControlPanel};
        document.documentElement.style.setProperty('--et-scroll-zone-size', '${settings.scrollZone}px');
        window.EyeTrackingToolkit.start();
        console.log('Eye tracking restarted');
      }
    `);
    isEyeTrackingActive = true;
  }
}

function stopEyeTracking() {
  console.log('Content script: Stopping eye tracking');
  executeInPageContext(`
    if (window.EyeTrackingToolkit) {
      window.EyeTrackingToolkit.stop();
      console.log('Eye tracking stopped');
    }
  `);
  isEyeTrackingActive = false;
}

// Execute code in the page context (not isolated content script context)
function executeInPageContext(code) {
  const script = document.createElement('script');
  script.textContent = code;
  (document.head || document.documentElement).appendChild(script);
  script.remove();
}

async function injectToolkit(settings) {
  console.log('🚀 NEW VERSION - Content script: Injecting toolkit into page');
  
  try {
    // Fetch toolkit script content (from extension resources - no CORS issue)
    console.log('📥 NEW METHOD: Fetching Eye Tracking Toolkit from extension...');
    const toolkitUrl = chrome.runtime.getURL('eye-tracking-toolkit.js');
    const toolkitResponse = await fetch(toolkitUrl);
    const toolkitScriptText = await toolkitResponse.text();
    console.log('✅ Toolkit fetched successfully');
    
    // Inject a script that will load GazeCloudAPI from page context (bypasses extension CSP)
    // Then inject toolkit inline, then configure and start
    const injectionScript = document.createElement('script');
    injectionScript.textContent = `
      (function() {
        console.log('📦 Injecting from page context...');
        
        // Load GazeCloudAPI using script tag (works in page context)
        const gazeScript = document.createElement('script');
        gazeScript.src = 'https://api.gazerecorder.com/GazeCloudAPI.js';
        gazeScript.onload = function() {
          console.log('✅ GazeCloudAPI loaded');
          
          // Now inject toolkit inline
          const toolkitScript = document.createElement('script');
          toolkitScript.textContent = ${JSON.stringify(toolkitScriptText)};
          document.head.appendChild(toolkitScript);
          console.log('✅ Toolkit injected');
          
          // Configure and start
          setTimeout(function() {
            if (window.EyeTrackingToolkit) {
              console.log('✅ Configuring and starting toolkit...');
              window.EyeTrackingToolkit.config.hoverEnabled = ${settings.hoverEnabled};
              window.EyeTrackingToolkit.config.clickEnabled = ${settings.clickEnabled};
              window.EyeTrackingToolkit.config.dwellDuration = ${settings.dwellTime * 1000};
              window.EyeTrackingToolkit.config.scrollZoneSize = ${settings.scrollZone};
              window.EyeTrackingToolkit.config.scrollSpeedMultiplier = ${settings.scrollSpeed};
              window.EyeTrackingToolkit.config.showControlPanel = ${settings.showControlPanel};
              document.documentElement.style.setProperty('--et-scroll-zone-size', '${settings.scrollZone}px');
              window.EyeTrackingToolkit.start();
              console.log('🎉 Eye tracking started successfully!');
            } else {
              console.error('❌ EyeTrackingToolkit not found');
            }
          }, 500);
        };
        gazeScript.onerror = function() {
          console.error('❌ Failed to load GazeCloudAPI');
        };
        document.head.appendChild(gazeScript);
      })();
    `;
    
    (document.head || document.documentElement).appendChild(injectionScript);
    console.log('✅ Injection script added to page!');
    
    toolkitInjected = true;
    isEyeTrackingActive = true;
    
  } catch (error) {
    console.error('❌ Failed to inject toolkit:', error);
  }
}

function updateSetting(key, value) {
  console.log('Content script: Updating setting', key, '=', value);
  
  let code = '';
  switch(key) {
    case 'hoverEnabled':
      code = `
        if (window.EyeTrackingToolkit) {
          window.EyeTrackingToolkit.config.hoverEnabled = ${value};
          console.log('Hover enabled:', ${value});
        }
      `;
      break;
    case 'clickEnabled':
      code = `
        if (window.EyeTrackingToolkit) {
          window.EyeTrackingToolkit.config.clickEnabled = ${value};
          console.log('Click enabled:', ${value});
        }
      `;
      break;
    case 'dwellTime':
      code = `
        if (window.EyeTrackingToolkit) {
          window.EyeTrackingToolkit.config.dwellDuration = ${value * 1000};
          window.EyeTrackingToolkit.updateDwellTime(${value});
          console.log('Dwell time:', ${value}s);
        }
      `;
      break;
    case 'scrollZone':
      code = `
        if (window.EyeTrackingToolkit) {
          window.EyeTrackingToolkit.config.scrollZoneSize = ${value};
          window.EyeTrackingToolkit.updateScrollZone(${value});
          console.log('Scroll zone:', ${value}px);
        }
      `;
      break;
    case 'scrollSpeed':
      code = `
        if (window.EyeTrackingToolkit) {
          window.EyeTrackingToolkit.config.scrollSpeedMultiplier = ${value};
          window.EyeTrackingToolkit.updateScrollSpeed(${value});
          console.log('Scroll speed:', ${value});
        }
      `;
      break;
    case 'showControlPanel':
      code = `
        if (window.EyeTrackingToolkit) {
          window.EyeTrackingToolkit.config.showControlPanel = ${value};
          const panel = document.querySelector('.et-control-panel');
          if (panel) {
            panel.style.display = ${value} ? 'block' : 'none';
          }
          console.log('Control panel:', ${value});
        }
      `;
      break;
  }
  
  if (code) {
    executeInPageContext(code);
  }
}

// Auto-inject on page load if user had it active before (optional feature)
// Uncomment below if you want eye tracking to auto-start on page navigation
/*
chrome.storage.sync.get(['autoStart'], function(result) {
  if (result.autoStart) {
    chrome.storage.sync.get({
      hoverEnabled: true,
      clickEnabled: true,
      dwellTime: 2,
      scrollZone: 100,
      scrollSpeed: 20,
      showControlPanel: true
    }, function(settings) {
      startEyeTracking(settings);
    });
  }
});
*/
