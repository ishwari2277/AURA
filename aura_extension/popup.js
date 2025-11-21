// popup.js - Extension popup interface script

// Check WebSocket connection status
chrome.runtime.sendMessage({ type: 'CHECK_STATUS' }, (response) => {
  const wsStatusDot = document.getElementById('ws-status');
  const wsText = document.getElementById('ws-text');
  
  if (response && response.connected) {
    wsStatusDot.classList.add('connected');
    wsText.textContent = 'Connected';
  } else {
    wsStatusDot.classList.add('disconnected');
    wsText.textContent = 'Disconnected';
  }
});

// Voice system status (always ready when extension is loaded)
document.getElementById('voice-status').classList.add('connected');
document.getElementById('voice-text').textContent = 'Active';

// Listen for command updates from background script
chrome.storage.local.get(['lastCommand'], (result) => {
  if (result.lastCommand) {
    updateLastCommand(result.lastCommand);
  }
});

// Listen for storage changes
chrome.storage.onChanged.addListener((changes, namespace) => {
  if (changes.lastCommand) {
    updateLastCommand(changes.lastCommand.newValue);
  }
});

function updateLastCommand(command) {
  const commandEl = document.getElementById('last-command');
  if (command && command.trim()) {
    commandEl.textContent = command;
    commandEl.classList.remove('empty');
  } else {
    commandEl.textContent = 'Waiting for command...';
    commandEl.classList.add('empty');
  }
}

// Help button - open commands documentation
document.getElementById('help-button').addEventListener('click', () => {
  chrome.tabs.create({
    url: 'https://github.com/HarshadaSonawane13/voice_based_interaction#supported-commands'
  });
});

// Periodic status check
setInterval(() => {
  chrome.runtime.sendMessage({ type: 'CHECK_STATUS' }, (response) => {
    const wsStatusDot = document.getElementById('ws-status');
    const wsText = document.getElementById('ws-text');
    
    if (response && response.connected) {
      if (!wsStatusDot.classList.contains('connected')) {
        wsStatusDot.classList.remove('disconnected');
        wsStatusDot.classList.add('connected');
        wsText.textContent = 'Connected';
      }
    } else {
      if (!wsStatusDot.classList.contains('disconnected')) {
        wsStatusDot.classList.remove('connected');
        wsStatusDot.classList.add('disconnected');
        wsText.textContent = 'Disconnected';
      }
    }
  });
}, 3000);
