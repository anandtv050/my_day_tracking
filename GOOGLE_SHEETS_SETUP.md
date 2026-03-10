# Google Sheets Setup (No Console Needed!)

## Step 1: Open Your Spreadsheet
Go to: https://docs.google.com/spreadsheets/d/1K-mc8SJZ5BRgsSGmfKvIBL5N0GW4nhs5UiGPBELzcCA/edit

## Step 2: Create Sheet Tabs
Make sure you have these 5 tabs (sheets) at the bottom:
- Workouts
- Nutrition
- Progress
- Goals
- Plans

Add these headers in Row 1 of each sheet:

**Workouts:** Date | Exercise | Sets | Reps | Weight | Duration | Notes
**Nutrition:** Date | MealType | Food | Calories | Protein | Carbs | Fats
**Progress:** Date | ImageURL | Weight | Measurements | Notes
**Goals:** GoalType | Target | Deadline | Progress | Status
**Plans:** Month | Week | Day | WorkoutSplit | Exercises

## Step 3: Add Apps Script
1. Click **Extensions → Apps Script**
2. Delete any existing code
3. Paste the script from below
4. Click **Deploy → New deployment**
5. Type: **Web app**
6. Execute as: **Me**
7. Who has access: **Anyone**
8. Click **Deploy**
9. Copy the URL
10. Paste it in your `.env.local` as NEXT_PUBLIC_APPS_SCRIPT_URL

## Apps Script Code:
See the file: apps-script-code.js (copy this into Google Apps Script editor)
