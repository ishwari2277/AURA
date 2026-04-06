// diagnostic.js
// Runs inside diagnostic.html. Determines cvdType and stores it to chrome.storage.
// daltonize.js listens for changes and will apply immediately if enabled.

document.getElementById("testForm").addEventListener("submit", e => {
  e.preventDefault();
  const form = new FormData(e.target);
  const answers = {};
  for (let [k,v] of form.entries()) answers[k] = (v || "").toString().trim().toLowerCase();

  const expected = {
    plate1: "12",
    plate2: "8",
    plate3: "6",
    plate4: "29",
    plate5: "57",
    plate6: "5",
    plate7: "triangle top-right, circle bottom-left",
    plate8: "circle top-right, x bottom-left",
    plate9: "triangle top, circle bottom",
    plate10: "x top-right, circle bottom-left"
  };

  let errorsRedGreen = 0;
  let errorsTritan = 0;

  for (let i=1;i<=6;i++){
    if (answers["plate"+i] !== expected["plate"+i]) errorsRedGreen++;
  }
  for (let i=7;i<=10;i++){
    if (answers["plate"+i] !== expected["plate"+i]) errorsTritan++;
  }

  let result = "Normal Vision";
  let cvdType = "normal";

  if (errorsRedGreen >= 5 && errorsTritan >= 3) {
    result = "Possible Achromatopsia (Total Color Blindness)";
    cvdType = "achromatopsia";
  } else if (errorsRedGreen >= 3) {
    result = "Possible Red-Green Deficiency (Protan/Deutan)";
    cvdType = "deuteranopia";
  } else if (errorsTritan >= 2) {
    result = "Possible Blue-Yellow Deficiency (Tritan)";
    cvdType = "tritanopia";
  }

  document.getElementById("result").innerText = result;

  // store cvdType and enable daltonization (so pages update immediately)
  chrome.storage.local.set({ cvdType, daltonizeEnabled: true }, () => {
    // small visual confirmation: keep message for 2s then close tab (optional)
    setTimeout(() => {
      // close the diagnostic tab/window if desired (works for extension created tab)
      try { window.close(); } catch (e) { /* ignore */ }
    }, 1200);
  });
});
