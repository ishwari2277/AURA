/**
 * ============================================
 * EYE TRACKING CONFIGURATION FILE
 * ============================================
 * 
 * This file contains all configurable settings for the eye tracking system.
 * Modify these values to customize behavior for different websites.
 * No code changes needed - just update the values!
 */

const EYE_TRACKING_CONFIG = {
  
  // ==========================================
  // SCROLL SETTINGS
  // ==========================================
  
  scroll: {
    /**
     * Scroll zone size - Area at top/bottom that triggers scrolling
     * Range: 50-300 pixels
     * Recommended: 100px for desktop, 150px for touch devices
     */
    zoneSize: 100,
    
    /**
     * Scroll speed multiplier - Controls how fast scrolling happens
     * Range: 5-50
     * Recommended: 20 for smooth scrolling, 35 for faster navigation
     */
    speedMultiplier: 20,
    
    /**
     * Minimum scroll speed - Slowest scroll speed (pixels per frame)
     * Range: 1-10
     * Recommended: 3
     */
    minSpeed: 3,
    
    /**
     * Maximum scroll speed - Fastest scroll speed (pixels per frame)
     * Range: 10-50
     * Recommended: 25
     */
    maxSpeed: 25
  },
  
  // ==========================================
  // CLICK/DWELL SETTINGS
  // ==========================================
  
  click: {
    /**
     * Dwell duration - How long to look at element before clicking (milliseconds)
     * Range: 500-5000ms (0.5-5 seconds)
     * Recommended: 2000ms (2 seconds) for accessibility
     */
    dwellDuration: 2000,
    
    /**
     * Enable hover effects - Show outline on elements when looking at them
     * Values: true | false
     * Recommended: true
     */
    hoverEnabled: true,
    
    /**
     * Enable dwell-to-click - Automatically click after dwelling
     * Values: true | false
     * Recommended: true for hands-free mode
     */
    clickEnabled: true,
    
    /**
     * Show dwell progress bar - Visual indicator of dwell progress
     * Values: true | false
     * Recommended: true
     */
    showProgress: true
  },
  
  // ==========================================
  // VISUAL SETTINGS
  // ==========================================
  
  visual: {
    /**
     * Bubble radius - Half of the bubble size (pixels)
     * Note: Bubble size = radius * 2
     * Range: 25-75
     * Recommended: 50 (100px bubble)
     */
    bubbleRadius: 50,
    
    /**
     * Show virtual cursor - Small dot at exact gaze position
     * Values: true | false
     * Recommended: true
     */
    showVirtualCursor: true,
    
    /**
     * Hide real cursor - Hide system cursor when eye tracking active
     * Values: true | false
     * Recommended: true for immersive experience
     */
    hideRealCursor: true,
    
    /**
     * Hover outline color - RGBA color for element outline
     * Format: 'rgba(r, g, b, a)'
     * Recommended: 'rgba(59, 130, 246, 0.5)' (blue)
     */
    hoverOutlineColor: 'rgba(59, 130, 246, 0.5)',
    
    /**
     * Hover outline width - Width of hover outline (pixels)
     * Range: 1-5
     * Recommended: 2
     */
    hoverOutlineWidth: 2
  },
  
  // ==========================================
  // INTERACTION SETTINGS
  // ==========================================
  
  interaction: {
    /**
     * Keyboard shortcut for clicking - Key to press for instant click
     * Values: 'Space', 'Enter', 'Control', etc.
     * Recommended: 'Space'
     */
    clickKey: 'Space',
    
    /**
     * Enable smooth scrolling - Use smooth scroll behavior
     * Values: true | false
     * Recommended: false (use instant scroll for eye tracking)
     */
    smoothScroll: false,
    
    /**
     * Click animation duration - How long click animation lasts (milliseconds)
     * Range: 50-500
     * Recommended: 100
     */
    clickAnimationDuration: 100
  },
  
  // ==========================================
  // CALIBRATION SETTINGS
  // ==========================================
  
  calibration: {
    /**
     * Auto-hide UI during calibration - Hide navbar and panels
     * Values: true | false
     * Recommended: true
     */
    autoHideUI: true,
    
    /**
     * Show calibration message - Display instructions during calibration
     * Values: true | false
     * Recommended: true
     */
    showInstructions: true
  },
  
  // ==========================================
  // DEBUGGING SETTINGS
  // ==========================================
  
  debug: {
    /**
     * Enable console logging - Show debug messages in console
     * Values: true | false
     * Recommended: true during development, false in production
     */
    enableLogging: true,
    
    /**
     * Show scroll zones - Display red/green scroll trigger zones
     * Values: true | false
     * Recommended: true for development, false for production
     */
    showScrollZones: true,
    
    /**
     * Show gaze coordinates - Display X,Y coordinates in panel
     * Values: true | false
     * Recommended: true
     */
    showCoordinates: true
  },
  
  // ==========================================
  // WEBSITE-SPECIFIC OVERRIDES
  // ==========================================
  
  /**
   * Website-specific configurations
   * Add custom settings for specific domains
   */
  websiteOverrides: {
    // Example: Different settings for YouTube
    'youtube.com': {
      scroll: {
        zoneSize: 150,
        speedMultiplier: 30
      },
      click: {
        dwellDuration: 1500
      }
    },
    
    // Example: Different settings for reading sites
    'medium.com': {
      scroll: {
        zoneSize: 80,
        speedMultiplier: 15,
        minSpeed: 2,
        maxSpeed: 15
      },
      click: {
        dwellDuration: 2500
      }
    },
    
    // Example: Fast settings for dashboards
    'dashboard.example.com': {
      scroll: {
        zoneSize: 120,
        speedMultiplier: 35
      },
      click: {
        dwellDuration: 1000
      }
    }
  }
};

