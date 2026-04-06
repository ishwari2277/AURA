console.log("✅ Content Script Loaded");

chrome.runtime.onMessage.addListener((msg) => {
  const intent = (msg.intent || "").toUpperCase();
  console.log("🎯 Intent received:", intent);
  const parameter = (msg.parameter || "").toLowerCase();

  const NAV_URLS = {
    "OPEN_GMAIL": "https://mail.google.com",
    "OPEN_YOUTUBE": "https://www.youtube.com",
    "OPEN_GOOGLE": "https://www.google.com"
  };

  if (NAV_URLS[intent]) {
    speak("Opening " + new URL(NAV_URLS[intent]).hostname.replace("www.", ""));
    window.location.href = NAV_URLS[intent];
    return;
  }

  switch (intent) {
    case "SCROLL_DOWN":
      window.scrollBy({ top: window.innerHeight / 2, behavior: "smooth" });
      speak("Scrolling down");
      break;

    case "SCROLL_UP":
      window.scrollBy({ top: -window.innerHeight / 2, behavior: "smooth" });
      speak("Scrolling up");
      break;

    case "GO_BACK":
      window.history.back();
      speak("Going back");
      break;

    case "GO_FORWARD":
      window.history.forward();
      speak("Going forward");
      break;

    case "READ_SECTION":
      readSection();
      break;

    case "STOP_READING":
      speechSynthesis.cancel();
      speak("Reading stopped");
      break;

    case "RESUME_READING":
      speechSynthesis.resume();
      speak("Resuming reading");
      break;

    // 🆕 Play nth YouTube video
    case "PLAY_YOUTUBE_VIDEO":
      const videoNum = parseInt(parameter.match(/\d+/)?.[0] || "1");
      const videos = document.querySelectorAll('ytd-video-renderer a#thumbnail');
      if (videos.length >= videoNum) {
        videos[videoNum - 1].click();
        speak(`Playing video number ${videoNum}`);
      } else {
        speak("Video not found");
      }
      break;

    // 🆕 Stop / Pause YouTube video (handles both regular videos and Shorts)
    case "STOP_YOUTUBE_VIDEO":
      const vidPause = document.querySelector("video");
      if (vidPause && !vidPause.paused) {
        vidPause.pause();
        speak("Video paused");
      } else {
        speak("No video is playing");
      }
      break;

    // 🆕 Resume / Continue YouTube video (handles both regular videos and Shorts)
    case "RESUME_YOUTUBE_VIDEO":
      const vidPlay = document.querySelector("video");
      if (vidPlay && vidPlay.paused) {
        vidPlay.play();
        speak("Resuming video");
      } else {
        speak("Video is already playing or not found");
      }
      break;

    default:
      console.log("⚠️ Unknown intent:", intent);
      speak("Unknown command");
  }
});

function speak(text) {
  const u = new SpeechSynthesisUtterance(text);
  speechSynthesis.cancel();
  speechSynthesis.speak(u);
}

function readSection() {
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
  
  if (!text || text.length < 10) {
    return speak("Nothing to read on this page");
  }
  
  // Clean up the text
  text = text.trim()
             .replace(/\s+/g, ' ')  // Replace multiple spaces with single space
             .replace(/\n+/g, '. ') // Replace newlines with periods
             .substring(0, 5000);   // Limit to 5000 chars
  
  console.log("Reading text:", text.substring(0, 100));
  
  const u = new SpeechSynthesisUtterance(text);
  u.rate = 1.0;
  speechSynthesis.cancel();
  speechSynthesis.speak(u);
}
