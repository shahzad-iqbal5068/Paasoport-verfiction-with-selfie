# 🔐 Face Recognition Identity Verification System

A real-time face recognition system for verifying identity by matching passport/ID card photos with live selfies using AI-powered facial recognition technology.

![Version](https://img.shields.io/badge/version-1.0.0-blue.svg)
![License](https://img.shields.io/badge/license-MIT-green.svg)
![React](https://img.shields.io/badge/React-18.0+-61DAFB?logo=react)
![Face-API.js](https://img.shields.io/badge/Face--API.js-0.22.2-orange)

---

## 📋 Table of Contents

- [Features](#-features)
- [Demo](#-demo)
- [Technologies](#-technologies)
- [Installation](#-installation)
- [Usage](#-usage)
- [How It Works](#-how-it-works)
- [Configuration](#-configuration)
- [Browser Support](#-browser-support)
- [API Reference](#-api-reference)
- [Troubleshooting](#-troubleshooting)
- [Contributing](#-contributing)
- [License](#-license)
- [Acknowledgments](#-acknowledgments)

---

## ✨ Features

- **🎯 High Accuracy**: Uses face-api.js neural networks with 128-dimensional face descriptors
- **📸 Live Webcam Capture**: Real-time selfie capture using browser WebRTC API
- **🆔 ID Card Recognition**: Supports passports, driver's licenses, and national ID cards
- **🔒 Privacy-First**: All processing happens client-side in the browser - no data uploaded
- **📊 Confidence Scoring**: Provides detailed match scores and confidence levels
- **📱 Responsive Design**: Works on desktop and mobile devices
- **⚡ Fast Processing**: Real-time face detection and comparison
- **🎨 Modern UI**: Clean, intuitive interface with visual feedback

---

## 🎬 Demo

### Screenshot

![Face Recognition Demo](https://via.placeholder.com/800x400.png?text=Add+Your+Screenshot+Here)

### Live Demo

🔗 [Try it live](https://your-demo-link.com) _(Add your deployed link)_

---

## 🛠 Technologies

### Core Technologies

- **React 18+** - Frontend framework
- **face-api.js 0.22.2** - Face detection and recognition
- **TensorFlow.js** - Machine learning backend
- **Lucide React** - Icon library
- **Tailwind CSS** - Styling framework

### AI Models Used

- **TinyFaceDetector** - Fast face detection
- **FaceLandmark68Net** - 68-point facial landmark detection
- **FaceRecognitionNet** - 128-dimensional face descriptor extraction

### Browser APIs

- **WebRTC API** - Webcam access
- **Canvas API** - Image capture and manipulation
- **FileReader API** - Image file processing

---

## 📦 Installation

### Prerequisites

- Node.js 16.x or higher
- npm or yarn package manager

### Clone Repository

```bash
git clone https://github.com/yourusername/face-recognition-system.git
cd face-recognition-system
```

### Install Dependencies

```bash
npm install
# or
yarn install
```

### Required Packages

```json
{
  "dependencies": {
    "react": "^18.0.0",
    "react-dom": "^18.0.0",
    "lucide-react": "^0.263.1"
  }
}
```

**Note:** face-api.js is loaded via CDN, no npm installation needed.

---

## 🚀 Usage

### Development Mode

```bash
npm run dev
# or
yarn dev
```

Visit `http://localhost:3000` in your browser.

### Production Build

```bash
npm run build
# or
yarn build
```

### Basic Implementation

```jsx
import FaceAPIFaceMatcher from "./components/FaceAPIFaceMatcher";

function App() {
  return (
    <div className="App">
      <FaceAPIFaceMatcher />
    </div>
  );
}
```

### Step-by-Step Usage

1. **Upload ID Card**

   - Click "Upload" button in the ID Card section
   - Select a clear photo of passport/ID card
   - Wait for face detection confirmation (green checkmark)

2. **Capture Selfie**

   - Click "Use Webcam" to start camera
   - Position your face in frame
   - Click "Capture" to take photo
   - Or upload an existing photo

3. **Verify Identity**
   - Click "Verify Identity" button
   - Wait for analysis (2-3 seconds)
   - Review match results and confidence score

---

## 🧠 How It Works

### Technical Overview

```
┌─────────────────┐
│   Upload ID     │
│   Card Photo    │
└────────┬────────┘
         │
         ▼
┌─────────────────────┐
│  Face Detection     │
│  (TinyFaceDetector) │
└─────────┬───────────┘
          │
          ▼
┌─────────────────────┐
│  Extract Landmarks  │
│  (68 points)        │
└─────────┬───────────┘
          │
          ▼
┌─────────────────────┐
│  Generate Descriptor│
│  (128 dimensions)   │
└─────────┬───────────┘
          │
          ▼
    [STORED IN STATE]
          │
          ├──────────────────────┐
          │                      │
┌─────────▼────────┐    ┌───────▼────────┐
│  Capture Selfie  │    │  Same Process  │
└─────────┬────────┘    │  for Selfie    │
          │             └───────┬────────┘
          ▼                     │
┌─────────────────────┐         │
│  Compare Descriptors│◄────────┘
│  (Euclidean Distance)│
└─────────┬───────────┘
          │
          ▼
┌─────────────────────┐
│  Calculate Match    │
│  Score & Confidence │
└─────────────────────┘
```

### Matching Algorithm

The system uses **Euclidean Distance** to compare face descriptors:

```javascript
distance = √(Σ(descriptor1[i] - descriptor2[i])²)
```

**Thresholds:**

- `distance < 0.4` → **HIGH** confidence match
- `distance 0.4-0.5` → **MEDIUM** confidence match
- `distance 0.5-0.6` → **LOW** confidence match
- `distance > 0.6` → **NO MATCH**

### Match Score Calculation

```javascript
matchScore = max(0, (1 - distance) × 100)
```

---

## ⚙️ Configuration

### Adjust Match Threshold

Edit the threshold in `FaceAPIFaceMatcher.jsx`:

```javascript
// Line ~250
const threshold = 0.6; // Default: 0.6

// More strict (fewer false positives)
const threshold = 0.5;

// More lenient (fewer false negatives)
const threshold = 0.7;
```

### Customize Confidence Levels

```javascript
// Line ~255
let confidence = "low";
if (distance < 0.4) {
  confidence = "high";
} else if (distance < 0.5) {
  confidence = "medium";
}
```

### Change Model URLs

```javascript
// Line ~35
const MODEL_URL =
  "https://cdn.jsdelivr.net/npm/@vladmandic/face-api@1.7.12/model";
```

---

## 🌐 Browser Support

| Browser     | Support | Notes          |
| ----------- | ------- | -------------- |
| Chrome 90+  | ✅ Full | Recommended    |
| Firefox 88+ | ✅ Full | Recommended    |
| Safari 14+  | ✅ Full | iOS 14.3+      |
| Edge 90+    | ✅ Full | Chromium-based |
| Opera 76+   | ✅ Full | -              |
| IE 11       | ❌ None | Not supported  |

### Required Features

- ES6+ JavaScript support
- WebRTC (getUserMedia)
- Canvas API
- FileReader API
- Async/Await

---

## 📚 API Reference

### Main Component Props

```typescript
interface FaceAPIFaceMatcherProps {
  threshold?: number; // Match threshold (default: 0.6)
  modelUrl?: string; // Custom model URL
  onMatch?: (result) => void; // Callback on match
  onError?: (error) => void; // Error callback
}
```

### Face Detection Result

```typescript
interface MatchResult {
  match: boolean; // True if faces match
  confidence: "high" | "medium" | "low";
  distance: number; // Euclidean distance
  threshold: number; // Threshold used
  percentage: number; // Match score percentage
  details: string; // Human-readable description
}
```

### Methods

```javascript
// Detect face in image
const detection = await detectFace(imageElement);

// Compare two faces
const result = await compareFaces(idImage, selfieImage);

// Reset state
reset();
```

---

## 🐛 Troubleshooting

### Models Not Loading

**Problem:** "Loading face-api.js library..." stuck

**Solution:**

- Check internet connection
- Verify CDN is accessible
- Try using local models:
  ```bash
  npm install @vladmandic/face-api
  ```

### Webcam Not Working

**Problem:** Camera permission denied

**Solution:**

- Check browser permissions
- Ensure HTTPS connection (localhost is OK)
- Try different browser
- Check if another app is using camera

### Face Not Detected

**Problem:** "No face detected in image"

**Solutions:**

- Ensure face is clearly visible
- Use good lighting
- Face should be front-facing
- Remove glasses/hats if possible
- Image resolution should be at least 480px
- Avoid extreme angles

### False Negatives (Same Person Not Matching)

**Solutions:**

- Increase threshold to 0.65-0.7
- Ensure similar lighting conditions
- Use recent photos
- Face should have similar expressions
- Check image quality

### False Positives (Different People Matching)

**Solutions:**

- Decrease threshold to 0.5-0.55
- Use higher quality images
- Ensure full face is visible
- Avoid partial faces

---

## 🧪 Testing

### Run Tests

```bash
npm test
# or
yarn test
```

### Test Cases

1. **Same Person Test**: Upload two photos of the same person

   - Expected: Match with high/medium confidence

2. **Different People Test**: Upload photos of two different people

   - Expected: No match

3. **Poor Lighting Test**: Test with low-quality images

   - Expected: Lower confidence or detection failure

4. **Angle Test**: Test with different face angles
   - Expected: Match with medium/low confidence

---

## 📈 Performance

### Benchmarks

| Operation             | Time      | Notes                 |
| --------------------- | --------- | --------------------- |
| Model Loading         | 2-5s      | One-time on page load |
| Face Detection        | 200-500ms | Per image             |
| Descriptor Extraction | 100-300ms | Per image             |
| Comparison            | <50ms     | Nearly instant        |
| Total Match Time      | 2-3s      | End-to-end            |

### Optimization Tips

1. **Use TinyFaceDetector** (already implemented) - 3x faster than SSD
2. **Resize large images** before processing
3. **Cache face descriptors** for multiple comparisons
4. **Use Web Workers** for heavy processing (future improvement)

---

## 🤝 Contributing

Contributions are welcome! Please follow these steps:

1. Fork the repository
2. Create feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit changes (`git commit -m 'Add AmazingFeature'`)
4. Push to branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

### Code Style

- Use ESLint and Prettier
- Follow React best practices
- Add comments for complex logic
- Write meaningful commit messages

---

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

```
MIT License

Copyright (c) 2025 Your Name

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction...
```

---

## 🙏 Acknowledgments

- **face-api.js** by Vladimir Mandic - Face detection library
- **TensorFlow.js** by Google - Machine learning framework
- **FaceNet** paper by Google Research - Face recognition architecture
- **Lucide Icons** - Beautiful icon library
- **Tailwind CSS** - Utility-first CSS framework

### Research Papers

- [FaceNet: A Unified Embedding for Face Recognition and Clustering](https://arxiv.org/abs/1503.03832)
- [Deep Face Recognition](https://www.robots.ox.ac.uk/~vgg/publications/2015/Parkhi15/parkhi15.pdf)

---

## 📧 Contact

**Your Name** - [@yourtwitter](https://twitter.com/yourtwitter) - email@example.com

Project Link: [https://github.com/yourusername/face-recognition-system](https://github.com/yourusername/face-recognition-system)

---

## 🗺️ Roadmap

- [x] Basic face detection
- [x] Webcam integration
- [x] Face matching algorithm
- [ ] Multiple face comparison
- [ ] Video stream matching
- [ ] Mobile app version
- [ ] API endpoint integration
- [ ] Database storage support
- [ ] Admin dashboard
- [ ] Audit log system

---

## ⚖️ Legal & Compliance

### GDPR Compliance

- All processing happens client-side
- No data transmitted to servers
- No cookies or tracking
- Users control their data

### Privacy Notice

This application does not store, transmit, or share any personal data. All facial recognition processing occurs locally in your browser.

### Responsible Use

This software should be used ethically and in compliance with local laws regarding biometric data and facial recognition.

---

**Made with ❤️ by [Your Name](https://github.com/yourusername)**

_Star ⭐ this repository if you found it helpful!_
