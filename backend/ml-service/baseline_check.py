import csv
import os

import numpy as np
from sklearn.ensemble import RandomForestClassifier
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import accuracy_score, f1_score, precision_score, recall_score
from sklearn.model_selection import train_test_split
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler


BASE_DIR = os.path.dirname(os.path.abspath(__file__))

DATA_FILE = os.path.join(
    BASE_DIR,
    "data",
    "task_history.csv"
)

STATUS_VALUES = [
    "BACKLOG",
    "PLANNED",
    "ACTIVE",
    "REVIEW",
    "AT RISK",
    "COMPLETED"
]

DAYS_TO_DUE_INDEX = 2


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

        for status_value in STATUS_VALUES:
            features.append(1 if status == status_value else 0)

        X.append(features)
        y.append(int(to_number(row.get("delayed"), 0)))

X = np.array(X)
y = np.array(y)

X_train, X_test, y_train, y_test = train_test_split(
    X,
    y,
    test_size=0.2,
    random_state=42,
    stratify=y
)


def report(name, predicted):
    print(
        "{:<44}{:>9.3f}{:>11.3f}{:>9.3f}{:>8.3f}".format(
            name,
            accuracy_score(y_test, predicted),
            precision_score(y_test, predicted, zero_division=0),
            recall_score(y_test, predicted, zero_division=0),
            f1_score(y_test, predicted, zero_division=0)
        )
    )


print("SAME TEST SET (200 tasks) FOR EVERY ROW")
print("-" * 81)
print(
    "{:<44}{:>9}{:>11}{:>9}{:>8}".format(
        "Approach", "Accuracy", "Precision", "Recall", "F1"
    )
)
print("-" * 81)

# Existing approach 1: always guess "delayed"
always_delayed = np.ones(len(y_test), dtype=int)
report("Existing 1: always guess delayed", always_delayed)

# Existing approach 2: overdue-only flag (what a normal board shows)
overdue_rule = (X_test[:, DAYS_TO_DUE_INDEX] < 0).astype(int)
report("Existing 2: overdue flag (days_to_due < 0)", overdue_rule)

# Existing approach 3: overdue or due within 3 days
soon_rule = (X_test[:, DAYS_TO_DUE_INDEX] <= 3).astype(int)
report("Existing 3: overdue or due in 3 days", soon_rule)

print("-" * 81)

# Proposed: machine learning models
random_forest = RandomForestClassifier(
    n_estimators=200,
    max_depth=10,
    random_state=42
)
random_forest.fit(X_train, y_train)
report("Proposed: SmartKanban Random Forest", random_forest.predict(X_test))

logistic = make_pipeline(
    StandardScaler(),
    LogisticRegression(max_iter=1000, random_state=42)
)
logistic.fit(X_train, y_train)
report("Proposed (alt): Logistic Regression", logistic.predict(X_test))

print("-" * 81)
print()
print("Done. No model files were changed.")