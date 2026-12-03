import csv
import os

import numpy as np
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import (
    accuracy_score,
    confusion_matrix,
    f1_score,
    precision_score,
    recall_score
)
from sklearn.model_selection import train_test_split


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


# ---------- Load the task-history data (same 17 features as training) ----------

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

# Same split as train_model.py, so every result uses the same 200 test tasks
X_train, X_test, y_train, y_test = train_test_split(
    X,
    y,
    test_size=0.2,
    random_state=42,
    stratify=y
)

total_tasks = len(y_test)
total_delayed = int(y_test.sum())


def report(title, rule, predicted):
    tn, fp, fn, tp = confusion_matrix(y_test, predicted).ravel()
    flagged = int(tp + fp)

    print()
    print("=" * 66)
    print(title)
    print("=" * 66)
    print("Rule:", rule)
    print()
    print("Tasks in the test set               :", total_tasks)
    print("Tasks that were really delayed      :", total_delayed)
    print("Tasks flagged as delayed            :", flagged)
    print("Flagged tasks that were really late :", int(tp))
    print("Delayed tasks found                 :", int(tp), "of", total_delayed)
    print("Delayed tasks missed                :", int(fn))
    print()
    print("Accuracy  :", round(accuracy_score(y_test, predicted) * 100, 1), "%")
    print("Precision :", round(precision_score(y_test, predicted, zero_division=0), 3))
    print("Recall    :", round(recall_score(y_test, predicted, zero_division=0), 3))
    print("F1-score  :", round(f1_score(y_test, predicted, zero_division=0), 3))

    return {
        "accuracy": accuracy_score(y_test, predicted),
        "recall": recall_score(y_test, predicted, zero_division=0),
        "found": int(tp),
        "missed": int(fn)
    }


# ---------- 1. Existing system: overdue flag ----------

existing_predicted = (X_test[:, DAYS_TO_DUE_INDEX] < 0).astype(int)

existing = report(
    "EXISTING SYSTEM (typical Kanban tool)",
    "a task is flagged only when its due date has already passed",
    existing_predicted
)


# ---------- 2. Proposed system: SmartKanban Random Forest ----------

model = RandomForestClassifier(
    n_estimators=200,
    max_depth=10,
    random_state=42
)

model.fit(X_train, y_train)

proposed = report(
    "PROPOSED SYSTEM (SmartKanban Random Forest)",
    "a task is flagged when the predicted delay probability is 50% or more",
    model.predict(X_test)
)


# ---------- Side-by-side summary ----------

print()
print("=" * 66)
print("SUMMARY ON THE SAME TEST SET")
print("=" * 66)
print("{:<34}{:>14}{:>14}".format("", "Existing", "Proposed"))
print("{:<34}{:>13.1f}%{:>13.1f}%".format(
    "Accuracy",
    existing["accuracy"] * 100,
    proposed["accuracy"] * 100
))
print("{:<34}{:>13.1f}%{:>13.1f}%".format(
    "Recall (delayed tasks found)",
    existing["recall"] * 100,
    proposed["recall"] * 100
))
print("{:<34}{:>14}{:>14}".format(
    "Delayed tasks found",
    str(existing["found"]) + " of " + str(total_delayed),
    str(proposed["found"]) + " of " + str(total_delayed)
))
print("{:<34}{:>14}{:>14}".format(
    "Delayed tasks missed",
    existing["missed"],
    proposed["missed"]
))
print()
print("Data is synthetic, so these are baseline results and not real-world accuracy.")
