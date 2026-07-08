# API_SPEC.md

# Base URL

```text
/api/v1
```

---

# Authentication

## Register

POST

```text
/auth/register
```

Request

```json
{
  "email":"user@gmail.com",
  "password":"12345678",
  "fullName":"Ahmed"
}
```

Response

```json
{
  "success":true,
  "userId":"uuid"
}
```

---

## Login

POST

```text
/auth/login
```

---

## Refresh Token

POST

```text
/auth/refresh
```

---

## Logout

POST

```text
/auth/logout
```

---

# User

## Get Profile

GET

```text
/users/me
```

---

## Update Profile

PUT

```text
/users/me
```

Request

```json
{
  "heightCm":180,
  "weightKg":85,
  "goal":"muscle_gain",
  "activityLevel":"moderate"
}
```

---

# Workouts

## Create Workout

POST

```text
/workouts
```

Request

```json
{
  "workoutName":"Push Day"
}
```

---

## Get Workouts

GET

```text
/workouts
```

---

## Get Workout By Id

GET

```text
/workouts/:id
```

---

## Add Set

POST

```text
/workouts/:id/sets
```

Request

```json
{
  "exerciseId":"uuid",
  "reps":10,
  "weight":50
}
```

---

# Exercise Library

## Get Exercises

GET

```text
/exercises
```

Filters:

```text
category
muscleGroup
difficulty
```

---

## Get Exercise

GET

```text
/exercises/:id
```

---

# Form Analysis

## Start Session

POST

```text
/form-analysis/session
```

Request

```json
{
  "exercise":"squat"
}
```

Response

```json
{
  "sessionId":"uuid"
}
```

---

## Save Session

POST

```text
/form-analysis/session/:id
```

Request

```json
{
  "score":88,
  "reps":20,
  "errors":[
    "knees_inward",
    "back_rounding"
  ]
}
```

---

## Get Session History

GET

```text
/form-analysis/history
```

---

# Nutrition

## Search Food

GET

```text
/nutrition/search
```

Query

```text
?q=banana
```

---

## Add Meal

POST

```text
/nutrition/log
```

Request

```json
{
  "foodName":"Banana",
  "calories":120,
  "protein":1,
  "carbs":30,
  "fat":0
}
```

---

## Get Daily Summary

GET

```text
/nutrition/summary
```

---

# AI Coach

## Chat

POST

```text
/ai/chat
```

Request

```json
{
  "message":"How can I gain muscle?"
}
```

Response

```json
{
  "response":"Increase protein intake..."
}
```

---

## Daily Plan

GET

```text
/ai/daily-plan
```

Response

```json
{
  "steps":8000,
  "protein":150,
  "sleep":"11 PM"
}
```

---

# Recovery

## Get Recovery Score

GET

```text
/recovery
```

Response

```json
{
  "score":82,
  "recommendation":"Light Workout"
}
```

---

# Analytics

## Dashboard

GET

```text
/analytics/dashboard
```

Response

```json
{
  "workoutsThisWeek":4,
  "weightTrend":"down",
  "consistency":85
}
```

---

# Admin

## Users

GET

```text
/admin/users
```

---

## Exercises

POST

```text
/admin/exercises
```

---

## Analytics

GET

```text
/admin/analytics
```

---

# Future APIs

/challenges

/badges

/community

/trainers

/wearables

/subscriptions

/payments

/courses

/articles
