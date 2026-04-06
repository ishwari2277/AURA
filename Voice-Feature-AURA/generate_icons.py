"""
Generate simple icon files for the Voice Extension
Creates 16x16, 48x48, and 128x128 PNG icons with microphone symbol
"""

try:
    from PIL import Image, ImageDraw, ImageFont
    
    def create_icon(size):
        # Create image with gradient background
        img = Image.new('RGB', (size, size), '#667eea')
        draw = ImageDraw.Draw(img)
        
        # Draw gradient effect (purple to blue)
        for y in range(size):
            color_val = int(102 + (118 - 102) * y / size)
            draw.line([(0, y), (size, y)], fill=(102, 126, 234))
        
        # Draw microphone icon
        mic_color = (255, 255, 255)
        center_x, center_y = size // 2, size // 2
        
        if size == 16:
            # Simple mic for small icon
            draw.ellipse([6, 4, 10, 10], fill=mic_color)
            draw.rectangle([7, 10, 9, 13], fill=mic_color)
            draw.line([(5, 13), (11, 13)], fill=mic_color, width=2)
        elif size == 48:
            # Medium mic
            draw.ellipse([18, 12, 30, 28], fill=mic_color)
            draw.rectangle([22, 28, 26, 36], fill=mic_color)
            draw.line([(16, 36), (32, 36)], fill=mic_color, width=3)
        else:  # 128
            # Large mic
            draw.ellipse([48, 32, 80, 75], fill=mic_color)
            draw.rectangle([58, 75, 70, 96], fill=mic_color)
            draw.line([(42, 96), (86, 96)], fill=mic_color, width=8)
        
        return img
    
    # Create all icon sizes
    for size in [16, 48, 128]:
        icon = create_icon(size)
        icon.save(f'aura_extension/icon{size}.png')
        print(f"✅ Created icon{size}.png")
    
    print("\n🎉 All icon files created successfully!")
    print("Extension icons are ready to use.")
    
except ImportError:
    print("⚠️ PIL/Pillow not installed. Creating placeholder text file instead.")
    print("To create actual icons, install Pillow: pip install Pillow")
    print("\nFor now, you can:")
    print("1. Use any online icon generator")
    print("2. Create PNG files named: icon16.png, icon48.png, icon128.png")
    print("3. Place them in the aura_extension folder")
    print("4. Use a microphone emoji or symbol 🎤")
    
    # Create a simple reminder file
    with open('aura_extension/CREATE_ICONS.txt', 'w') as f:
        f.write("Icon Requirements:\n")
        f.write("==================\n\n")
        f.write("Create 3 PNG files:\n")
        f.write("- icon16.png (16x16 pixels)\n")
        f.write("- icon48.png (48x48 pixels)\n")
        f.write("- icon128.png (128x128 pixels)\n\n")
        f.write("Design: Purple/blue gradient background with white microphone symbol\n")
        f.write("You can use: https://www.favicon-generator.org/ or similar tools\n")
    
    print("\n📄 Created CREATE_ICONS.txt with instructions")
