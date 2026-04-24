from flask import Flask, jsonify, request, render_template
import requests
import html
import random  

app = Flask(__name__)

TRIVIA_API = "https://opentdb.com/api.php"
CATEGORY_API = "https://opentdb.com/api_category.php"

@app.route("/")
def index():
    return render_template("index.html")

@app.route("/api/categories")
def get_categories():
    try:
        response = requests.get(CATEGORY_API, timeout=10)
        response.raise_for_status()
        data = response.json()
        return jsonify(data.get("trivia_categories", []))
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@app.route("/api/questions")
def get_questions():
    category = request.args.get("category", "")
    q_type = request.args.get("type", "")  
    difficulty = request.args.get("difficulty", "medium")

    params = {
        "amount": 10,
        "difficulty": difficulty,
    }

    
    if q_type:
        params["type"] = q_type

    if category:
        params["category"] = category

    try:
        response = requests.get(TRIVIA_API, params=params, timeout=10)
        response.raise_for_status()
        data = response.json()

        if data.get("response_code") != 0:
            return jsonify({"error": "Could not fetch questions. Try different settings."}), 400

        questions = []
        for q in data.get("results", []):
            question = {
                "question": html.unescape(q["question"]),
                "correct_answer": html.unescape(q["correct_answer"]),
                "incorrect_answers": [html.unescape(a) for a in q["incorrect_answers"]],
                "category": html.unescape(q["category"]),
                "difficulty": q["difficulty"],
                "type": q["type"],
            }

           
            if q["type"] == "multiple":
                options = question["incorrect_answers"] + [question["correct_answer"]]
                random.shuffle(options)
                question["options"] = options
            else:
                question["options"] = ["True", "False"]

            questions.append(question)

        return jsonify(questions)

    except Exception as e:
        return jsonify({"error": str(e)}), 500


if __name__ == "__main__":
    app.run(debug=True)  
    