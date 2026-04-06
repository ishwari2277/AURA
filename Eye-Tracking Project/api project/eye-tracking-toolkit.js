/**
 * GazeCloud Eye Tracking Toolkit
 * Version: 1.0.0
 * 
 * Easy integration for any website - just add this script!
 * Features: Auto-scroll, Hover effects, Dwell-to-click, Configurable settings
 * 
 * USAGE:
 * 1. Add this script to your HTML: <script src="eye-tracking-toolkit.js"></script>
 * 2. The toolkit will auto-initialize and add controls to your page
 * 3. Click "Start Tracking" to begin
 */

(function() {
  'use strict';
  
  // ============================================
  // CONFIGURATION - Customize these values
  // ============================================
  const CONFIG = {
    // Scroll settings
    scrollZoneSize: 100,        // Scroll trigger zone size (pixels)
    scrollSpeedMultiplier: 20,  // Scroll speed multiplier
    minScrollSpeed: 3,          // Minimum scroll speed
    maxScrollSpeed: 25,         // Maximum scroll speed
    
    // Click/Dwell settings
    dwellDuration: 2000,        // Dwell time for click (milliseconds)
    hoverEnabled: true,         // Hover detection on/off
    clickEnabled: true,         // Dwell-to-click on/off
    
    // Bubble settings
    bubbleRadius: 50,           // Half of bubble size (100px / 2)
    
    // Performance settings
    scrollCheckInterval: 100,   // Check scroll every 100ms
    hoverCheckInterval: 50,     // Check hover every 50ms
    displayUpdateInterval: 200, // Update display every 200ms
    
    // UI settings
    showControlPanel: true,     // Show/hide control panel
    controlPanelPosition: 'top-right', // 'top-right', 'top-left', 'bottom-right', 'bottom-left'
  };
  
  // ============================================
  // STATE VARIABLES
  // ============================================
  let currentScrollSpeed = 0;
  let currentScrollDirection = null;
  let scrollAnimationFrame = null;
  let lastGazeData = null;
  let isCalibrated = false;
  let currentHoveredElement = null;
  let dwellStartTime = null;
  let lastCursorX = 0;
  let lastCursorY = 0;
  let lastScrollCheckTime = 0;
  let lastHoverCheckTime = 0;
  let lastDisplayUpdateTime = 0;
  let lastElementInfo = "";
  let lastElementInfoElement = null;
  
  // ============================================
  // INJECT CSS STYLES
  // ============================================
  function injectStyles() {
    const style = document.createElement('style');
    style.id = 'eye-tracking-toolkit-styles';
    style.textContent = `
      /* Eye Tracking Bubble */
      #et-gaze {
        position: fixed;
        display: none;
        width: 100px;
        height: 100px;
        border-radius: 50%;
        border: solid 3px #3b82f6;
        background: radial-gradient(circle, rgba(59, 130, 246, 0.6) 0%, rgba(59, 130, 246, 0.3) 50%, rgba(59, 130, 246, 0.1) 70%);
        box-shadow: 0 0 30px 8px rgba(59, 130, 246, 0.8);
        pointer-events: none;
        z-index: 999999;
        left: 0;
        top: 0;
        will-change: transform;
      }
      
      #et-gaze::after {
        content: '';
        position: absolute;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
        width: 10px;
        height: 10px;
        background: #3b82f6;
        border-radius: 50%;
        box-shadow: 0 0 10px rgba(59, 130, 246, 0.8);
      }
      
      /* Virtual Cursor */
      #et-virtual-cursor {
        position: fixed;
        width: 20px;
        height: 20px;
        border-radius: 50%;
        background: rgba(59, 130, 246, 0.8);
        border: 2px solid white;
        box-shadow: 0 0 10px rgba(0, 0, 0, 0.3);
        pointer-events: none;
        z-index: 999998;
        display: none;
        left: 0;
        top: 0;
        will-change: transform;
      }
      
      #et-virtual-cursor.clicking {
        background: rgba(79, 70, 229, 1);
      }
      
      /* Scroll Zones */
      .et-scroll-zone-top, .et-scroll-zone-bottom {
        position: fixed;
        left: 0;
        width: 100%;
        height: var(--et-scroll-zone-size, 100px);
        pointer-events: none;
        z-index: 999;
        opacity: 0;
        transition: opacity 0.3s ease;
      }
      
      .et-scroll-zone-top {
        top: 0;
        background: linear-gradient(to bottom, rgba(255,0,0,0.3), transparent);
        border-bottom: 2px dashed rgba(255,0,0,0.5);
      }
      
      .et-scroll-zone-bottom {
        bottom: 0;
        background: linear-gradient(to top, rgba(0,255,0,0.3), transparent);
        border-top: 2px dashed rgba(0,255,0,0.5);
      }
      
      body.et-scrolling-up .et-scroll-zone-top,
      body.et-scrolling-down .et-scroll-zone-bottom {
        opacity: 0.8;
      }
      
      /* Control Panel */
      .et-control-panel {
        position: fixed;
        background: white;
        padding: 20px;
        border-radius: 12px;
        box-shadow: 0 4px 12px rgba(0,0,0,0.15);
        z-index: 10000;
        max-width: 320px;
        font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
        font-size: 14px;
      }
      
      .et-control-panel.top-right {
        top: 20px;
        right: 20px;
      }
      
      .et-control-panel.top-left {
        top: 20px;
        left: 20px;
      }
      
      .et-control-panel.bottom-right {
        bottom: 20px;
        right: 20px;
      }
      
      .et-control-panel.bottom-left {
        bottom: 20px;
        left: 20px;
      }
      
      body.et-calibrating .et-control-panel {
        display: none !important;
      }
      
      /* Hide website navigation and headers during calibration */
      body.et-calibrating nav,
      body.et-calibrating header,
      body.et-calibrating .navbar,
      body.et-calibrating .nav,
      body.et-calibrating .header,
      body.et-calibrating [role="navigation"],
      body.et-calibrating [role="banner"] {
        opacity: 0 !important;
        pointer-events: none !important;
      }
      
      /* But keep calibration canvas visible! */
      body.et-calibrating #webgazerVideoCanvas,
      body.et-calibrating #webgazerFaceOverlay,
      body.et-calibrating #webgazerFaceFeedbackBox,
      body.et-calibrating canvas {
        opacity: 1 !important;
        pointer-events: auto !important;
        z-index: 999999 !important;
      }
      
      .et-control-panel h6 {
        margin: 0 0 15px 0;
        color: #111827;
        font-weight: 600;
        font-size: 16px;
      }
      
      .et-control-panel button {
        width: 100%;
        padding: 8px 16px;
        margin: 5px 0;
        border: none;
        border-radius: 6px;
        font-weight: 500;
        cursor: pointer;
        font-size: 14px;
        transition: all 0.2s;
      }
      
      .et-btn-start {
        background: #10b981;
        color: white;
      }
      
      .et-btn-start:hover {
        background: #059669;
      }
      
      .et-btn-stop {
        background: #ef4444;
        color: white;
      }
      
      .et-btn-stop:hover {
        background: #dc2626;
      }
      
      .et-settings {
        margin-top: 15px;
        padding-top: 15px;
        border-top: 1px solid #e5e7eb;
      }
      
      .et-settings label {
        display: block;
        margin: 10px 0 5px 0;
        color: #374151;
        font-weight: 500;
      }
      
      .et-checkbox {
        display: flex;
        align-items: center;
        margin: 8px 0;
      }
      
      .et-checkbox input {
        margin-right: 8px;
      }
      
      .et-slider {
        width: 100%;
        margin: 5px 0;
      }
      
      .et-gaze-data {
        font-size: 12px;
        color: #6b7280;
        margin-top: 15px;
        padding: 10px;
        background: #f9fafb;
        border-radius: 6px;
      }
      
      .et-gaze-data p {
        margin: 5px 0;
      }
      
      #et-dwell-progress {
        margin-top: 8px;
      }
      
      #et-dwell-progress-label {
        font-size: 11px;
        margin-bottom: 3px;
        color: #6b7280;
      }
      
      #et-dwell-progress-bar-container {
        background: #e5e7eb;
        border-radius: 10px;
        height: 8px;
        overflow: hidden;
      }
      
      #et-dwell-progress-bar {
        background: linear-gradient(90deg, #3b82f6, #8b5cf6);
        height: 100%;
        width: 0%;
        transition: width 0.1s linear;
      }
    `;
    document.head.appendChild(style);
    
    // Set CSS variable
    document.documentElement.style.setProperty('--et-scroll-zone-size', CONFIG.scrollZoneSize + 'px');
  }
  
  // ============================================
  // INJECT HTML ELEMENTS
  // ============================================
  function injectHTML() {
    // Create container
    const container = document.createElement('div');
    container.id = 'eye-tracking-toolkit';
    
    container.innerHTML = `
      <!-- Scroll Zone Indicators -->
      <div class="et-scroll-zone-top"></div>
      <div class="et-scroll-zone-bottom"></div>
      
      <!-- Gaze Indicator -->
      <div id="et-gaze"></div>
      
      <!-- Virtual Cursor -->
      <div id="et-virtual-cursor"></div>
      
      <!-- Control Panel -->
      ${CONFIG.showControlPanel ? `
      <div class="et-control-panel ${CONFIG.controlPanelPosition}">
        <h6>👁️ Eye Tracking</h6>
        <button class="et-btn-start" onclick="window.EyeTrackingToolkit.start()">
          ▶ Start Tracking
        </button>
        <button class="et-btn-stop" onclick="window.EyeTrackingToolkit.stop()">
          ⏹ Stop Tracking
        </button>
        
        <div class="et-settings">
          <label>⚙️ Settings</label>
          
          <div class="et-checkbox">
            <input type="checkbox" id="et-enable-hover" checked onchange="window.EyeTrackingToolkit.toggleHover()">
            <label for="et-enable-hover">Enable Hover Effects</label>
          </div>
          
          <div class="et-checkbox">
            <input type="checkbox" id="et-enable-click" checked onchange="window.EyeTrackingToolkit.toggleClick()">
            <label for="et-enable-click">Dwell to Click</label>
          </div>
          
          <label for="et-dwell-time">
            Dwell Time: <span id="et-dwell-time-value">2.0</span>s
          </label>
          <input type="range" class="et-slider" id="et-dwell-time" min="0.5" max="5" step="0.5" value="2" 
                 oninput="window.EyeTrackingToolkit.updateDwellTime(this.value)">
          
          <label for="et-scroll-zone">
            Scroll Zone: <span id="et-scroll-zone-value">100</span>px
          </label>
          <input type="range" class="et-slider" id="et-scroll-zone" min="50" max="300" step="10" value="100" 
                 oninput="window.EyeTrackingToolkit.updateScrollZone(this.value)">
          
          <label for="et-scroll-speed">
            Scroll Speed: <span id="et-scroll-speed-value">20</span>
          </label>
          <input type="range" class="et-slider" id="et-scroll-speed" min="5" max="50" step="5" value="20" 
                 oninput="window.EyeTrackingToolkit.updateScrollSpeed(this.value)">
        </div>
        
        <div class="et-gaze-data">
          <p id="et-gaze-data"><strong>Gaze:</strong> Not tracking</p>
          <p id="et-hover-element" style="font-size: 11px; color: #3b82f6;"><strong>Hovering:</strong> None</p>
          <div id="et-dwell-progress" style="display: none;">
            <div id="et-dwell-progress-label">
              <strong>Dwell:</strong> <span id="et-dwell-percent">0</span>%
            </div>
            <div id="et-dwell-progress-bar-container">
              <div id="et-dwell-progress-bar"></div>
            </div>
          </div>
        </div>
      </div>
      ` : ''}
    `;
    
    document.body.appendChild(container);
  }
  
  // ============================================
  // CORE FUNCTIONS
  // ============================================
  
  function PlotGaze(GazeData) {
    if (!isCalibrated) return;
    
    lastGazeData = GazeData;
    const x = GazeData.GazeX;
    const y = GazeData.GazeY;
    
    lastCursorX = x;
    lastCursorY = y;
    
    // Update display less frequently
    const displayNow = Date.now();
    if (displayNow - lastDisplayUpdateTime > CONFIG.displayUpdateInterval) {
      lastDisplayUpdateTime = displayNow;
      const gazeDataEl = document.getElementById("et-gaze-data");
      if (gazeDataEl) {
        gazeDataEl.innerHTML = `<strong>Gaze:</strong> X: ${Math.round(x)} Y: ${Math.round(y)} State: ${GazeData.state}<br><strong>Calibrated:</strong> ${isCalibrated ? 'YES ✅' : 'NO ❌'}`;
      }
    }
    
    const gaze = document.getElementById("et-gaze");
    const virtualCursor = document.getElementById("et-virtual-cursor");
    
    if (!gaze) return;
    
    // Position bubble and cursor
    gaze.style.transform = `translate(${x - 50}px, ${y - 50}px)`;
    gaze.style.position = 'fixed';
    
    if (virtualCursor) {
      virtualCursor.style.transform = `translate(${x - 10}px, ${y - 10}px)`;
      virtualCursor.style.display = 'block';
    }
    
    // Show bubble for good tracking states
    if (GazeData.state === 0 || GazeData.state === 1) {
      gaze.style.display = 'block';
      
      const now = Date.now();
      
      // Hover/Click detection
      if ((CONFIG.hoverEnabled || CONFIG.clickEnabled) && now - lastHoverCheckTime > CONFIG.hoverCheckInterval) {
        lastHoverCheckTime = now;
        handleHoverAndClick(x, y);
      }
      
      // Scroll detection
      if (now - lastScrollCheckTime > CONFIG.scrollCheckInterval) {
        lastScrollCheckTime = now;
        
        const bubbleTop = y - CONFIG.bubbleRadius;
        const bubbleBottom = y + CONFIG.bubbleRadius;
        
        let scrollSpeed = 0;
        let scrollDirection = null;
        
        if (bubbleTop < CONFIG.scrollZoneSize) {
          const penetration = CONFIG.scrollZoneSize - bubbleTop;
          const penetrationRatio = Math.min(penetration / CONFIG.scrollZoneSize, 1);
          scrollSpeed = Math.max(CONFIG.minScrollSpeed, Math.min(CONFIG.maxScrollSpeed, CONFIG.scrollSpeedMultiplier * penetrationRatio));
          scrollDirection = 'up';
          document.body.classList.add('et-scrolling-up');
          document.body.classList.remove('et-scrolling-down');
        } else if (bubbleBottom > (window.innerHeight - CONFIG.scrollZoneSize)) {
          const bottomZoneStart = window.innerHeight - CONFIG.scrollZoneSize;
          const penetration = bubbleBottom - bottomZoneStart;
          const penetrationRatio = Math.min(penetration / CONFIG.scrollZoneSize, 1);
          scrollSpeed = Math.max(CONFIG.minScrollSpeed, Math.min(CONFIG.maxScrollSpeed, CONFIG.scrollSpeedMultiplier * penetrationRatio));
          scrollDirection = 'down';
          document.body.classList.add('et-scrolling-down');
          document.body.classList.remove('et-scrolling-up');
        } else {
          scrollSpeed = 0;
          scrollDirection = null;
          document.body.classList.remove('et-scrolling-up', 'et-scrolling-down');
        }
        
        currentScrollSpeed = scrollSpeed;
        currentScrollDirection = scrollDirection;
        
        if (!scrollAnimationFrame && (scrollSpeed > 0 && scrollDirection)) {
          startScrollAnimation();
        }
      }
    } else {
      gaze.style.display = 'none';
      document.body.classList.remove('et-scrolling-up', 'et-scrolling-down');
      stopScrolling();
    }
  }
  
  function startScrollAnimation() {
    function animate() {
      if (currentScrollSpeed === 0 || !currentScrollDirection) {
        stopScrolling();
        return;
      }
      
      const atTop = window.pageYOffset <= 0;
      const atBottom = window.pageYOffset + window.innerHeight >= document.body.scrollHeight - 1;
      
      if ((currentScrollDirection === 'up' && atTop) || (currentScrollDirection === 'down' && atBottom)) {
        stopScrolling();
        return;
      }
      
      if (currentScrollDirection === 'up') {
        window.scrollBy({ top: -currentScrollSpeed, behavior: 'auto' });
      } else if (currentScrollDirection === 'down') {
        window.scrollBy({ top: currentScrollSpeed, behavior: 'auto' });
      }
      
      scrollAnimationFrame = requestAnimationFrame(animate);
    }
    
    scrollAnimationFrame = requestAnimationFrame(animate);
  }
  
  function stopScrolling() {
    if (scrollAnimationFrame) {
      cancelAnimationFrame(scrollAnimationFrame);
      scrollAnimationFrame = null;
    }
    currentScrollSpeed = 0;
    currentScrollDirection = null;
  }
  
  function handleHoverAndClick(x, y) {
    const element = document.elementFromPoint(x, y);
    
    if (!element) {
      clearHover();
      return;
    }
    
    if (element !== currentHoveredElement) {
      const elementInfo = getElementInfo(element);
      const hoverEl = document.getElementById("et-hover-element");
      if (hoverEl) {
        hoverEl.innerHTML = `<strong>Hovering:</strong> ${elementInfo}`;
      }
    }
    
    if (CONFIG.hoverEnabled) {
      if (element !== currentHoveredElement) {
        clearHover();
        currentHoveredElement = element;
        simulateHover(element, true);
        dwellStartTime = null;
      }
    }
    
    if (CONFIG.clickEnabled && element === currentHoveredElement) {
      const now = Date.now();
      
      if (!dwellStartTime) {
        dwellStartTime = now;
      }
      
      const dwellTime = now - dwellStartTime;
      const progress = Math.min(dwellTime / CONFIG.dwellDuration, 1);
      const progressPercent = Math.round(progress * 100);
      
      const dwellProgressDiv = document.getElementById("et-dwell-progress");
      const dwellBar = document.getElementById("et-dwell-progress-bar");
      const dwellPercent = document.getElementById("et-dwell-percent");
      
      if (dwellProgressDiv && dwellBar && dwellPercent) {
        dwellProgressDiv.style.display = 'block';
        dwellBar.style.width = progressPercent + '%';
        dwellPercent.textContent = progressPercent;
      }
      
      const virtualCursor = document.getElementById("et-virtual-cursor");
      if (virtualCursor && dwellTime < CONFIG.dwellDuration) {
        const scale = 1 + progress * 0.8;
        virtualCursor.style.transform = `translate(${x - 10}px, ${y - 10}px) scale(${scale})`;
        const r = Math.round(59 + progress * 20);
        const g = Math.round(130 - progress * 60);
        virtualCursor.style.background = `rgba(${r}, ${g}, 246, ${0.8 + progress * 0.2})`;
      }
      
      if (dwellTime >= CONFIG.dwellDuration) {
        performClick(element, x, y);
        dwellStartTime = null;
        
        if (virtualCursor) {
          virtualCursor.style.transform = `translate(${x - 10}px, ${y - 10}px) scale(0.8)`;
          virtualCursor.classList.add('clicking');
          setTimeout(() => {
            virtualCursor.style.transform = `translate(${x - 10}px, ${y - 10}px) scale(1)`;
            virtualCursor.classList.remove('clicking');
          }, 200);
        }
        
        if (dwellProgressDiv) {
          setTimeout(() => {
            dwellProgressDiv.style.display = 'none';
          }, 300);
        }
      }
    } else {
      dwellStartTime = null;
      const dwellProgressDiv = document.getElementById("et-dwell-progress");
      if (dwellProgressDiv) {
        dwellProgressDiv.style.display = 'none';
      }
      
      const virtualCursor = document.getElementById("et-virtual-cursor");
      if (virtualCursor) {
        virtualCursor.style.transform = `translate(${lastCursorX - 10}px, ${lastCursorY - 10}px) scale(1)`;
        virtualCursor.style.background = 'rgba(59, 130, 246, 0.8)';
      }
    }
  }
  
  function getElementInfo(element) {
    if (!element) return "None";
    
    if (element === lastElementInfoElement) {
      return lastElementInfo;
    }
    
    let info = element.tagName;
    
    if (element.id) {
      info += "#" + element.id;
    }
    
    if (element.className && typeof element.className === 'string') {
      const classes = element.className.split(' ').slice(0, 2).join('.');
      if (classes) info += "." + classes;
    }
    
    const isClickable = element.tagName === 'A' || element.tagName === 'BUTTON' || 
                       element.onclick || element.style.cursor === 'pointer';
    if (isClickable) {
      info += " [CLICKABLE]";
    }
    
    lastElementInfoElement = element;
    lastElementInfo = info;
    
    return info;
  }
  
  function simulateHover(element, add) {
    if (!element) return;
    
    if (add) {
      const event = new MouseEvent('mouseenter', {
        view: window,
        bubbles: true,
        cancelable: true
      });
      element.dispatchEvent(event);
      element.classList.add('gaze-hover');
      element.style.outline = '2px solid rgba(59, 130, 246, 0.5)';
      element.style.outlineOffset = '2px';
    } else {
      const event = new MouseEvent('mouseleave', {
        view: window,
        bubbles: true,
        cancelable: true
      });
      element.dispatchEvent(event);
      element.classList.remove('gaze-hover');
      element.style.outline = '';
      element.style.outlineOffset = '';
    }
  }
  
  function clearHover() {
    if (currentHoveredElement) {
      simulateHover(currentHoveredElement, false);
      currentHoveredElement = null;
    }
    dwellStartTime = null;
  }
  
  function performClick(element, x, y) {
    if (!element) return;
    
    console.log('🖱️ Eye Tracking Click:', getElementInfo(element));
    
    const clickEvent = new MouseEvent('click', {
      view: window,
      bubbles: true,
      cancelable: true,
      clientX: x,
      clientY: y
    });
    
    element.dispatchEvent(clickEvent);
    
    if (element.tagName === 'A' && element.href) {
      const href = element.getAttribute('href');
      if (href && href !== '#' && !element.target) {
        if (href.startsWith('#')) {
          const target = document.querySelector(href);
          if (target) {
            target.scrollIntoView({ behavior: 'smooth' });
          }
        }
      }
    }
    
    element.style.transform = 'scale(0.95)';
    setTimeout(() => {
      element.style.transform = '';
    }, 100);
  }
  
  // ============================================
  // PUBLIC API
  // ============================================
  
  window.EyeTrackingToolkit = {
    start: function() {
      stopScrolling();
      clearHover();
      isCalibrated = false;
      document.body.classList.add('et-calibrating');
      
      const gaze = document.getElementById("et-gaze");
      const virtualCursor = document.getElementById("et-virtual-cursor");
      if (gaze) gaze.style.display = 'none';
      if (virtualCursor) virtualCursor.style.display = 'none';
      
      if (typeof GazeCloudAPI !== 'undefined') {
        GazeCloudAPI.StartEyeTracking();
      } else {
        console.error('GazeCloudAPI not loaded! Please include: <script src="https://api.gazerecorder.com/GazeCloudAPI.js"></script>');
      }
    },
    
    stop: function() {
      if (typeof GazeCloudAPI !== 'undefined') {
        GazeCloudAPI.StopEyeTracking();
      }
    },
    
    toggleHover: function() {
      CONFIG.hoverEnabled = document.getElementById('et-enable-hover').checked;
      if (!CONFIG.hoverEnabled) {
        clearHover();
      }
    },
    
    toggleClick: function() {
      CONFIG.clickEnabled = document.getElementById('et-enable-click').checked;
      if (!CONFIG.clickEnabled) {
        dwellStartTime = null;
      }
    },
    
    updateDwellTime: function(value) {
      CONFIG.dwellDuration = parseFloat(value) * 1000;
      const el = document.getElementById('et-dwell-time-value');
      if (el) el.textContent = parseFloat(value).toFixed(1);
    },
    
    updateScrollZone: function(value) {
      CONFIG.scrollZoneSize = parseInt(value);
      const el = document.getElementById('et-scroll-zone-value');
      if (el) el.textContent = value;
      document.documentElement.style.setProperty('--et-scroll-zone-size', CONFIG.scrollZoneSize + 'px');
    },
    
    updateScrollSpeed: function(value) {
      CONFIG.scrollSpeedMultiplier = parseInt(value);
      const el = document.getElementById('et-scroll-speed-value');
      if (el) el.textContent = value;
    },
    
    config: CONFIG
  };
  
  // ============================================
  // INITIALIZATION
  // ============================================
  
  function init() {
    // Check if GazeCloudAPI script is loaded
    if (typeof GazeCloudAPI === 'undefined') {
      console.warn('Eye Tracking Toolkit: GazeCloudAPI not found. Loading...');
      const script = document.createElement('script');
      script.src = 'https://api.gazerecorder.com/GazeCloudAPI.js';
      script.onload = function() {
        console.log('Eye Tracking Toolkit: GazeCloudAPI loaded successfully');
        setupGazeAPI();
      };
      document.head.appendChild(script);
    } else {
      setupGazeAPI();
    }
    
    // Inject styles and HTML
    injectStyles();
    injectHTML();
    
    // Keyboard shortcut
    document.addEventListener('keydown', function(e) {
      if (e.code === 'Space' && isCalibrated && currentHoveredElement) {
        e.preventDefault();
        performClick(currentHoveredElement, lastCursorX, lastCursorY);
      }
    });
    
    console.log('👁️ Eye Tracking Toolkit initialized');
  }
  
  function setupGazeAPI() {
    if (typeof GazeCloudAPI === 'undefined') return;
    
    GazeCloudAPI.OnCalibrationComplete = function() {
      console.log('✅ Eye Tracking Calibration Complete');
      isCalibrated = true;
      document.body.classList.remove('et-calibrating');
    };
    
    GazeCloudAPI.OnCamDenied = function() {
      console.log('❌ Camera access denied');
      isCalibrated = false;
      document.body.classList.remove('et-calibrating');
      alert('Camera access was denied. Eye tracking requires camera permission.');
    };
    
    GazeCloudAPI.OnError = function(msg) {
      console.log('⚠️ Error: ' + msg);
      isCalibrated = false;
      document.body.classList.remove('et-calibrating');
    };
    
    GazeCloudAPI.OnStopGazeFlow = function() {
      console.log('⛔ Eye tracking stopped');
      isCalibrated = false;
      stopScrolling();
      clearHover();
      document.body.classList.remove('et-scrolling-up', 'et-scrolling-down');
      
      const gaze = document.getElementById("et-gaze");
      const virtualCursor = document.getElementById("et-virtual-cursor");
      if (gaze) gaze.style.display = 'none';
      if (virtualCursor) virtualCursor.style.display = 'none';
    };
    
    GazeCloudAPI.UseClickRecalibration = true;
    GazeCloudAPI.OnResult = PlotGaze;
  }
  
  // Auto-initialize when DOM is ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
  
})();
