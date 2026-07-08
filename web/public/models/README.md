# MediaPipe Pose Landmarker Model

Vision AI requires the Pose Landmarker task model for on-device pose detection.

## Required file

Place the model file at:

```text
web/public/models/pose_landmarker_full.task
```

Download from the [MediaPipe Pose Landmarker model page](https://developers.google.com/mediapipe/solutions/vision/pose_landmarker) (use the **full** variant for best accuracy).

## Loading

The model is **lazy-loaded** when a user starts a Vision AI session. It is not bundled in the main app chunk.

## Privacy

No video frames or landmark streams are uploaded. Inference runs entirely in the browser.
