# 🎤 Voice Commands Reference Guide

## How to Use
Simply speak these commands clearly when you see "🎤 Speak your command..." in the terminal.

---

## 📖 Reading Commands

### Start Reading
**What to say:**
- "read this page"
- "read the page"
- "read this"
- "start reading"
- "read aloud"

**What it does:** Starts reading the current page content aloud

---

### Stop Reading
**What to say:**
- "stop reading"
- "stop read"
- "stop"

**What it does:** Immediately stops the text-to-speech reading

---

### Resume Reading
**What to say:**
- "resume reading"
- "continue reading"

**What it does:** Continues reading from where it was stopped

---

## 📺 YouTube Video Commands

### Play Video
**What to say:**
- "play first video"
- "play second video"
- "play third video"
- "play video number 5"

**What it does:** Clicks and plays the specified video from YouTube search results or homepage

---

### Stop/Pause Video
**What to say:**
- "stop video"
- "pause video"

**What it does:** Pauses the currently playing YouTube video

---

### Resume Video
**What to say:**
- "resume video"
- "continue video"
- "play video"

**What it does:** Resumes the paused YouTube video

---

## 🔗 Link/Search Result Commands

### Open Links by Position
**What to say:**
- "open first link"
- "open second link"
- "open third link"
- "open link 4"
- "open link 5"
- "open link number 7"

**What it does:** Opens the specified search result link from Google or any search page

**Works with:** first, second, third, fourth, fifth, sixth, seventh, eighth, ninth, tenth (or numbers 1-10)

---

## 🔄 Page Navigation

### Scroll Down
**What to say:**
- "scroll down"
- "move down"
- "page down"

**What it does:** Scrolls the page downward

---

### Scroll Up
**What to say:**
- "scroll up"
- "move up"
- "page up"

**What it does:** Scrolls the page upward

---

### Go Back
**What to say:**
- "go back"
- "back page"

**What it does:** Goes to the previous page in browser history

---

### Go Forward
**What to say:**
- "go forward"
- "forward page"

**What it does:** Goes to the next page in browser history

---

### Refresh Page
**What to say:**
- "refresh"
- "reload page"
- "reload"

**What it does:** Refreshes the current page

---

## 📑 Tab Management

### New Tab
**What to say:**
- "new tab"
- "open tab"

**What it does:** Opens a new browser tab

---

### Close Tab
**What to say:**
- "close tab"

**What it does:** Closes the current tab

---

### Next Tab
**What to say:**
- "next tab"

**What it does:** Switches to the next tab

---

### Previous Tab
**What to say:**
- "previous tab"

**What it does:** Switches to the previous tab

---

## 🌐 Open Websites

### Gmail
**What to say:**
- "open gmail"
- "gmail"

**What it does:** Opens Gmail.com

---

### YouTube
**What to say:**
- "open youtube"

**What it does:** Opens YouTube.com

---

### Google Drive
**What to say:**
- "open drive"
- "open google drive"

**What it does:** Opens Google Drive

---

### Google Maps
**What to say:**
- "open maps"
- "open google maps"

**What it does:** Opens Google Maps

---

### Facebook
**What to say:**
- "open facebook"
- "facebook"

**What it does:** Opens Facebook.com

---

### Instagram
**What to say:**
- "open instagram"
- "instagram"

**What it does:** Opens Instagram.com

---

### Twitter
**What to say:**
- "open twitter"
- "twitter"

**What it does:** Opens Twitter.com

---

### LinkedIn
**What to say:**
- "open linkedin"
- "linkedin"

**What it does:** Opens LinkedIn.com

---

### WhatsApp Web
**What to say:**
- "open whatsapp"
- "whatsapp"

**What it does:** Opens WhatsApp Web

---

### Any Website
**What to say:**
- "open amazon"
- "open wikipedia"
- "open reddit"

**What it does:** Opens the specified website (works for most popular sites)

---

## 🔍 Search Commands

### Search Google
**What to say:**
- "search google for cats"
- "search for artificial intelligence"

**What it does:** Searches Google with your query

---

### Search YouTube
**What to say:**
- "search youtube for music"
- "search youtube for tutorials"

**What it does:** Searches YouTube with your query

---

## 🔎 Zoom & View

### Zoom In
**What to say:**
- "zoom in"

**What it does:** Increases page zoom level

---

### Zoom Out
**What to say:**
- "zoom out"

**What it does:** Decreases page zoom level

---

### Full Screen
**What to say:**
- "full screen"
- "fullscreen"

**What it does:** Enters fullscreen mode

---

### Exit Full Screen
**What to say:**
- "exit full screen"
- "exit fullscreen"

**What it does:** Exits fullscreen mode

---

## 💾 Page Actions

### Bookmark Page
**What to say:**
- "bookmark"
- "bookmark this page"

**What it does:** Adds current page to bookmarks

---

### Close Browser
**What to say:**
- "close browser"
- "exit browser"
- "quit browser"

**What it does:** Closes the entire browser window

---

## 📝 Command Examples by Scenario

### Working on YouTube
1. "search youtube for cooking recipes"
2. "play first video"
3. "stop video" (when you need to pause)
4. "resume video" (to continue watching)

### Research & Browsing
1. "search google for climate change"
2. "open first link"
3. "read this page"
4. "stop reading"
5. "scroll down"
6. "open second link"

### Quick Website Access
1. "open gmail"
2. "new tab"
3. "open youtube"
4. "next tab"

### Managing Tabs
1. "new tab"
2. "open facebook"
3. "new tab"
4. "open twitter"
5. "previous tab"
6. "close tab"

---

## 💡 Tips for Best Results

1. **Speak clearly** at normal pace
2. **Wait** for "🎤 Speak your command..." prompt
3. **Be specific** - say "open gmail" not just "gmail"
4. **Use natural language** - the system understands variations
5. **Reduce background noise** for better recognition
6. **Speak complete phrases** - "scroll down" not just "down"

---

## ⚠️ Important Notes

- Commands only work when WebSocket server is running
- Chrome extension must be loaded and active
- Some commands are context-specific (e.g., "play first video" works on YouTube)
- "Open link" commands work best on Google search results pages
- System ignores silence and invalid/random phrases

---

## 🎯 Quick Command List

**Navigation:** scroll down, scroll up, go back, go forward, refresh
**Tabs:** new tab, close tab, next tab, previous tab
**Reading:** read this page, stop reading, resume reading
**YouTube:** play first video, stop video, resume video
**Links:** open first link, open second link, open link 5
**Websites:** open gmail, open youtube, open drive, open maps
**Search:** search google for [query], search youtube for [query]
**Zoom:** zoom in, zoom out, full screen, exit full screen
**Other:** bookmark, close browser

---

## 🚀 Getting Started

1. Start WebSocket server: `python ws_server.py`
2. Load Chrome extension from `aura_extension` folder
3. Run voice system: `python continuous_voice.py`
4. Speak any command from this list!

---

**Total Commands Supported:** 50+ voice commands for hands-free web browsing!
