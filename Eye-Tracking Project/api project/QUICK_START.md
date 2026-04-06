# 🎯 Quick Start Guide - Eye Tracking Mouse

## 🚀 In 30 Seconds

1. **Open**: `http://localhost:8080/index.html`
2. **Click**: "Start Tracking" button (top right panel)
3. **Allow**: Camera access
4. **Calibrate**: Follow the dots with your eyes
5. **Done**: Your eyes are now your mouse! 🎉

## 🖱️ What You'll See

```
Before Calibration:
┌─────────────────────────────────────┐
│  👁️ Eye Tracking Panel              │
│  ✅ Start Tracking  ← Click this    │
│  ❌ Stop Tracking                    │
│  ☑️ Enable Hover Effects             │
│  ☐ Dwell to Click (1s)              │
└─────────────────────────────────────┘
Normal cursor visible ➡️
```

```
During Calibration:
┌─────────────────────────────────────┐
│                                     │
│              🔴                     │  ← Follow these dots
│                                     │     with your eyes
│         🔴              🔴          │
│                                     │
│    🔴                        🔴     │
│                                     │
└─────────────────────────────────────┘
Panel hidden during calibration
```

```
After Calibration:
┌─────────────────────────────────────┐
│       ╭─────────╮                   │
│       │  ●◯◯◯   │ ← Gaze bubble     │
│       ╰─────────╯                   │
│           •        ← Virtual cursor  │
│                                     │
│  ┌──────────────┐                  │
│  │ Button       │ ← Blue outline   │
│  └──────────────┘    when hovering │
└─────────────────────────────────────┘
Real cursor hidden ✨
```

## 💡 Try These Now!

### Test 1: Hover Detection (10 seconds)
```
1. Look at different elements
2. Watch the blue outline appear
3. Check the panel: "Hovering: button.btn [CLICKABLE]"
✅ Working? Move to Test 2!
```

### Test 2: Spacebar Click (20 seconds)
```
1. Look at "Features" in the navigation menu
2. Press SPACEBAR
3. Page should scroll to Features section
✅ Working? Move to Test 3!
```

### Test 3: Auto-Scroll (30 seconds)
```
1. Look at the very TOP of the screen
2. Red zone appears, page scrolls UP
3. Look at the very BOTTOM of the screen
4. Green zone appears, page scrolls DOWN
✅ Working? Move to Test 4!
```

### Test 4: Dwell to Click (30 seconds)
```
1. Check the box: ☑️ "Dwell to Click (1s)"
2. Look at any button for 1 second
3. Watch the virtual cursor grow
4. Button clicks automatically!
✅ Working? You're a pro! 🎉
```

## 🎮 Control Modes

### 👁️ Mode 1: Look + Spacebar (Recommended for beginners)
```
Settings:
☑️ Enable Hover Effects
☐ Dwell to Click

Usage:
- Look at element → Blue outline
- Press SPACEBAR → Click!
- Fast and precise ⚡
```

### 👁️👁️ Mode 2: Full Hands-Free (Advanced)
```
Settings:
☑️ Enable Hover Effects
☑️ Dwell to Click (1s)

Usage:
- Look at element → Blue outline
- Keep looking for 1 second → Auto-click!
- No hands needed 🙌
```

### 🎯 Mode 3: Minimal UI (Stealth)
```
Settings:
☐ Enable Hover Effects
☑️ Dwell to Click (1s)

Usage:
- Look at element → No outline
- Wait 1 second → Click!
- Clean interface 😎
```

## 📍 Where to Look

### Navigation (Top Bar)
```
┌────────────────────────────────────────┐
│ BrandName  Features Pricing Testimonials│ ← Look here + spacebar
└────────────────────────────────────────┘
```

### Buttons
```
┌──────────────┐
│ Get Started  │ ← Look here for 1 sec
└──────────────┘
```

### Scroll Zones
```
🔴🔴🔴 TOP 100px → Scroll UP 🔼
┌──────────────────┐
│                  │
│   SAFE ZONE      │ ← No scrolling here
│                  │
└──────────────────┘
🟢🟢🟢 BOTTOM 100px → Scroll DOWN 🔽
```

## ⚠️ Common Issues

### "Bubble not appearing"
```
❌ Problem: Calibration not complete
✅ Solution: Wait for calibration to finish
          Look for: "✅ Gaze Calibration Complete"
```

### "Can't click anything"
```
❌ Problem: Dwell mode off, not using spacebar
✅ Solution: Either:
          - Enable "Dwell to Click", OR
          - Press SPACEBAR while looking
```

### "Scrolling too sensitive"
```
❌ Problem: Looking too close to edges
✅ Solution: Keep gaze in middle area
          Stay between 100px margins
```

### "Hover outline stuck"
```
❌ Problem: Gaze stuck on element
✅ Solution: Look away to clear
          Or toggle hover checkbox
```

## 🎓 Pro Tips

1. **Calibration Accuracy**
   - Follow dots slowly and precisely
   - Try to keep head still during calibration
   - Recalibrate if accuracy drops (click Stop → Start)

2. **Clicking Speed**
   - Spacebar = instant click (0ms)
   - Dwell = 1 second wait
   - Use spacebar for rapid clicking

3. **Scrolling Control**
   - Small movements at edge = slow scroll
   - Deep into zone = fast scroll
   - Look at middle to stop immediately

4. **Element Detection**
   - If outline appears = element detected ✅
   - If no outline = background/non-interactive ❌
   - Check panel for exact element name

5. **Hover Effects**
   - CSS :hover styles automatically activate
   - Buttons will change color/style
   - Cards will lift/shadow
   - Links will underline

## 📞 Help & Support

### Check Console (F12)
```javascript
// You should see messages like:
✅ Gaze Calibration Complete - Ready to scroll!
🔼 BUBBLE TOP at 45px touching TOP zone...
🖱️ CLICK on button.btn-primary [CLICKABLE]
```

### Panel Information
```
Gaze: X: 640 Y: 360 State: 0  ← State 0 or 1 = good
Hovering: a.nav-link [CLICKABLE] ← What you're looking at
```

### Still Stuck?
1. Refresh page (F5)
2. Clear browser cache (Ctrl+Shift+Delete)
3. Try different browser (Chrome recommended)
4. Check camera permissions
5. Ensure good lighting

## 🎉 Achievement Unlocked!

Once you can do all these, you're a master:
- [ ] Completed calibration
- [ ] Hovered over 10 elements
- [ ] Clicked with spacebar
- [ ] Clicked with dwell
- [ ] Scrolled up automatically
- [ ] Scrolled down automatically
- [ ] Navigated using nav menu
- [ ] Clicked a pricing button

---

**Ready to start?**  
1. Open `http://localhost:8080/index.html`  
2. Click "Start Tracking"  
3. Let your eyes do the rest! 👁️✨
