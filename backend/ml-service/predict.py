import pickle
import sys

MODEL_FILE = "ml-service/data/delay_risk_model.pkl"

with open(MODEL_FILE, "rb") as file:
    model_package = pickle.load(file)

model = model_package["model"]
statuses = model_package["statuses"]


def predict_delay(task):
    features = [
        float(task.get("days_since_created", 0)),
        float(task.get("task_duration", 1)),
        float(task.get("days_to_due", 30)),
        float(task.get("workload", 1)),
        float(task.get("comments", 0)),
        float(task.get("checklist_items", 0)),
        float(task.get("incomplete_checklist", 0)),
        float(task.get("attachments", 0)),
        float(task.get("movement_count", 0)),
        float(task.get("description_present", 0)),
        float(task.get("member_count", 0))
    ]

    status = task.get("status", "BACKLOG")

    for current_status in statuses:
        features.append(1.0 if status == current_status else 0.0)

    probability = model.predict_proba([features])[0][1]
    risk_percentage = round(probability * 100, 2)

    if risk_percentage >= 70:
        risk_level = "HIGH"
    elif risk_percentage >= 40:
        risk_level = "MEDIUM"
    else:
        risk_level = "LOW"

    return {
        "delay_probability": risk_percentage,
        "risk_level": risk_level
    }


if __name__ == "__main__":
    sample_task = {
        "days_since_created": 12,
        "task_duration": 8,
        "days_to_due": 2,
        "workload": 7,
        "comments": 5,
        "checklist_items": 6,
        "incomplete_checklist": 4,
        "attachments": 2,
        "movement_count": 4,
        "description_present": 1,
        "member_count": 2,
        "status": "ACTIVE"
    }

    result = predict_delay(sample_task)

    print("Delay prediction:")
    print(result)
