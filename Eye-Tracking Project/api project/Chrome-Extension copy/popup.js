// Popup script - handles UI interactions

let isActive = false;

// Load saved settings
chrome.storage.sync.get({
  hoverEnabled: true,
  clickEnabled: true,
  dwellTime: 2,
  scrollZone: 100,
  scrollSpeed: 20,
  showControlPanel: true
}, function(items) {
  document.getElementById('hoverEnabled').checked = items.hoverEnabled;
  document.getElementById('clickEnabled').checked = items.clickEnabled;
  document.getElementById('dwellTime').value = items.dwellTime;
  document.getElementById('scrollZone').value = items.scrollZone;
  document.getElementById('scrollSpeed').value = items.scrollSpeed;
  document.getElementById('showControlPanel').checked = items.showControlPanel;
  
  updateDisplayValues(items);
});

// Check if eye tracking is active on current tab
chrome.tabs.query({active: true, currentWindow: true}, function(tabs) {
  chrome.tabs.sendMessage(tabs[0].id, {action: 'getStatus'}, function(response) {
    if (response && response.isActive) {
      setActive(true);
    }
  });
});

// Start button
document.getElementById('startBtn').addEventListener('click', async function() {
  console.log('Start button clicked');
  
  const tabs = await chrome.tabs.query({active: true, currentWindow: true});
  const tab = tabs[0];
  
  console.log('Current tab:', tab.url);
  
  // Get current settings
  const settings = {
    hoverEnabled: document.getElementById('hoverEnabled').checked,
    clickEnabled: document.getElementById('clickEnabled').checked,
    dwellTime: parseFloat(document.getElementById('dwellTime').value),
    scrollZone: parseInt(document.getElementById('scrollZone').value),
    scrollSpeed: parseInt(document.getElementById('scrollSpeed').value),
    showControlPanel: document.getElementById('showControlPanel').checked
  };
  
  console.log('Settings:', settings);
  
  // Save settings
  await chrome.storage.sync.set(settings);
  
  try {
    console.log('🚀 Using NEW injection method via background script...');
    
    // Send injection request to background script (bypasses CSP)
    const response = await chrome.runtime.sendMessage({
      action: 'injectScripts',
      tabId: tab.id,
      settings: settings
    });
    
    console.log('Response from background:', response);
    
    if (response && response.success) {
      setActive(true);
      console.log('🎉 Eye tracking started successfully!');
    } else {
      throw new Error(response?.error || 'Failed to inject scripts');
    }
  } catch (error) {
    console.error('Error starting eye tracking:', error);
    alert('Error starting eye tracking. Please check the console for details.\n\nCommon issues:\n- Chrome internal pages (chrome://) are not supported\n- Make sure you\'re on a regular webpage\n- Try refreshing the page');
  }
});

// Stop button
document.getElementById('stopBtn').addEventListener('click', async function() {
  console.log('Stop button clicked');
  
  const tabs = await chrome.tabs.query({active: true, currentWindow: true});
  const tab = tabs[0];
  
  try {
    const response = await chrome.tabs.sendMessage(tab.id, {action: 'stop'});
    if (response && response.success) {
      setActive(false);
      console.log('Eye tracking stopped successfully!');
    }
  } catch (error) {
    console.error('Error stopping eye tracking:', error);
    setActive(false); // Set to inactive anyway
  }
});

// Settings change handlers
document.getElementById('hoverEnabled').addEventListener('change', function(e) {
  saveAndUpdateSetting('hoverEnabled', e.target.checked);
});

document.getElementById('clickEnabled').addEventListener('change', function(e) {
  saveAndUpdateSetting('clickEnabled', e.target.checked);
});

document.getElementById('dwellTime').addEventListener('input', function(e) {
  const value = parseFloat(e.target.value);
  document.getElementById('dwellValue').textContent = value.toFixed(1) + 's';
  saveAndUpdateSetting('dwellTime', value);
});

document.getElementById('scrollZone').addEventListener('input', function(e) {
  const value = parseInt(e.target.value);
  document.getElementById('scrollZoneValue').textContent = value + 'px';
  saveAndUpdateSetting('scrollZone', value);
});

document.getElementById('scrollSpeed').addEventListener('input', function(e) {
  const value = parseInt(e.target.value);
  document.getElementById('scrollSpeedValue').textContent = value;
  saveAndUpdateSetting('scrollSpeed', value);
});

document.getElementById('showControlPanel').addEventListener('change', function(e) {
  saveAndUpdateSetting('showControlPanel', e.target.checked);
});

function saveAndUpdateSetting(key, value) {
  const setting = {};
  setting[key] = value;
  chrome.storage.sync.set(setting);
  
  // Update active eye tracking
  chrome.tabs.query({active: true, currentWindow: true}, function(tabs) {
    chrome.tabs.sendMessage(tabs[0].id, {
      action: 'updateSetting',
      key: key,
      value: value
    });
  });
}

function setActive(active) {
  isActive = active;
  const indicator = document.getElementById('statusIndicator');
  const statusText = document.getElementById('statusText');
  const startBtn = document.getElementById('startBtn');
  const stopBtn = document.getElementById('stopBtn');
  
  if (active) {
    indicator.classList.remove('inactive');
    indicator.classList.add('active');
    statusText.textContent = 'Active';
    startBtn.style.display = 'none';
    stopBtn.style.display = 'block';
  } else {
    indicator.classList.remove('active');
    indicator.classList.add('inactive');
    statusText.textContent = 'Not Active';
    startBtn.style.display = 'block';
    stopBtn.style.display = 'none';
  }
}

function updateDisplayValues(settings) {
  document.getElementById('dwellValue').textContent = settings.dwellTime.toFixed(1) + 's';
  document.getElementById('scrollZoneValue').textContent = settings.scrollZone + 'px';
  document.getElementById('scrollSpeedValue').textContent = settings.scrollSpeed;
}
