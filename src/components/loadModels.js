export async function loadFaceModels({ onProgress }) {
  // Load face-api.js script
  onProgress?.("Loading face-api.js library...");

  await new Promise((resolve, reject) => {
    if (window.faceapi) return resolve();

    const script = document.createElement("script");
    script.src =
      "https://cdn.jsdelivr.net/npm/face-api.js@0.22.2/dist/face-api.min.js";
    script.async = true;
    script.onload = resolve;
    script.onerror = reject;
    document.head.appendChild(script);
  });

  if (!window.faceapi) {
    throw new Error("face-api.js failed to load");
  }

  const faceapi = window.faceapi;

  const MODEL_URL =
    "https://cdn.jsdelivr.net/npm/@vladmandic/face-api@1.7.12/model";

  onProgress?.("Loading face detection model...");
  await faceapi.nets.tinyFaceDetector.loadFromUri(MODEL_URL);

  onProgress?.("Loading face landmark model...");
  await faceapi.nets.faceLandmark68Net.loadFromUri(MODEL_URL);

  onProgress?.("Loading face recognition model...");
  await faceapi.nets.faceRecognitionNet.loadFromUri(MODEL_URL);

  return faceapi; // ✅ important
}
