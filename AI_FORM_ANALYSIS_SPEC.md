# AI_FORM_ANALYSIS_SPEC.md

# Overview

Coachak Form Analysis Engine v1

Goal:

Provide real-time exercise analysis using MediaPipe Pose and a Rule-Based Engine.

Target Accuracy:

* Rep Counting > 95%
* Form Detection > 90%

---

# Pipeline

Camera

↓

MediaPipe Pose

↓

33 Landmarks

↓

Angle Calculator

↓

State Machine

↓

Rule Engine

↓

Feedback Generator

↓

User Interface

---

# Landmark Mapping

Important Points

```text
Shoulder
Elbow
Wrist

Hip
Knee
Ankle

Heel
Foot Index
```

---

# Angle Formula

```text
Angle(A,B,C)
```

B is the joint.

Example:

```text
Hip-Knee-Ankle
```

Calculates Knee Angle.

---

# Exercise 1: Squat

## Angles

Knee Angle

Hip Angle

Back Angle

---

## States

Standing

↓

Descending

↓

Bottom

↓

Ascending

↓

Standing

---

## Good Form

Knee Angle

80° - 100°

---

Back Angle

Neutral

---

## Errors

### Shallow Squat

Condition

```text
Knee Angle > 120°
```

Feedback

```text
Go Lower
```

---

### Knee Valgus

Condition

```text
Knees move inward
```

Feedback

```text
Keep Knees Out
```

---

### Rounded Back

Condition

```text
Back Angle Threshold
```

Feedback

```text
Straighten Your Back
```

---

# Exercise 2: Push-Up

## Angles

Elbow Angle

Shoulder Angle

Body Alignment

---

## States

Top

↓

Down

↓

Top

---

## Good Form

Bottom Position

```text
Elbow <= 90°
```

---

## Errors

Half Rep

↓

Go Lower

---

Bent Hips

↓

Keep Body Straight

---

# Exercise 3: Plank

## Metrics

Shoulder-Hip-Ankle Alignment

---

## Errors

Hip Too High

↓

Lower Your Hips

---

Hip Too Low

↓

Raise Your Hips

---

# Exercise 4: Lunges

## Metrics

Front Knee

Back Knee

Torso Angle

---

## Errors

Front Knee Too Forward

↓

Keep Knee Above Foot

---

Torso Lean

↓

Keep Chest Up

---

# Exercise 5: Jumping Jacks

## Goal

Detect:

* Repetitions
* Full Range Of Motion
* Symmetry

---

## Metrics

Hand Distance

Foot Distance

Shoulder Angle

Hip Width

---

## States

Closed Position

↓

Opening

↓

Open Position

↓

Closing

↓

Closed Position

=

1 Rep

---

## Good Form

Hands Above Head

Feet Wider Than Shoulder Width

Full Extension

---

## Errors

### Partial Arm Raise

Condition

Hands Below Head

Feedback

```text
Raise Your Arms Higher
```

---

### Narrow Jump

Condition

Feet Not Wide Enough

Feedback

```text
Jump Wider
```

---

### Asymmetrical Movement

Condition

Left Side ≠ Right Side

Feedback

```text
Keep Both Sides Balanced
```

---

# Form Score System

Start

100

---

Minor Error

-2

---

Moderate Error

-5

---

Major Error

-10

---

Final Score

0 - 100

---

# Session Summary

Example

```json
{
  "exercise":"squat",
  "reps":20,
  "score":88,
  "topErrors":[
    "knees_inward",
    "shallow_depth"
  ]
}
```

---

# Future Accuracy Improvements

Phase 1

MediaPipe + Rules

---

Phase 2

Adaptive Rules

---

Phase 3

Dataset Collection

Store:

* Angles
* Errors
* Scores

Do not store raw video.

---

Phase 4

Coachak Form Model

Train custom model on collected exercise data.

---

# Long-Term Goal

Create the first Arabic exercise-form dataset and proprietary Coachak Form Analysis Engine capable of analyzing:

* Strength Training
* Home Workouts
* Cardio
* Rehabilitation Exercises

with professional trainer-level feedback.
