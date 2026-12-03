from flask import Flask, request, jsonify
import pickle
import os

app = Flask(__name__)

MODEL_FILE = os.path.join(
    os.path.dirname(__file__),
    "data",
    "delay_risk_model.pkl"
)

with open(MODEL_FILE, "rb") as file:
    model = pickle.load(file)

FEATURE_NAMES = [
    "days_since_created",
    "task_duration",
    "days_to_due",
    "workload",
    "comments",
    "checklist_items",
    "incomplete_checklist",
    "attachments",
    "movement_count",
    "description_present",
    "member_count",
    "status_BACKLOG",
    "status_PLANNED",
    "status_ACTIVE",
    "status_REVIEW",
    "status_AT_RISK",
    "status_COMPLETED"
]

MODEL_FEATURE_IMPORTANCE = [
    {
        "feature": feature,
        "importance": round(float(importance) * 100, 2)
    }
    for feature, importance in zip(
        FEATURE_NAMES,
        model.feature_importances_
    )
]

MODEL_FEATURE_IMPORTANCE.sort(
    key=lambda item: item["importance"],
    reverse=True
)


@app.route("/health", methods=["GET"])
def health():
    return jsonify({
        "status": "ok",
        "service": "delay-risk-ml"
    })


@app.route("/predict", methods=["POST"])
def predict():
    try:
        task = request.get_json()

        features = [
            task.get("days_since_created", 0),
            task.get("task_duration", 1),
            task.get("days_to_due", 30),
            task.get("workload", 1),
            task.get("comments", 0),
            task.get("checklist_items", 0),
            task.get("incomplete_checklist", 0),
            task.get("attachments", 0),
            task.get("movement_count", 0),
            task.get("description_present", 0),
            task.get("member_count", 0)
        ]

        status = task.get("status", "BACKLOG")

        status_values = [
            "BACKLOG",
            "PLANNED",
            "ACTIVE",
            "REVIEW",
            "AT RISK",
            "COMPLETED"
        ]

        for value in status_values:
            features.append(1 if status == value else 0)

        prediction = model.predict_proba([features])[0]

        delay_probability = round(
            float(prediction[1]) * 100,
            2
        )

        if delay_probability >= 70:
            risk_level = "HIGH"
        elif delay_probability >= 40:
            risk_level = "MEDIUM"
        else:
            risk_level = "LOW"

        return jsonify({
            "delay_probability": delay_probability,
            "risk_level": risk_level,
            "feature_importance": MODEL_FEATURE_IMPORTANCE
        })

    except Exception as err:
        return jsonify({
            "error": str(err)
        }), 500


if __name__ == "__main__":
    app.run(
        host="127.0.0.1",
        port=5000,
        debug=False
    )
