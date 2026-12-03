import random

random.seed(7)

STATUSES = ["BACKLOG", "PLANNED", "ACTIVE", "REVIEW", "COMPLETED"]
ROWS = 200000

correct = 0
delayed_total = 0

for _ in range(ROWS):
    status = random.choice(STATUSES)

    days_since_created = random.randint(1, 60)
    task_duration = random.randint(1, 20)
    days_to_due = random.randint(-10, 30)
    workload = random.randint(1, 10)
    comments = random.randint(0, 15)
    checklist_items = random.randint(0, 8)
    incomplete_checklist = random.randint(0, checklist_items)
    attachments = random.randint(0, 5)
    movement_count = random.randint(0, 8)
    random.randint(0, 1)  # description_present (not used in formula)
    member_count = random.randint(0, 4)

    risk_score = (
        days_since_created * 0.03
        + task_duration * 0.08
        + max(0, -days_to_due) * 0.18
        + workload * 0.07
        + comments * 0.02
        + incomplete_checklist * 0.08
        + attachments * 0.01
        + movement_count * 0.06
        + member_count * 0.02
    )

    if status == "COMPLETED":
        risk_score -= 0.8

    if status == "REVIEW":
        risk_score += 0.2

    probability = 1 / (1 + pow(2.71828, -risk_score + 2.5))
    delayed = 1 if random.random() < probability else 0

    best_guess = 1 if probability >= 0.5 else 0

    if best_guess == delayed:
        correct += 1

    delayed_total += delayed

print("Rows simulated:", ROWS)
print("Delayed share:", round(delayed_total / ROWS * 100, 1), "%")
print()
print("Best possible accuracy (perfect model that knows the formula):",
      round(correct / ROWS * 100, 1), "%")
print()
print("Your models on the 1000-row test: Random Forest 66.5%, "
      "Logistic Regression 68.5%")