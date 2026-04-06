// popup.js

// Open diagnostic page
document.getElementById("startTest").addEventListener("click", () => {
  chrome.tabs.create({ url: chrome.runtime.getURL("diagnostic.html") });
});

// Show daltonize state
function refreshDaltonizeHint() {
  chrome.storage.local.get(["daltonizeEnabled", "cvdType"], res => {
    const hint = document.getElementById("daltonizeState");
    const on = !!res.daltonizeEnabled;
    const type = res.cvdType || "normal";
    hint.textContent = on ? `ON (${type})` : "OFF";
  });
}
refreshDaltonizeHint();

// Toggle Daltonization by flipping a storage flag
document.getElementById("toggleDaltonize").addEventListener("click", () => {
  chrome.storage.local.get(["daltonizeEnabled"], res => {
    const next = !res.daltonizeEnabled;
    chrome.storage.local.set({ daltonizeEnabled: next }, refreshDaltonizeHint);
  });
});

// Selective Zoom (magnify selection on current active tab)
let zoomEnabled = false;

function enableSelectiveZoom() {
  if (zoomEnabled) return;
  zoomEnabled = true;

  chrome.tabs.query({ active: true, currentWindow: true }, tabs => {
    const scale = Math.max(1.2, parseFloat(document.getElementById("zoomLevel").value || "1.6"));
    chrome.scripting.executeScript({
      target: { tabId: tabs[0].id },
      func: (scale) => {
        if (window.__sightglowZoomBound) return;
        function handler() {
          const sel = window.getSelection();
          if (!sel || sel.rangeCount === 0) return;
          const range = sel.getRangeAt(0).cloneRange();
          if (range.collapsed) return;

          const span = document.createElement("span");
          span.className = "sightglow-zoom";
          span.style.display = "inline-block";
          span.style.transform = `scale(${scale})`;
          span.style.transformOrigin = "left top";
          span.style.background = "rgba(255,255,0,0.15)";
          span.style.outline = "2px solid rgba(0,0,0,0.18)";
          span.style.borderRadius = "4px";
          span.style.zIndex = "2147483647";
          span.style.position = "relative";

          try {
            range.surroundContents(span);
          } catch (e) {
            // If selection spans multiple nodes, fallback to highlighting the container
            const parent = range.commonAncestorContainer.nodeType === 1
              ? range.commonAncestorContainer
              : range.commonAncestorContainer.parentNode;
            parent.style.outline = "3px solid rgba(0,0,0,0.25)";
            parent.style.background = "rgba(255,255,0,0.12)";
            setTimeout(() => {
              parent.style.outline = "";
              parent.style.background = "";
            }, 3000);
          }
          sel.removeAllRanges();

          // Auto remove after 4s
          setTimeout(() => {
            const zooms = document.querySelectorAll("span.sightglow-zoom");
            zooms.forEach(z => {
              const p = z.parentNode;
              if (!p) return;
              while (z.firstChild) p.insertBefore(z.firstChild, z);
              p.removeChild(z);
            });
          }, 4000);
        }

        document.addEventListener("mouseup", handler);
        window.__sightglowZoomBound = true;
      },
      args: [scale]
    });
  });
}

function disableSelectiveZoom() {
  zoomEnabled = false;
  chrome.tabs.query({ active: true, currentWindow: true }, tabs => {
    chrome.scripting.executeScript({
      target: { tabId: tabs[0].id },
      func: () => {
        // clean up zoom spans
        const zooms = document.querySelectorAll("span.sightglow-zoom");
        zooms.forEach(z => {
          const p = z.parentNode;
          if (!p) return;
          while (z.firstChild) p.insertBefore(z.firstChild, z);
          p.removeChild(z);
        });
        window.__sightglowZoomBound = false;
      }
    });
  });
}

document.getElementById("toggleZoom").addEventListener("click", () => {
  if (!zoomEnabled) enableSelectiveZoom();
  else disableSelectiveZoom();
});

// Sliders -> store values; content.js & daltonize.js react live
document.getElementById("contrast").addEventListener("input", e => {
  chrome.storage.local.set({ contrast: e.target.value });
});
document.getElementById("saturation").addEventListener("input", e => {
  chrome.storage.local.set({ saturation: e.target.value });
});
document.getElementById("severity").addEventListener("input", e => {
  const severity = Number(e.target.value) / 100.0;
  chrome.storage.local.set({ severity });
});

// Preview Mode (uses same daltonization math as daltonize.js)
document.getElementById("previewBtn").addEventListener("click", () => {
  const origCanvas = document.getElementById("originalCanvas");
  const daltonCanvas = document.getElementById("daltonizedCanvas");
  const ctxOrig = origCanvas.getContext("2d");
  const ctxDalton = daltonCanvas.getContext("2d");
  const img = new Image();
  img.src = "sample.jpg"; // include sample.jpg in extension for preview
  img.onload = () => {
    ctxOrig.clearRect(0,0,origCanvas.width,origCanvas.height);
    ctxDalton.clearRect(0,0,daltonCanvas.width,daltonCanvas.height);
    ctxOrig.drawImage(img, 0, 0, origCanvas.width, origCanvas.height);
    ctxDalton.drawImage(img, 0, 0, daltonCanvas.width, daltonCanvas.height);

    chrome.storage.local.get(["cvdType","severity"], res => {
      const type = res.cvdType || "deuteranopia";
      const severity = res.severity ?? 1.0;

      const imageData = ctxDalton.getImageData(0,0,daltonCanvas.width, daltonCanvas.height);
      const data = imageData.data;

      const MATRICES = {
        protanopia: [
          [0.0, 2.02344, -2.52581],
          [0.0, 1.0,      0.0    ],
          [0.0, 0.0,      1.0    ]
        ],
        deuteranopia: [
          [1.0,      0.0,     0.0    ],
          [0.494207, 0.0,     1.24827],
          [0.0,      0.0,     1.0    ]
        ],
        tritanopia: [
          [1.0,     0.0,       0.0     ],
          [0.0,     1.0,       0.0     ],
          [-0.395913, 0.801109, 0.0    ]
        ]
      };
      const IDENTITY = [[1,0,0],[0,1,0],[0,0,1]];

      function getSeverityMatrix(type, severity=1.0){
        const base = MATRICES[type] || IDENTITY;
        const m = [];
        for (let i=0;i<3;i++){
          const row = [];
          for (let j=0;j<3;j++){
            row.push((1-severity)*IDENTITY[i][j] + severity*base[i][j]);
          }
          m.push(row);
        }
        return m;
      }
      function clamp(v){ return Math.min(255, Math.max(0, Math.round(v))); }
      function transformPixel(r,g,b,m){
        const R = m[0][0]*r + m[0][1]*g + m[0][2]*b;
        const G = m[1][0]*r + m[1][1]*g + m[1][2]*b;
        const B = m[2][0]*r + m[2][1]*g + m[2][2]*b;
        return [clamp(R), clamp(G), clamp(B)];
      }

      const matrix = (type === "achromatopsia") ? null : getSeverityMatrix(type, severity);

      for (let i=0;i<data.length;i+=4){
        const r = data[i], g = data[i+1], b = data[i+2];
        if (type === "achromatopsia") {
          const gray = 0.2126*r + 0.7152*g + 0.0722*b;
          data[i]=data[i+1]=data[i+2]=clamp(gray);
        } else {
          const [rn,gn,bn] = transformPixel(r,g,b,matrix);
          data[i]=rn; data[i+1]=gn; data[i+2]=bn;
        }
      }
      ctxDalton.putImageData(imageData, 0, 0);
    });
  };
});
