// content.js
// Apply initial contrast/saturation and react live to changes.

function applyCSFromStorage() {
  chrome.storage.local.get(["contrast", "saturation"], res => {
    const contrast = Number(res.contrast ?? 100);
    const saturation = Number(res.saturation ?? 100);
    document.body.style.filter = `contrast(${contrast}%) saturate(${saturation}%)`;
  });
}

// Apply once at load
applyCSFromStorage();

// React to live changes
chrome.storage.onChanged.addListener((changes, area) => {
  if (area !== "local") return;
  if (changes.contrast || changes.saturation) {
    const contrast = changes.contrast ? changes.contrast.newValue : undefined;
    const saturation = changes.saturation ? changes.saturation.newValue : undefined;
    chrome.storage.local.get(["contrast", "saturation"], res => {
      const c = Number(res.contrast ?? contrast ?? 100);
      const s = Number(res.saturation ?? saturation ?? 100);
      document.body.style.filter = `contrast(${c}%) saturate(${s}%)`;
    });
  }
});
