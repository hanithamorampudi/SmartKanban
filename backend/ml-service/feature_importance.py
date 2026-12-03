import os
import pickle

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
MODEL_FILE = os.path.join(BASE_DIR, "data", "delay_risk_model.pkl")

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

with open(MODEL_FILE, "rb") as file:
    model = pickle.load(file)

importances = model.feature_importances_

results = list(zip(FEATURE_NAMES, importances))
results.sort(key=lambda item: item[1], reverse=True)

print()
print("Random Forest Feature Importance")
print("=" * 50)

for feature, importance in results:
    print(f"{feature:25} {importance:.4f}")

print()
print("Top 5 Prediction Signals")
print("=" * 50)

for feature, importance in results[:5]:
    print(f"{feature:25} {importance * 100:.2f}%")
