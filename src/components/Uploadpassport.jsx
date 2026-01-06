import React, { useState, useEffect, useRef } from "react";
import Webcam from "react-webcam";
import * as faceapi from "face-api.js";

import {
  FaceDetector,
  FaceLandmarker,
  FilesetResolver,
} from "@mediapipe/tasks-vision";

const UploadPassport = () => {
  const webcamRef = useRef(null);
  const [openModel, setOpenModel] = useState(false);
  const [openWebCam, setOpenWebCam] = useState(false);

  const [selectedFile, setSelectedFile] = useState(null);
  const [faceDetector, setFaceDetector] = useState(null);
  const [faceLandmarker, setFaceLandmarker] = useState(null);

  useEffect(() => {
    async function init() {
      try {
        // ✅ 1. Load WASM from CDN (NO public folder)
        const vision = await FilesetResolver.forVisionTasks(
          "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@latest/wasm"
        );

        // ✅ 2. FaceDetector WITH MODEL PATH (this was missing before)
        const detector = await FaceDetector.createFromOptions(vision, {
          baseOptions: {
            modelAssetPath: "/face_landmarker.task", // your local copy

            //   "https://storage.googleapis.com/mediapipe-models/face_detector/blaze_face_short_range/float16/1/blaze_face_short_range.tflite",
          },
          runningMode: "IMAGE",
        });
        setFaceDetector(detector);

        // ✅ 3. FaceLandmarker WITH MODEL PATH
        const landmarker = await FaceLandmarker.createFromOptions(vision, {
          baseOptions: {
            modelAssetPath:
              "https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task",
          },
          runningMode: "IMAGE",
          numFaces: 1,
        });
        setFaceLandmarker(landmarker);

        console.log("✅ MediaPipe initialized");
      } catch (err) {
        console.error("❌ MediaPipe init failed:", err);
      }
    }

    init();
  }, []);

  const handleUpload = () => {
    setOpenModel(true);
  };

  const handleFileChange = async (event) => {
    const file = event.target.files[0];
    if (!file || !faceDetector || !faceLandmarker) {
      alert("Please wait for AI models to load...");
      return;
    }

    const reader = new FileReader();
    reader.onload = async () => {
      const base64string = reader.result;
      setSelectedFile(base64string); // For UI preview

      // Create image element for MediaPipe
      const img = await new Promise((resolve) => {
        const image = new Image();
        image.src = base64string;
        image.onload = () => resolve(image);
      });

      let faceDeducted = null;
      let facePoints = null;

      // 1. Detect Face Bounding Box
      const detectionResult = faceDetector.detect(img);
      if (detectionResult.detections.length > 0) {
        faceDeducted = detectionResult.detections[0].boundingBox;
        console.log("✅ Face detected");
      }

      // 2. Detect Landmarks (Orientation/Points)
      const landmarkResult = faceLandmarker.detect(img);
      if (landmarkResult.faceLandmarks.length > 0) {
        facePoints = landmarkResult.faceLandmarks[0];
        console.log("✅ Landmarks detected");
      }

      // 3. Prepare the Final JSON Object
      const payload = {
        id: Date.now(), // Unique ID for json-server
        passportimg: base64string, // Using the local variable, not state
        landmarks: facePoints,
        faceBoundingBox: faceDeducted,
        uploadDate: new Date().toISOString(),
      };

      console.log("Sending to JSON Server:", payload);
      savePassportData(payload);
    };

    reader.readAsDataURL(file);
  };
  const savePassportData = async (Data) => {
    const response = await fetch("http://localhost:5000/userPassportData", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(Data),
    });

    if (response.ok) {
      alert("Data saved to JSON database!");
    }
  };
  const handleCapture = async () => {
    const screenshot = webcamRef.current.getScreenshot();
    if (!screenshot) return;

    console.log("capture image is ", screenshot);
    // Convert to Image
    const img = await new Promise((resolve) => {
      const image = new Image();
      image.src = screenshot;
      image.onload = () => resolve(image);
    });

    // Detect landmarks on captured image
    const landmarkResult = faceLandmarker.detect(img);
    if (landmarkResult.faceLandmarks.length === 0) {
      alert("No face detected. Try again.");
      return;
    }

    const liveFacePoints = landmarkResult.faceLandmarks[0];
    console.log("Live Face Landmarks:", liveFacePoints);

    // Call compare function
    compareFaces(liveFacePoints);
    setOpenWebCam(false);
  };
  const compareFaces = (liveLandmarks) => {
    if (!selectedFile) {
      alert("Upload passport image first!");
      return;
    }

    // Fetch passport landmarks from JSON (or state)
    fetch("http://localhost:5000/userPassportData")
      .then((res) => res.json())
      .then((data) => {
        // Let's take the latest uploaded passport
        const passportData = data[data.length - 1];
        const passportLandmarks = passportData.landmarks;

        // Compare landmarks: compute average distance
        const distances = liveLandmarks.map((point, idx) => {
          const dx = point.x - passportLandmarks[idx].x;
          const dy = point.y - passportLandmarks[idx].y;
          return Math.sqrt(dx * dx + dy * dy);
        });

        const avgDistance =
          distances.reduce((sum, d) => sum + d, 0) / distances.length;

        console.log("Average Landmark Distance:", avgDistance);

        if (avgDistance < 0.05) {
          alert("✅ Face Matched!");
        } else {
          alert("❌ Face NOT Matched!");
        }
      });
  };
  return (
    <div>
      <div className="flex gap-5">
        <button
          className="rounded bg-blue-400 hover:bg-blue-500 p-2"
          onClick={handleUpload}
        >
          Upload Passport
        </button>
        <button
          className="rounded bg-blue-400 hover:bg-blue-500 p-2"
          onClick={() => setOpenWebCam(true)}
        >
          capture Picture
        </button>
      </div>

      {openModel && (
        <div className="flex gap-2 mt-2">
          <input
            type="file"
            accept="image/*"
            className="text-sm text-slate-500 // file:mr-4 file:py-2 file:px-4 // file:rounded file:border-0 // file:text-sm file:font-semibold // file:bg-blue-50 file:text-blue-700 // hover:file:bg-blue-100"
            onChange={handleFileChange}
          />
        </div>
      )}
      {openWebCam && (
        <>
          <div className="mx-auto max-h-96 w-full max-w-lg">
            <Webcam
              ref={webcamRef}
              audio={false}
              mirrored
              screenshotFormat="image/jpeg"
            />
          </div>
          <div className="mx-auto my-3 flex w-full max-w-lg justify-center">
            <button
              onClick={handleCapture}
              // className="mt-2 rounded-lg bg-blue-600 px-4 py-2 text-white disabled:opacity-50"
              color="primary"
              variant="outlined"
            >
              Capture Photo
            </button>
          </div>
        </>
      )}
    </div>
  );
};

export default UploadPassport;
