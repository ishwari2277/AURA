// daltonize.js
// Image daltonization with severity, live-reacting to storage changes and a proper toggle.
// Keeps original image src in data-original-src to allow safe revert.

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

function getSeverityMatrix(type, severity=1.0) {
  const base = MATRICES[type];
  if (!base) return IDENTITY;
  const matrix = [];
  for (let i=0;i<3;i++){
    const row = [];
    for (let j=0;j<3;j++){
      row.push((1-severity)*IDENTITY[i][j] + severity*base[i][j]);
    }
    matrix.push(row);
  }
  return matrix;
}

function clamp(v) { return Math.min(255, Math.max(0, Math.round(v))); }

function transformPixel(r,g,b,m){
  const rNew = m[0][0]*r + m[0][1]*g + m[0][2]*b;
  const gNew = m[1][0]*r + m[1][1]*g + m[1][2]*b;
  const bNew = m[2][0]*r + m[2][1]*g + m[2][2]*b;
  return [clamp(rNew), clamp(gNew), clamp(bNew)];
}

function daltonizeImageElement(img, type="deuteranopia", severity=1.0) {
  // store original src to allow revert
  if (!img.dataset.originalSrc) img.dataset.originalSrc = img.src;

  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d");
  const w = img.naturalWidth || img.width || 0;
  const h = img.naturalHeight || img.height || 0;
  if (w === 0 || h === 0) return;

  canvas.width = w;
  canvas.height = h;

  try {
    ctx.drawImage(img, 0, 0, w, h);
    const imageData = ctx.getImageData(0, 0, w, h);
    const data = imageData.data;

    if (type === "achromatopsia") {
      for (let i=0;i<data.length;i+=4){
        const r = data[i], g = data[i+1], b = data[i+2];
        const gray = 0.2126*r + 0.7152*g + 0.0722*b;
        data[i]=data[i+1]=data[i+2]=clamp(gray);
      }
    } else {
      const matrix = getSeverityMatrix(type, severity);
      for (let i=0;i<data.length;i+=4){
        const r = data[i], g = data[i+1], b = data[i+2];
        const [rn,gn,bn] = transformPixel(r,g,b,matrix);
        data[i]=rn; data[i+1]=gn; data[i+2]=bn;
      }
    }

    ctx.putImageData(imageData, 0, 0);
    img.src = canvas.toDataURL();
    img.dataset.daltonized = "1";
  } catch (err) {
    // CORS-protected images will throw on getImageData; skip them gracefully
    // console.warn("Daltonize skipped (CORS or other):", err);
  }
}

function applyDaltonizationToPage(type="deuteranopia", severity=1.0) {
  // Rebuild from originals: revert then apply to avoid stacking transforms
  revertDaltonization();
  const images = document.querySelectorAll("img");
  images.forEach(img => daltonizeImageElement(img, type, severity));
}

function revertDaltonization() {
  const images = document.querySelectorAll("img[data-original-src]");
  images.forEach(img => {
    if (img.dataset.originalSrc) {
      img.src = img.dataset.originalSrc;
    }
    img.removeAttribute("data-daltonized");
  });
}

// On load: apply if enabled
chrome.storage.local.get(["cvdType","severity","daltonizeEnabled"], res => {
  const enabled = !!res.daltonizeEnabled;
  if (enabled && res.cvdType && res.cvdType !== "normal") {
    applyDaltonizationToPage(res.cvdType, res.severity ?? 1.0);
  }
});

// React to storage changes
chrome.storage.onChanged.addListener((changes, area) => {
  if (area !== "local") return;

  // If toggle changed
  if (changes.daltonizeEnabled) {
    const nowEnabled = !!changes.daltonizeEnabled.newValue;
    if (!nowEnabled) {
      revertDaltonization();
      return;
    } else {
      // enabled -> apply with current params
      chrome.storage.local.get(["cvdType","severity"], res => {
        if (res.cvdType && res.cvdType !== "normal") {
          applyDaltonizationToPage(res.cvdType, res.severity ?? 1.0);
        }
      });
      return;
    }
  }

  // If cvdType or severity changed and daltonize is enabled -> reapply
  if (changes.cvdType || changes.severity) {
    chrome.storage.local.get(["daltonizeEnabled","cvdType","severity"], res => {
      if (res.daltonizeEnabled && res.cvdType && res.cvdType !== "normal") {
        applyDaltonizationToPage(res.cvdType, res.severity ?? 1.0);
      } else {
        revertDaltonization();
      }
    });
  }
});
