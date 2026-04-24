# Quizzler 🧠

A polished quiz web app using the Open Trivia DB API, built with Flask + HTML/CSS/JS.

## Features
- Fetches 10 questions from the Open Trivia Database
- Category selector (all available categories from the API)
- Question type: Multiple Choice, True/False, or Both
- Difficulty: Easy, Medium, Hard
- Live score tracking with animated progress bar
- Per-question feedback — correct answer shown on wrong answers
- Results screen with animated score ring and full review of all questions

## Project Structure
```
quizzler/
├── app.py               # Flask backend
├── requirements.txt
├── templates/
│   └── index.html       # Main UI
└── static/
    ├── css/style.css
    └── js/quiz.js
```

## Setup & Run

```bash
# 1. Install dependencies
pip install -r requirements.txt

# 2. Run the Flask server
python app.py

# 3. Open in browser
http://localhost:5000
```

## API Used
- [Open Trivia Database](https://opentdb.com/) — free, no API key required
