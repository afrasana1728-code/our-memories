from flask import Flask, render_template, request, jsonify

app = Flask(__name__)

MEMORIES = [
    {
        "img": "memory1.jpeg",
        "title": "First Meeting",
        "caption": "The day everything started and my heart knew you were special."
    },
    {
        "img": "memory2.jpeg",
        "title": "Special Moment",
        "caption": "Unforgettable laughs, quiet talks, and moments I replay in my mind."
    },
    {
        "img": "memory3.jpeg",
        "title": "Favorite Frame",
        "caption": "A frame that always brings a soft smile to my face."
    }
]

REASONS = [
    "The quiet comfort and peace I feel whenever I am with you.",
    "The way you listen patiently and understand what I do not say out loud.",
    "Your honesty, integrity, and the genuine heart behind your actions.",
    "How you stand beside me through difficult days without making me feel alone.",
    "The respect and care you show toward the people and things that matter to me.",
    "The way you encourage my growth and believe in my potential.",
    "Your emotional maturity and ability to bring calm during stressful moments.",
    "The little sacrifices and thoughtful efforts you make every day.",
    "How safe and valued I feel just being my true self around you.",
    "The future I can picture with you because of who you are at heart."
]

QUIZ_QUESTIONS = [
    {
        "q": "Have you ever felt lonely while being with me?",
        "options": [
            "Never, you always make me feel close",
            "Rarely, only when we are apart",
            "Sometimes, when we are both busy",
            "Never—your presence itself is comfort"
        ],
        "answer": 0,
        "reply": "Even when we are miles apart or busy, you are never truly alone in my heart."
    },
    {
        "q": "Do you feel I truly understand you, or is there still more for me to understand?",
        "options": [
            "You understand me deeply, and growing together is part of it",
            "You get most of me, with a few quiet layers left to discover",
            "I feel seen by you, and there is always more to learn",
            "More than anyone else—and we keep learning every day"
        ],
        "answer": 0,
        "reply": "Understanding you is a lifelong journey I gladly take every single day."
    },
    {
        "q": "Are you getting enough love and care from me?",
        "options": [
            "More than enough—it feels warm and real",
            "Yes, especially in the quiet little ways",
            "Yes, and I love how genuine it feels",
            "Every bit of it means the world to me"
        ],
        "answer": 0,
        "reply": "You deserve all the love and care in the world—I will never hold back."
    },
    {
        "q": "Are you truly happy with me, or do you feel you are missing something?",
        "options": [
            "Truly happy—I don't feel anything missing",
            "Happy at heart, though sometimes I just wish we had more time",
            "Genuinely happy with what we share",
            "Peaceful and happy being with you"
        ],
        "answer": 0,
        "reply": "Your genuine happiness is what I care about most—always."
    },
    {
        "q": "How much do you love me?",
        "options": [
            "More than words can ever hold",
            "Beyond every measure and every day",
            "Deeply, quietly, and endlessly",
            "All of this—today and always"
        ],
        "answer": 0,
        "reply": "No number or scale could ever measure how much you mean to me."
    }
]


@app.route("/")
def index():
    return render_template("index.html", step=1)


@app.route("/question")
def question():
    return render_template("question.html", step=2)


@app.route("/memories")
def memories():
    return render_template("memories.html", step=3, memories=MEMORIES)


@app.route("/reasons")
def reasons():
    return render_template("reasons.html", step=4, reasons=REASONS)


@app.route("/letter")
def letter():
    return render_template("letter.html", step=5)


@app.route("/quiz")
def quiz():
    return render_template("quiz.html", step=6, questions=QUIZ_QUESTIONS)


@app.route("/api/quiz-submit", methods=["POST"])
def quiz_submit():
    data = request.get_json() or {}
    answers = data.get("answers", [])
    answered_count = sum(1 for ans in answers if ans is not None)
    feedback = [{"correct": True, "reply": item["reply"]} for item in QUIZ_QUESTIONS]

    return jsonify({
        "answered": answered_count,
        "total": len(QUIZ_QUESTIONS),
        "feedback": feedback
    })


@app.route("/surprise")
def surprise():
    return render_template("surprise.html", step=7)


@app.route("/forever")
def forever():
    return render_template("forever.html", step=8)


if __name__ == "__main__":
    app.run(debug=True)