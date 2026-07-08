# DATABASE_SCHEMA.md

# Core Tables

---

## users

```sql
CREATE TABLE users (
 id UUID PRIMARY KEY,
 email TEXT UNIQUE,
 full_name TEXT,
 age INT,
 gender TEXT,
 height_cm INT,
 weight_kg DECIMAL,
 goal TEXT,
 activity_level TEXT,
 created_at TIMESTAMP
);
```

---

## workouts

```sql
CREATE TABLE workouts (
 id UUID PRIMARY KEY,
 user_id UUID REFERENCES users(id),
 workout_name TEXT,
 duration_minutes INT,
 calories_burned INT,
 created_at TIMESTAMP
);
```

---

## exercises

```sql
CREATE TABLE exercises (
 id UUID PRIMARY KEY,
 name TEXT,
 category TEXT,
 muscle_group TEXT,
 difficulty TEXT,
 instructions TEXT
);
```

---

## workout_sets

```sql
CREATE TABLE workout_sets (
 id UUID PRIMARY KEY,
 workout_id UUID REFERENCES workouts(id),
 exercise_id UUID REFERENCES exercises(id),
 reps INT,
 weight DECIMAL,
 set_order INT
);
```

---

## form_analysis_sessions

```sql
CREATE TABLE form_analysis_sessions (
 id UUID PRIMARY KEY,
 user_id UUID REFERENCES users(id),
 exercise_type TEXT,
 score DECIMAL,
 rep_count INT,
 created_at TIMESTAMP
);
```

---

## form_analysis_errors

```sql
CREATE TABLE form_analysis_errors (
 id UUID PRIMARY KEY,
 session_id UUID REFERENCES form_analysis_sessions(id),
 error_code TEXT,
 severity TEXT,
 detected_at TIMESTAMP
);
```

---

## nutrition_logs

```sql
CREATE TABLE nutrition_logs (
 id UUID PRIMARY KEY,
 user_id UUID REFERENCES users(id),
 food_name TEXT,
 calories DECIMAL,
 protein DECIMAL,
 carbs DECIMAL,
 fat DECIMAL,
 meal_type TEXT,
 created_at TIMESTAMP
);
```

---

## habits

```sql
CREATE TABLE habits (
 id UUID PRIMARY KEY,
 user_id UUID REFERENCES users(id),
 habit_type TEXT,
 target_value INT,
 current_value INT,
 date DATE
);
```

---

## recovery_scores

```sql
CREATE TABLE recovery_scores (
 id UUID PRIMARY KEY,
 user_id UUID REFERENCES users(id),
 score DECIMAL,
 reason JSONB,
 created_at TIMESTAMP
);
```

---

## ai_conversations

```sql
CREATE TABLE ai_conversations (
 id UUID PRIMARY KEY,
 user_id UUID REFERENCES users(id),
 role TEXT,
 message TEXT,
 created_at TIMESTAMP
);
```

---

## ai_memory

```sql
CREATE TABLE ai_memory (
 id UUID PRIMARY KEY,
 user_id UUID REFERENCES users(id),
 summary TEXT,
 embedding VECTOR(768),
 created_at TIMESTAMP
);
```

---

# Indexes

```sql
CREATE INDEX idx_workouts_user
ON workouts(user_id);

CREATE INDEX idx_nutrition_user
ON nutrition_logs(user_id);

CREATE INDEX idx_memory_user
ON ai_memory(user_id);

CREATE INDEX idx_recovery_user
ON recovery_scores(user_id);
```

---

# Future Tables

## challenges

## challenge_participants

## badges

## trainer_accounts

## gym_accounts

## subscriptions

## payments

## wearable_integrations

## exercise_videos

## exercise_categories

## recipes

## courses

## articles

These tables belong to Phase 2+.
