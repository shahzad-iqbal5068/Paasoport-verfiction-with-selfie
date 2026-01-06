import React, { useState, useRef, useEffect } from "react";
import { loadFaceModels } from "./loadModels";
import {
  Camera,
  Upload,
  CheckCircle,
  XCircle,
  AlertCircle,
  Video,
  X,
  Loader,
} from "lucide-react";

export default function FaceAPIFaceMatcher() {
  const [idImage, setIdImage] = useState(null);
  const [idDescriptor, setIdDescriptor] = useState(null);
  const [selfieImage, setSelfieImage] = useState(null);
  const [matchResult, setMatchResult] = useState(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [showWebcam, setShowWebcam] = useState(false);
  const [stream, setStream] = useState(null);
  const [modelsLoaded, setModelsLoaded] = useState(false);
  const [loadingProgress, setLoadingProgress] = useState("");

  const idInputRef = useRef(null);
  const selfieInputRef = useRef(null);
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const faceApiRef = useRef(null);

  // Load face-api.js models
  //   useEffect(() => {
  //     async function loadModels() {
  //       try {
  //         setLoadingProgress("Loading face-api.js library...");

  //         // Load face-api.js from CDN
  //         await new Promise((resolve, reject) => {
  //           const script = document.createElement("script");
  //           script.src =
  //             "https://cdn.jsdelivr.net/npm/face-api.js@0.22.2/dist/face-api.min.js";
  //           script.async = true;
  //           script.onload = resolve;
  //           script.onerror = reject;
  //           document.head.appendChild(script);
  //         });

  //         // Wait for faceapi to be available
  //         await new Promise((resolve) => setTimeout(resolve, 500));

  //         if (!window.faceapi) {
  //           throw new Error("face-api.js failed to load");
  //         }

  //         faceApiRef.current = window.faceapi;
  //         const faceapi = window.faceapi;

  //         // Model URLs from CDN
  //         const MODEL_URL =
  //           "https://cdn.jsdelivr.net/npm/@vladmandic/face-api@1.7.12/model";

  //         setLoadingProgress("Loading face detection model...");
  //         await faceapi.nets.tinyFaceDetector.loadFromUri(MODEL_URL);

  //         setLoadingProgress("Loading face landmark model...");
  //         await faceapi.nets.faceLandmark68Net.loadFromUri(MODEL_URL);

  //         setLoadingProgress("Loading face recognition model...");
  //         await faceapi.nets.faceRecognitionNet.loadFromUri(MODEL_URL);

  //         setModelsLoaded(true);
  //         setLoadingProgress("");
  //         console.log("✅ All face-api.js models loaded successfully");
  //       } catch (error) {
  //         console.error("❌ Error loading models:", error);
  //         setLoadingProgress("Failed to load models. Please refresh the page.");
  //       }
  //     }

  //     loadModels();
  //   }, []);
  useEffect(() => {
    async function init() {
      try {
        const faceapi = await loadFaceModels({
          onProgress: setLoadingProgress,
        });

        faceApiRef.current = faceapi;
        setModelsLoaded(true);
        setLoadingProgress("");
      } catch (err) {
        console.error(err);
        setLoadingProgress("Failed to load models");
      }
    }

    init();
  }, []);

  useEffect(() => {
    return () => {
      if (stream) {
        stream.getTracks().forEach((track) => track.stop());
      }
    };
  }, [stream]);

  const detectFace = async (imageElement) => {
    const faceapi = faceApiRef.current;
    if (!faceapi) throw new Error("face-api.js not loaded");

    // Detect face with landmarks and descriptor
    const detection = await faceapi
      .detectSingleFace(imageElement, new faceapi.TinyFaceDetectorOptions())
      .withFaceLandmarks()
      .withFaceDescriptor();

    if (!detection) {
      throw new Error("No face detected");
    }

    return detection;
  };

  const handleIdUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (!modelsLoaded) {
      alert("Please wait for face detection models to load...");
      return;
    }

    const reader = new FileReader();
    reader.onload = async () => {
      const base64string = reader.result;
      setIdImage(base64string);
      setMatchResult(null);

      try {
        // Create image element
        const img = await new Promise((resolve, reject) => {
          const image = new Image();
          image.src = base64string;
          image.crossOrigin = "anonymous";
          image.onload = () => resolve(image);
          image.onerror = reject;
        });

        // Detect face and get descriptor
        const detection = await detectFace(img);
        setIdDescriptor(detection.descriptor);
        console.log("✅ ID card face detected and analyzed");
      } catch (error) {
        console.error("Error detecting face in ID:", error);
        alert(
          `Could not detect face in ID card: ${error.message}\n\nTips:\n• Ensure face is clearly visible\n• Use good lighting\n• Avoid glare or shadows`
        );
        setIdImage(null);
      }
    };
    reader.readAsDataURL(file);
  };

  const startWebcam = async () => {
    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "user", width: 640, height: 480 },
      });
      setStream(mediaStream);
      setShowWebcam(true);
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
      }
    } catch (error) {
      alert("Unable to access webcam. Please check permissions.");
      console.error("Webcam error:", error);
    }
  };

  const stopWebcam = () => {
    if (stream) {
      stream.getTracks().forEach((track) => track.stop());
      setStream(null);
    }
    setShowWebcam(false);
  };

  const capturePhoto = async () => {
    if (!videoRef.current || !canvasRef.current) return;

    if (!modelsLoaded) {
      alert("Please wait for face detection models to load...");
      return;
    }

    const video = videoRef.current;
    const canvas = canvasRef.current;
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext("2d");
    ctx.drawImage(video, 0, 0);
    const imageData = canvas.toDataURL("image/jpeg");

    setSelfieImage(imageData);
    stopWebcam();
    setMatchResult(null);
  };

  const handleSelfieUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      setSelfieImage(reader.result);
      setMatchResult(null);
    };
    reader.readAsDataURL(file);
  };

  const compareFaces = async () => {
    if (!idImage || !selfieImage || !idDescriptor) {
      alert("Please upload both ID card and selfie images first");
      return;
    }

    if (!modelsLoaded) {
      alert("Face detection models are still loading...");
      return;
    }

    setIsAnalyzing(true);
    setMatchResult(null);

    try {
      const faceapi = faceApiRef.current;

      // Create image element for selfie
      const selfieImg = await new Promise((resolve, reject) => {
        const image = new Image();
        image.src = selfieImage;
        image.crossOrigin = "anonymous";
        image.onload = () => resolve(image);
        image.onerror = reject;
      });

      // Detect face in selfie
      const selfieDetection = await detectFace(selfieImg);
      console.log("✅ Selfie face detected and analyzed");

      // Calculate Euclidean distance between descriptors
      const distance = faceapi.euclideanDistance(
        idDescriptor,
        selfieDetection.descriptor
      );
      console.log("Face distance:", distance);

      // Thresholds for face-api.js (lower is better match)
      // Typical range: 0.0-1.0, where <0.6 is same person
      const threshold = 0.6;
      const isMatch = distance < threshold;

      let confidence = "low";
      if (distance < 0.4) {
        confidence = "high";
      } else if (distance < 0.5) {
        confidence = "medium";
      } else if (distance < threshold) {
        confidence = "low";
      }

      setMatchResult({
        match: isMatch,
        confidence: confidence,
        distance: distance.toFixed(4),
        threshold: threshold,
        percentage: Math.max(0, (1 - distance) * 100).toFixed(1),
        details: isMatch
          ? `Faces match with ${confidence} confidence. Match score: ${(
              (1 - distance) *
              100
            ).toFixed(1)}%`
          : `Faces do not match. Distance (${distance.toFixed(
              4
            )}) exceeds threshold (${threshold}). Match score: ${(
              (1 - distance) *
              100
            ).toFixed(1)}%`,
      });
    } catch (error) {
      console.error("Error analyzing faces:", error);
      setMatchResult({
        match: false,
        confidence: "low",
        details: `Error: ${error.message}. Make sure both images contain clearly visible faces.`,
      });
    } finally {
      setIsAnalyzing(false);
    }
  };

  const reset = () => {
    setIdImage(null);
    setIdDescriptor(null);
    setSelfieImage(null);
    setMatchResult(null);
    stopWebcam();
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-indigo-100 p-6">
      <div className="max-w-6xl mx-auto">
        <div className="bg-white rounded-2xl shadow-xl p-8">
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold text-gray-800 mb-2">
              Face Recognition System
            </h1>
            <p className="text-gray-600">
              Powered by face-api.js - Advanced neural network face matching
            </p>

            {!modelsLoaded && loadingProgress && (
              <div className="mt-4 bg-blue-50 border border-blue-200 rounded-lg p-3 flex items-center justify-center gap-2">
                <Loader className="w-5 h-5 animate-spin text-blue-600" />
                <span className="text-blue-800">{loadingProgress}</span>
              </div>
            )}

            {modelsLoaded && (
              <div className="mt-4 bg-green-50 border border-green-200 rounded-lg p-3">
                <span className="text-green-800 font-semibold">
                  Face recognition models loaded
                </span>
              </div>
            )}
          </div>

          <div className="grid md:grid-cols-2 gap-6 mb-8">
            {/* ID Card Upload */}
            <div className="border-2 border-dashed border-gray-300 rounded-xl p-6 hover:border-purple-400 transition-colors">
              <h3 className="text-lg font-semibold text-gray-700 mb-4 flex items-center gap-2">
                <Upload className="w-5 h-5" />
                ID Card / Passport
                {idDescriptor && (
                  <span className="text-xs bg-green-100 text-green-700 px-2 py-1 rounded">
                    ✓ Face detected
                  </span>
                )}
              </h3>

              <input
                ref={idInputRef}
                type="file"
                accept="image/*"
                onChange={handleIdUpload}
                className="hidden"
              />

              {!idImage ? (
                <button
                  onClick={() => idInputRef.current?.click()}
                  disabled={!modelsLoaded}
                  className="w-full h-64 bg-gray-50 rounded-lg flex flex-col items-center justify-center hover:bg-gray-100 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <Upload className="w-12 h-12 text-gray-400 mb-2" />
                  <span className="text-gray-600">Click to upload ID card</span>
                  <span className="text-xs text-gray-500 mt-2">
                    Accepts passports, driving licenses, ID cards
                  </span>
                </button>
              ) : (
                <div className="relative">
                  <img
                    src={idImage}
                    alt="ID Card"
                    className="w-full h-64 object-contain rounded-lg bg-gray-50"
                  />
                  <button
                    onClick={() => {
                      setIdImage(null);
                      setIdDescriptor(null);
                    }}
                    className="absolute top-2 right-2 bg-red-500 text-white px-3 py-1 rounded-lg text-sm hover:bg-red-600"
                  >
                    Remove
                  </button>
                </div>
              )}
            </div>

            {/* Selfie Capture */}
            <div className="border-2 border-dashed border-gray-300 rounded-xl p-6 hover:border-purple-400 transition-colors">
              <h3 className="text-lg font-semibold text-gray-700 mb-4 flex items-center gap-2">
                <Camera className="w-5 h-5" />
                Current Selfie
              </h3>

              <input
                ref={selfieInputRef}
                type="file"
                accept="image/*"
                onChange={handleSelfieUpload}
                className="hidden"
              />

              {!selfieImage && !showWebcam ? (
                <div className="space-y-3">
                  <button
                    onClick={startWebcam}
                    disabled={!modelsLoaded}
                    className="w-full h-32 bg-purple-50 rounded-lg flex flex-col items-center justify-center hover:bg-purple-100 transition-colors border-2 border-purple-200 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <Video className="w-10 h-10 text-purple-600 mb-2" />
                    <span className="text-purple-700 font-semibold">
                      Use Webcam
                    </span>
                  </button>

                  <div className="text-center text-gray-500 text-sm">or</div>

                  <button
                    onClick={() => selfieInputRef.current?.click()}
                    disabled={!modelsLoaded}
                    className="w-full h-32 bg-gray-50 rounded-lg flex flex-col items-center justify-center hover:bg-gray-100 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <Upload className="w-10 h-10 text-gray-400 mb-2" />
                    <span className="text-gray-600">Upload Photo</span>
                  </button>
                </div>
              ) : showWebcam ? (
                <div className="relative">
                  <video
                    ref={videoRef}
                    autoPlay
                    playsInline
                    className="w-full h-64 object-cover rounded-lg bg-black"
                  />
                  <div className="absolute bottom-4 left-0 right-0 flex justify-center gap-3">
                    <button
                      onClick={capturePhoto}
                      className="bg-purple-600 text-white px-6 py-2 rounded-lg font-semibold hover:bg-purple-700 flex items-center gap-2 shadow-lg"
                    >
                      <Camera className="w-5 h-5" />
                      Capture
                    </button>
                    <button
                      onClick={stopWebcam}
                      className="bg-red-500 text-white px-6 py-2 rounded-lg font-semibold hover:bg-red-600 flex items-center gap-2 shadow-lg"
                    >
                      <X className="w-5 h-5" />
                      Cancel
                    </button>
                  </div>
                </div>
              ) : (
                <div className="relative">
                  <img
                    src={selfieImage}
                    alt="Selfie"
                    className="w-full h-64 object-contain rounded-lg bg-gray-50"
                  />
                  <button
                    onClick={() => setSelfieImage(null)}
                    className="absolute top-2 right-2 bg-red-500 text-white px-3 py-1 rounded-lg text-sm hover:bg-red-600"
                  >
                    Remove
                  </button>
                </div>
              )}

              <canvas ref={canvasRef} className="hidden" />
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-4 justify-center mb-8">
            <button
              onClick={compareFaces}
              disabled={
                !idImage || !selfieImage || isAnalyzing || !modelsLoaded
              }
              className="bg-purple-600 text-white px-8 py-3 rounded-lg font-semibold hover:bg-purple-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors flex items-center gap-2"
            >
              {isAnalyzing && <Loader className="w-5 h-5 animate-spin" />}
              {isAnalyzing ? "Analyzing Faces..." : "Verify Identity"}
            </button>

            <button
              onClick={reset}
              className="bg-gray-200 text-gray-700 px-8 py-3 rounded-lg font-semibold hover:bg-gray-300 transition-colors"
            >
              Reset
            </button>
          </div>

          {/* Results */}
          {matchResult && (
            <div
              className={`rounded-xl p-6 ${
                matchResult.match
                  ? "bg-green-50 border-2 border-green-200"
                  : "bg-red-50 border-2 border-red-200"
              }`}
            >
              <div className="flex items-start gap-4">
                {matchResult.match ? (
                  <CheckCircle className="w-8 h-8 text-green-600 flex-shrink-0" />
                ) : (
                  <XCircle className="w-8 h-8 text-red-600 flex-shrink-0" />
                )}

                <div className="flex-1">
                  <h3
                    className={`text-xl font-bold mb-2 ${
                      matchResult.match ? "text-green-800" : "text-red-800"
                    }`}
                  >
                    {matchResult.match
                      ? "Identity Verified ✓"
                      : "Identity Verification Failed ✗"}
                  </h3>

                  <div className="space-y-2 text-gray-700">
                    <p>
                      <strong>Confidence:</strong>{" "}
                      <span
                        className={`inline-block px-3 py-1 rounded-full text-sm font-semibold ${
                          matchResult.confidence === "high"
                            ? "bg-green-200 text-green-800"
                            : matchResult.confidence === "medium"
                            ? "bg-yellow-200 text-yellow-800"
                            : "bg-red-200 text-red-800"
                        }`}
                      >
                        {matchResult.confidence.toUpperCase()}
                      </span>
                    </p>

                    {matchResult.percentage && (
                      <p>
                        <strong>Match Score:</strong> {matchResult.percentage}%
                      </p>
                    )}

                    {matchResult.distance && (
                      <p className="text-sm">
                        <strong>Face Distance:</strong> {matchResult.distance}
                        <span className="text-gray-500 ml-2">
                          (threshold: {matchResult.threshold})
                        </span>
                      </p>
                    )}

                    <p>
                      <strong>Analysis:</strong> {matchResult.details}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
