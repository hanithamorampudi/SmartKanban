import csv
import os
import pickle

from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import accuracy_score, classification_report
from sklearn.model_selection import train_test_split


BASE_DIR = os.path.dirname(os.path.abspath(__file__))

DATA_FILE = os.path.join(
    BASE_DIR,
    "data",
    "task_history.csv"
)

MODEL_FILE = os.path.join(
    BASE_DIR,
    "data",
    "delay_risk_model.pkl"
)


STATUS_VALUES = [
    "BACKLOG",
    "PLANNED",
    "ACTIVE",
    "REVIEW",
    "AT RISK",
    "COMPLETED"
]


def to_number(value, default=0):
    try:
        return float(value)
    except (ValueError, TypeError):
        return default


X = []
y = []


with open(DATA_FILE, "r", newline="") as file:
    reader = csv.DictReader(file)

    for row in reader:

        status = row.get("status", "BACKLOG").strip().upper()

        features = [
            to_number(row.get("days_since_created")),
            to_number(row.get("task_duration"), 1),
            to_number(row.get("days_to_due"), 30),
            to_number(row.get("workload"), 1),
            to_number(row.get("comments")),
            to_number(row.get("checklist_items")),
            to_number(row.get("incomplete_checklist")),
            to_number(row.get("attachments")),
            to_number(row.get("movement_count")),
            to_number(row.get("description_present")),
            to_number(row.get("member_count"))
        ]

        # One-hot encode task status
        for status_value in STATUS_VALUES:
            features.append(
                1 if status == status_value else 0
            )

        X.append(features)

        y.append(
            int(
                to_number(
                    row.get("delayed"),
                    0
                )
            )
        )


print("Loaded rows:", len(X))

if len(X) < 10:
    raise ValueError(
        "Not enough training data in task_history.csv"
    )


X_train, X_test, y_train, y_test = train_test_split(
    X,
    y,
    test_size=0.2,
    random_state=42,
    stratify=y
)


model = RandomForestClassifier(
    n_estimators=200,
    random_state=42,
    max_depth=10
)


model.fit(X_train, y_train)


predictions = model.predict(X_test)

accuracy = accuracy_score(
    y_test,
    predictions
)


print()
print(
    "Model trained successfully."
)

print(
    "Accuracy:",
    round(accuracy * 100, 2),
    "%"
)

print()

print(
    classification_report(
        y_test,
        predictions
    )
)


with open(
    MODEL_FILE,
    "wb"
) as file:

    pickle.dump(
        model,
        file
    )


print()
print("Model saved successfully:")
print(MODEL_FILE)
