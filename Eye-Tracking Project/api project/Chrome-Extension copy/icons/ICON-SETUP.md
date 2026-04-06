# Icon Generation Guide

## Quick Setup Options

### Option 1: Use SVG (Simplest)
Chrome extensions support SVG icons. The `icon.svg` file in the icons folder will work for most purposes.

Update your manifest.json to use SVG:
```json
"icons": {
  "16": "icons/icon.svg",
  "32": "icons/icon.svg",
  "48": "icons/icon.svg",
  "128": "icons/icon.svg"
}
```

### Option 2: Generate PNG Files (Recommended for Chrome Web Store)

If you plan to publish to Chrome Web Store, you'll need PNG files. Here's how:

#### Method A: Online Converter (Fastest)
1. Go to: https://svgtopng.com/ or https://cloudconvert.com/svg-to-png
2. Upload `icons/icon.svg`
3. Convert to PNG at these sizes:
   - 16x16 pixels → Save as `icon16.png`
   - 32x32 pixels → Save as `icon32.png`
   - 48x48 pixels → Save as `icon48.png`
   - 128x128 pixels → Save as `icon128.png`
4. Save all files in `icons/` folder

#### Method B: Using Photoshop/GIMP/Figma
1. Open `icons/icon.svg` in your editor
2. Export as PNG at each required size
3. Save in `icons/` folder

#### Method C: Command Line (Requires ImageMagick or Inkscape)

**Using Inkscape:**
```bash
inkscape icon.svg --export-png=icon16.png --export-width=16 --export-height=16
inkscape icon.svg --export-png=icon32.png --export-width=32 --export-height=32
inkscape icon.svg --export-png=icon48.png --export-width=48 --export-height=48
inkscape icon.svg --export-png=icon128.png --export-width=128 --export-height=128
```

**Using ImageMagick:**
```bash
convert -background none -resize 16x16 icon.svg icon16.png
convert -background none -resize 32x32 icon.svg icon32.png
convert -background none -resize 48x48 icon.svg icon48.png
convert -background none -resize 128x128 icon.svg icon128.png
```

### Option 3: Use Simple Emoji Icons (Quick Testing)

For quick testing, you can use Chrome's emoji-based icons. Create a simple HTML canvas icon:

Create `icons/generate-icons.html`:
```html
<!DOCTYPE html>
<html>
<head><title>Generate Icons</title></head>
<body>
  <canvas id="canvas"></canvas>
  <script>
    const sizes = [16, 32, 48, 128];
    sizes.forEach(size => {
      const canvas = document.getElementById('canvas');
      canvas.width = size;
      canvas.height = size;
      const ctx = canvas.getContext('2d');
      
      // Blue gradient background
      const gradient = ctx.createLinearGradient(0, 0, size, size);
      gradient.addColorStop(0, '#3b82f6');
      gradient.addColorStop(1, '#8b5cf6');
      ctx.fillStyle = gradient;
      ctx.beginPath();
      ctx.arc(size/2, size/2, size/2, 0, Math.PI * 2);
      ctx.fill();
      
      // White eye
      ctx.fillStyle = 'white';
      ctx.beginPath();
      ctx.ellipse(size/2, size/2, size*0.35, size*0.22, 0, 0, Math.PI * 2);
      ctx.fill();
      
      // Blue iris
      ctx.fillStyle = '#3b82f6';
      ctx.beginPath();
      ctx.arc(size/2, size/2, size*0.14, 0, Math.PI * 2);
      ctx.fill();
      
      // Dark pupil
      ctx.fillStyle = '#1e3a8a';
      ctx.beginPath();
      ctx.arc(size/2, size/2, size*0.07, 0, Math.PI * 2);
      ctx.fill();
      
      // Download
      const link = document.createElement('a');
      link.download = `icon${size}.png`;
      link.href = canvas.toDataURL();
      link.click();
    });
  </script>
</body>
</html>
```

Open this file in Chrome and it will auto-download all 4 icon sizes.

## After Generating PNG Files

Update `manifest.json`:
```json
"icons": {
  "16": "icons/icon16.png",
  "32": "icons/icon32.png",
  "48": "icons/icon48.png",
  "128": "icons/icon128.png"
},
"action": {
  "default_icon": {
    "16": "icons/icon16.png",
    "32": "icons/icon32.png"
  }
}
```

## Current Status

✅ **SVG Icon Created**: `icons/icon.svg` (works immediately)  
⏳ **PNG Icons**: Need to be generated (see methods above)  
✅ **Manifest**: Already configured for PNG files

## Quick Test

The extension will work with just the SVG file if you update manifest.json to reference it. PNG files are only strictly required for Chrome Web Store submission.

## Design Specs

Current icon design:
- **Theme**: Blue gradient eye (🔵👁️)
- **Colors**: #3b82f6 to #8b5cf6 gradient
- **Style**: Modern, clean, recognizable
- **Background**: Circular gradient
- **Symbol**: Stylized eye with iris and pupil

Feel free to customize the icon design in `icon.svg` before generating PNG files!
