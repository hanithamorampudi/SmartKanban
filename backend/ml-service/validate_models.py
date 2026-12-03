import csv
import os

import numpy as np
from sklearn.ensemble import RandomForestClassifier
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import (
    accuracy_score,
    confusion_matrix,
    f1_score,
    matthews_corrcoef,
    precision_score,
    recall_score,
    roc_auc_score
)
from sklearn.model_selection import (
    StratifiedKFold,
    cross_validate,
    train_test_split
)
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
from sklearn.tree import DecisionTreeClassifier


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


def to_number(value, default=0):
    try:
        return float(value)
    except (ValueError, TypeError):
        return default


# ---------- Load data (same 17 features as train_model.py) ----------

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

print("Rows loaded:", len(X))
print("Features per row:", X.shape[1])


# ---------- Class balance ----------

delayed_count = int(y.sum())
on_time_count = int(len(y) - delayed_count)
majority_share = max(delayed_count, on_time_count) / len(y)

print()
print("CLASS BALANCE")
print("  Delayed (1):", delayed_count,
      "(" + str(round(delayed_count / len(y) * 100, 1)) + "%)")
print("  On time (0):", on_time_count,
      "(" + str(round(on_time_count / len(y) * 100, 1)) + "%)")
print("  Majority-class baseline accuracy:",
      str(round(majority_share * 100, 1)) + "%")


# ---------- Same split as train_model.py ----------

X_train, X_test, y_train, y_test = train_test_split(
    X,
    y,
    test_size=0.2,
    random_state=42,
    stratify=y
)


# ---------- Models to compare ----------

models = {
    "Logistic Regression": make_pipeline(
        StandardScaler(),
        LogisticRegression(max_iter=1000, random_state=42)
    ),
    "Decision Tree": DecisionTreeClassifier(
        max_depth=5,
        random_state=42
    ),
    "Random Forest": RandomForestClassifier(
        n_estimators=200,
        max_depth=10,
        random_state=42
    )
}


# ---------- Test-set results ----------

print()
print("TEST SET RESULTS (20% held-out data)")
print("-" * 86)
print(
    "{:<22}{:>9}{:>11}{:>9}{:>8}{:>10}{:>8}".format(
        "Model", "Accuracy", "Precision", "Recall",
        "F1", "ROC-AUC", "MCC"
    )
)
print("-" * 86)

matrices = {}

for name, model in models.items():
    model.fit(X_train, y_train)

    predicted = model.predict(X_test)
    probability = model.predict_proba(X_test)[:, 1]

    matrices[name] = confusion_matrix(y_test, predicted)

    print(
        "{:<22}{:>9.3f}{:>11.3f}{:>9.3f}{:>8.3f}{:>10.3f}{:>8.3f}".format(
            name,
            accuracy_score(y_test, predicted),
            precision_score(y_test, predicted),
            recall_score(y_test, predicted),
            f1_score(y_test, predicted),
            roc_auc_score(y_test, probability),
            matthews_corrcoef(y_test, predicted)
        )
    )

print("-" * 86)


# ---------- Confusion matrices ----------

print()
print("CONFUSION MATRICES (rows = actual, columns = predicted)")

for name, matrix in matrices.items():
    print()
    print(name)
    print("                 pred on time   pred delayed")
    print("  actual on time   {:>8}       {:>8}".format(
        matrix[0][0], matrix[0][1]))
    print("  actual delayed   {:>8}       {:>8}".format(
        matrix[1][0], matrix[1][1]))


# ---------- 5-fold cross-validation ----------

print()
print("5-FOLD CROSS-VALIDATION (mean +/- spread over all 1000 rows)")
print("-" * 70)
print(
    "{:<22}{:>16}{:>16}{:>14}".format(
        "Model", "Accuracy", "F1", "ROC-AUC"
    )
)
print("-" * 70)

cv = StratifiedKFold(n_splits=5, shuffle=True, random_state=42)

for name, model in models.items():
    scores = cross_validate(
        model,
        X,
        y,
        cv=cv,
        scoring=["accuracy", "f1", "roc_auc"]
    )

    print(
        "{:<22}{:>9.3f}+/-{:.3f}{:>9.3f}+/-{:.3f}{:>8.3f}+/-{:.3f}".format(
            name,
            scores["test_accuracy"].mean(),
            scores["test_accuracy"].std(),
            scores["test_f1"].mean(),
            scores["test_f1"].std(),
            scores["test_roc_auc"].mean(),
            scores["test_roc_auc"].std()
        )
    )

print("-" * 70)
print()
print("Done. No model files were changed.")