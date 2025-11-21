console.log("AURA background worker started");

let ws;
const WS_URL = "ws://127.0.0.1:8765";
let reconnectTimer = null;

// Connect WebSocket
function connectWS() {
  try {
    ws = new WebSocket(WS_URL);
  } catch (e) {
    console.error("❌ WS connect failed", e);
    scheduleReconnect();
    return;
  }

  ws.onopen = () => console.log("🔗 WS connected");

  ws.onmessage = (ev) => {
    try {
      const data = typeof ev.data === "string" ? JSON.parse(ev.data) : ev.data;
      console.log("📩 Received intent from server:", data);
      
      // Store last command for popup display
      if (data.command) {
        chrome.storage.local.set({ lastCommand: data.command });
      }
      
      handleIntent(data).catch(err => console.error("Intent handler error:", err));
    } catch (e) {
      console.warn("⚠️ Invalid WS message:", ev.data);
    }
  };

  ws.onclose = () => {
    console.warn("⚠️ WS closed - reconnecting in 2s...");
    scheduleReconnect();
  };

  ws.onerror = (err) => {
    console.error("❌ WS error:", err);
    ws.close();
  };
}

function scheduleReconnect() {
  if (reconnectTimer) return;
  reconnectTimer = setTimeout(() => {
    reconnectTimer = null;
    connectWS();
  }, 2000);
}

const NAV_URLS = {
  "OPEN_GMAIL": "https://mail.google.com",
  "OPEN_YOUTUBE": "https://www.youtube.com",
  "OPEN_GOOGLE": "https://www.google.com",
  "OPEN_DRIVE": "https://drive.google.com",
  "OPEN_MAPS": "https://maps.google.com",
  "OPEN_CALENDAR": "https://calendar.google.com",
  "OPEN_NEWS": "https://news.google.com",
  "OPEN_FACEBOOK": "https://www.facebook.com",
  "OPEN_INSTAGRAM": "https://www.instagram.com",
  "OPEN_TWITTER": "https://twitter.com",
  "OPEN_LINKEDIN": "https://www.linkedin.com",
  "OPEN_WHATSAPP_WEB": "https://web.whatsapp.com",
  "OPEN_SETTINGS": "chrome://settings"
};