/**
 * ============================================
 * PRESET CONFIGURATIONS
 * ============================================
 * 
 * Quick presets for common use cases
 * Load with: applyPreset('preset-name')
 */

const EYE_TRACKING_PRESETS = {
  
  // Balanced settings for general use
  'default': {
    scroll: { zoneSize: 100, speedMultiplier: 20, minSpeed: 3, maxSpeed: 25 },
    click: { dwellDuration: 2000, hoverEnabled: true, clickEnabled: true }
  },
  
  // Fast-paced for experienced users
  'fast': {
    scroll: { zoneSize: 120, speedMultiplier: 35, minSpeed: 5, maxSpeed: 40 },
    click: { dwellDuration: 1000, hoverEnabled: true, clickEnabled: true }
  },
  
  // Slow and precise for accessibility
  'accessible': {
    scroll: { zoneSize: 150, speedMultiplier: 12, minSpeed: 2, maxSpeed: 15 },
    click: { dwellDuration: 3000, hoverEnabled: true, clickEnabled: true }
  },
  
  // Reading-optimized (smooth, slow scrolling)
  'reading': {
    scroll: { zoneSize: 80, speedMultiplier: 10, minSpeed: 2, maxSpeed: 12 },
    click: { dwellDuration: 2500, hoverEnabled: true, clickEnabled: true }
  },
  
  // Gaming/interactive (fast response)
  'gaming': {
    scroll: { zoneSize: 150, speedMultiplier: 40, minSpeed: 8, maxSpeed: 50 },
    click: { dwellDuration: 800, hoverEnabled: true, clickEnabled: true }
  },
  
  // Presentation mode (no clicking, scroll only)
  'presentation': {
    scroll: { zoneSize: 200, speedMultiplier: 15, minSpeed: 3, maxSpeed: 20 },
    click: { dwellDuration: 0, hoverEnabled: false, clickEnabled: false }
  }
};

/**
 * ============================================
 * HELPER FUNCTIONS
 * ============================================
 */

/**
 * Get current website hostname
 */
function getCurrentWebsite() {
  return window.location.hostname;
}

/**
 * Check if website has specific overrides
 */
function hasWebsiteOverride() {
  const hostname = getCurrentWebsite();
  return EYE_TRACKING_CONFIG.websiteOverrides.hasOwnProperty(hostname);
}

/**
 * Get configuration for current website
 * Automatically applies overrides if they exist
 */
function getConfigForCurrentWebsite() {
  const hostname = getCurrentWebsite();
  const baseConfig = { ...EYE_TRACKING_CONFIG };
  
  if (hasWebsiteOverride()) {
    const override = EYE_TRACKING_CONFIG.websiteOverrides[hostname];
    
    // Deep merge override with base config
    if (override.scroll) {
      baseConfig.scroll = { ...baseConfig.scroll, ...override.scroll };
    }
    if (override.click) {
      baseConfig.click = { ...baseConfig.click, ...override.click };
    }
    
    console.log(`✅ Applied website-specific config for: ${hostname}`);
  }
  
  return baseConfig;
}

/**
 * Apply a preset configuration
 */
function applyPreset(presetName) {
  if (!EYE_TRACKING_PRESETS.hasOwnProperty(presetName)) {
    console.error(`❌ Preset "${presetName}" not found!`);
    return false;
  }
  
  const preset = EYE_TRACKING_PRESETS[presetName];
  
  // Apply scroll settings
  if (preset.scroll) {
    if (preset.scroll.zoneSize) scrollZoneSize = preset.scroll.zoneSize;
    if (preset.scroll.speedMultiplier) scrollSpeedMultiplier = preset.scroll.speedMultiplier;
    if (preset.scroll.minSpeed) minScrollSpeed = preset.scroll.minSpeed;
    if (preset.scroll.maxSpeed) maxScrollSpeed = preset.scroll.maxSpeed;
  }
  
  // Apply click settings
  if (preset.click) {
    if (preset.click.dwellDuration) dwellDuration = preset.click.dwellDuration;
    if (preset.click.hoverEnabled !== undefined) hoverEnabled = preset.click.hoverEnabled;
    if (preset.click.clickEnabled !== undefined) clickEnabled = preset.click.clickEnabled;
  }
  
  console.log(`✅ Applied preset: "${presetName}"`);
  return true;
}

/**
 * Export configuration as JSON
 */
function exportConfig() {
  const currentConfig = {
    scroll: {
      zoneSize: scrollZoneSize,
      speedMultiplier: scrollSpeedMultiplier,
      minSpeed: minScrollSpeed,
      maxSpeed: maxScrollSpeed
    },
    click: {
      dwellDuration: dwellDuration,
      hoverEnabled: hoverEnabled,
      clickEnabled: clickEnabled
    }
  };
  
  console.log('📋 Current Configuration:');
  console.log(JSON.stringify(currentConfig, null, 2));
  return currentConfig;
}

// ============================================
// USAGE EXAMPLES
// ============================================

/*

// Example 1: Apply a preset
applyPreset('fast');

// Example 2: Get config for current website (auto-applies overrides)
const config = getConfigForCurrentWebsite();

// Example 3: Export current settings
const mySettings = exportConfig();

// Example 4: Modify settings programmatically
scrollZoneSize = 150;
dwellDuration = 1500;

// Example 5: Check if website has custom settings
if (hasWebsiteOverride()) {
  console.log('This website has custom settings!');
}

*/