async function handleIntent(payload) {
  let intent = (payload.intent || "").toUpperCase();
  let parameter = (payload.parameter || "").toLowerCase().trim();
  console.log("🎯 Handling intent:", intent, payload);

  // --- Auto-map "open gmail", "open drive", etc. ---
  if (intent === "OPEN_WEBSITE" && parameter) {
    const p = parameter.replace(/\b(open|go to|launch)\b/g, "").trim();
    const directMap = {
      "gmail": "OPEN_GMAIL",
      "google mail": "OPEN_GMAIL",
      "youtube": "OPEN_YOUTUBE",
      "google": "OPEN_GOOGLE",
      "google drive": "OPEN_DRIVE",
      "drive": "OPEN_DRIVE",
      "maps": "OPEN_MAPS",
      "google maps": "OPEN_MAPS",
      "calendar": "OPEN_CALENDAR",
      "google calendar": "OPEN_CALENDAR",
      "news": "OPEN_NEWS",
      "facebook": "OPEN_FACEBOOK",
      "instagram": "OPEN_INSTAGRAM",
      "twitter": "OPEN_TWITTER",
      "linkedin": "OPEN_LINKEDIN",
      "whatsapp": "OPEN_WHATSAPP_WEB",
      "whatsapp web": "OPEN_WHATSAPP_WEB",
      "settings": "OPEN_SETTINGS"
    };

    if (directMap[p]) {
      intent = directMap[p];
      parameter = null;
      console.log("✨ Auto-mapped to:", intent);
    }
  }

  function runOnActiveTab(fn, args = [], callback) {
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      const tab = tabs && tabs[0];
      if (!tab || !tab.id) {
        chrome.tabs.create({ url: "chrome://newtab" }, (newTab) => {
          setTimeout(() => {
            chrome.scripting.executeScript(
              { target: { tabId: newTab.id }, func: fn, args },
              (results) => { if (callback) callback(results); }
            );
          }, 300);
        });
        return;
      }
      chrome.scripting.executeScript(
        { target: { tabId: tab.id }, func: fn, args },
        (results) => { if (callback) callback(results); }
      );
    });
  }

  // --- Fixed website shortcuts ---
  if (NAV_URLS[intent]) {
    chrome.tabs.create({ url: NAV_URLS[intent] }, () => {
      chrome.tts.speak("Opening " + new URL(NAV_URLS[intent]).hostname.replace("www.", ""));
    });
    return;
  }

  // --- Command handling ---
  switch (intent) {
    case "SCROLL_DOWN":
      runOnActiveTab((amt) => window.scrollBy({ top: amt, behavior: "smooth" }), [300]);
      chrome.tts.speak("Scrolling down");
      break;

    case "SCROLL_UP":
      runOnActiveTab((amt) => window.scrollBy({ top: -amt, behavior: "smooth" }), [300]);
      chrome.tts.speak("Scrolling up");
      break;

    case "REFRESH_PAGE":
      chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
        if (tabs[0] && tabs[0].id) chrome.tabs.reload(tabs[0].id);
      });
      chrome.tts.speak("Refreshing page");
      break;

    case "GO_BACK":
      runOnActiveTab(() => window.history.back());
      chrome.tts.speak("Going back");
      break;

    case "GO_FORWARD":
      runOnActiveTab(() => window.history.forward());
      chrome.tts.speak("Going forward");
      break;

    case "BOOKMARK_PAGE":
      chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
        if (tabs[0]) {
          chrome.bookmarks.create({
            title: tabs[0].title,
            url: tabs[0].url
          });
          chrome.tts.speak("Page bookmarked");
        }
      });
      break;

    case "NEW_TAB":
      chrome.tabs.create({ url: "chrome://newtab" });
      chrome.tts.speak("Opening a new tab");
      break;

    case "CLOSE_TAB":
      chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
        if (tabs[0] && tabs[0].id) chrome.tabs.remove(tabs[0].id);
      });
      chrome.tts.speak("Closing tab");
      break;

    case "NEXT_TAB":
    case "PREVIOUS_TAB":
      chrome.tabs.query({ currentWindow: true }, (tabs) => {
        const activeIndex = tabs.findIndex(t => t.active);
        if (activeIndex < 0) return;
        let newIndex = intent === "NEXT_TAB"
          ? (activeIndex + 1) % tabs.length
          : (activeIndex - 1 + tabs.length) % tabs.length;
        chrome.tabs.update(tabs[newIndex].id, { active: true });
      });
      chrome.tts.speak(intent === "NEXT_TAB" ? "Next tab" : "Previous tab");
      break;

    case "ZOOM_IN":
      runOnActiveTab(() => {
        const current = parseFloat(document.body.style.zoom || 1);
        document.body.style.zoom = (current + 0.1).toString();
      }, [], () => chrome.tts.speak("Zoomed in"));
      break;

    case "ZOOM_OUT":
      runOnActiveTab(() => {
        const current = parseFloat(document.body.style.zoom || 1);
        document.body.style.zoom = Math.max(0.3, current - 0.1).toString();
      }, [], () => chrome.tts.speak("Zoomed out"));
      break;

    case "FULL_SCREEN":
      runOnActiveTab(() => document.documentElement.requestFullscreen && document.documentElement.requestFullscreen());
      chrome.tts.speak("Entering fullscreen");
      break;

    case "EXIT_FULL_SCREEN":
      runOnActiveTab(() => document.exitFullscreen && document.exitFullscreen());
      chrome.tts.speak("Exiting fullscreen");
      break;

    case "READ_SECTION":
      runOnActiveTab(() => {
        // Try to get selected text first
        let text = window.getSelection().toString().trim();
        
        // If no selection, try to get main content
        if (!text) {
          const mainElement = document.querySelector("main") || 
                            document.querySelector("article") || 
                            document.querySelector("#content") ||
                            document.querySelector(".content") ||
                            document.body;
          text = mainElement.innerText || mainElement.textContent || "";
        }
        
        // Clean up the text
        text = text.trim()
                   .replace(/\s+/g, ' ')  // Replace multiple spaces with single space
                   .replace(/\n+/g, '. ') // Replace newlines with periods
                   .substring(0, 5000);   // Limit to 5000 chars
        
        return text;
      }, [], (results) => {
        if (!results || !results[0]) {
          chrome.tts.speak("Could not access page content");
          return;
        }
        const pageText = results[0].result;
        if (!pageText || pageText.length < 10) {
          chrome.tts.speak("Nothing to read on this page");
        } else {
          console.log("Reading text:", pageText.substring(0, 100));
          chrome.tts.speak(pageText, { rate: 1.0 });
        }
      });
      break;

    case "STOP_READING":
      console.log("🛑 STOP_READING command received");
      
      // Stop chrome.tts (background reading)
      chrome.tts.stop();
      console.log("✅ chrome.tts stopped");
      
      // Also stop speechSynthesis on the active tab
      runOnActiveTab(() => {
        console.log("🛑 Stopping speechSynthesis on tab");
        if (typeof speechSynthesis !== 'undefined') {
          speechSynthesis.cancel();
          console.log("✅ speechSynthesis cancelled");
        }
      });
      
      // Confirm with voice
      setTimeout(() => {
        chrome.tts.speak("Reading stopped");
      }, 100);
      break;

    case "RESUME_READING":
      // Try to resume chrome.tts
      chrome.tts.resume();
      
      // Also try to resume speechSynthesis on the active tab
      runOnActiveTab(() => {
        if (typeof speechSynthesis !== 'undefined' && speechSynthesis.paused) {
          speechSynthesis.resume();
        }
      });
      
      chrome.tts.speak("Resuming reading");
      break;

    case "OPEN_WEBSITE":
      if (parameter && intent === "OPEN_WEBSITE") {
        let site = parameter.trim();
        if (!site.startsWith("http")) {
          site = site.includes(".")
            ? "https://" + site
            : "https://www.google.com/search?q=" + encodeURIComponent(site);
        }
        chrome.tabs.create({ url: site });
        chrome.tts.speak("Opening " + site);
      } else {
        chrome.tts.speak("Which site should I open?");
      }
      break;

    case "SEARCH_GOOGLE":
      if (parameter) {
        const query = encodeURIComponent(parameter);
        chrome.tabs.create({ url: `https://www.google.com/search?q=${query}` });
        chrome.tts.speak("Searching Google for " + parameter);
      } else {
        chrome.tts.speak("What should I search on Google?");
      }
      break;

    case "SEARCH_YOUTUBE":
      if (parameter) {
        const query = encodeURIComponent(parameter);
        chrome.tabs.create({ url: `https://www.youtube.com/results?search_query=${query}` });
        chrome.tts.speak("Searching YouTube for " + parameter);
      } else {
        chrome.tts.speak("What should I search on YouTube?");
      }
      break;

    // 🆕 Play nth YouTube video
    case "PLAY_YOUTUBE_VIDEO":
      runOnActiveTab((num) => {
        const videos = document.querySelectorAll('ytd-video-renderer a#thumbnail');
        const index = parseInt(num) - 1;
        if (videos && videos[index]) {
          videos[index].click();
        } else {
          alert("Video not found");
        }
      }, [parameter.match(/\d+/)?.[0] || "1"]);
      chrome.tts.speak(`Playing video number ${parameter.match(/\d+/)?.[0] || "1"}`);
      break;

    case "STOP_YOUTUBE_VIDEO":
      runOnActiveTab(() => {
        // Handle both regular YouTube videos and Shorts
        const video = document.querySelector("video");
        if (video && !video.paused) {
          video.pause();
          return true;
        }
        return false;
      }, [], (results) => {
        const paused = results?.[0]?.result;
        if (paused) chrome.tts.speak("Video paused");
        else chrome.tts.speak("No video playing");
      });
      break;

    case "RESUME_YOUTUBE_VIDEO":
      runOnActiveTab(() => {
        // Handle both regular YouTube videos and Shorts
        const video = document.querySelector("video");
        if (video && video.paused) {
          video.play();
          return true;
        }
        return false;
      }, [], (results) => {
        const played = results?.[0]?.result;
        if (played) chrome.tts.speak("Resuming video");
        else chrome.tts.speak("Video is already playing or not found");
      });
      break;

    // 🆕 Close Browser
    case "CLOSE_BROWSER":
      chrome.tts.speak("Closing browser", () => {
        // Close all browser windows after TTS completes
        chrome.windows.getAll((windows) => {
          windows.forEach(w => chrome.windows.remove(w.id));
        });
      });
      break;

    // 🆕 NEW FEATURE: Open First / Second / Third Website from Google Search Results
    case "OPEN_FIRST_WEBSITE":
    case "OPEN_SECOND_WEBSITE":
    case "OPEN_THIRD_WEBSITE":
      const index = intent === "OPEN_FIRST_WEBSITE" ? 0 : intent === "OPEN_SECOND_WEBSITE" ? 1 : 2;
      runOnActiveTab((i) => {
        const results = document.querySelectorAll("a h3");
        if (results && results.length > i) {
          const link = results[i].closest("a").href;
          window.open(link, "_blank");
        } else {
          alert(`No result found for position ${i + 1}`);
        }
      }, [index], () => chrome.tts.speak(`Opening ${["first", "second", "third"][index]} website`));
      break;

    // 🆕 Open Nth website (for numbers beyond 3)
    case "OPEN_NTH_WEBSITE":
      const nthIndex = parseInt(parameter) - 1 || 0;
      runOnActiveTab((i) => {
        const results = document.querySelectorAll("a h3");
        if (results && results.length > i) {
          const link = results[i].closest("a").href;
          window.open(link, "_blank");
        } else {
          alert(`No result found for position ${i + 1}`);
        }
      }, [nthIndex], () => chrome.tts.speak(`Opening link number ${nthIndex + 1}`));
      break;

    default:
      if (intent === "UNKNOWN") chrome.tts.speak("Unknown command");
      break;
  }
}

connectWS();

// Handle messages from popup
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.type === 'CHECK_STATUS') {
    sendResponse({ 
      connected: ws && ws.readyState === WebSocket.OPEN 
    });
  }
  return true;
});

// Keep alive ping
setInterval(() => {
  if (ws && ws.readyState === WebSocket.OPEN)
    ws.send(JSON.stringify({ ping: Date.now() }));
  else if (!ws || ws.readyState === WebSocket.CLOSED)
    connectWS();
}, 20000);
