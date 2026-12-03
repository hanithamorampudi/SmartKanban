import csv
import os
import random

random.seed(42)

BASE_DIR = os.path.dirname(os.path.abspath(__file__))

OUTPUT_FILE = os.path.join(
    BASE_DIR,
    "data",
    "task_history.csv"
)

ROWS = 1000

# All six workflow stages of the SmartKanban board
statuses = [
    "BACKLOG",
    "PLANNED",
    "ACTIVE",
    "REVIEW",
    "AT RISK",
    "COMPLETED"
]

tasks = []

for _ in range(ROWS):
    status = random.choice(statuses)

    days_since_created = random.randint(1, 60)
    task_duration = random.randint(1, 20)
    days_to_due = random.randint(-10, 30)

    workload = random.randint(1, 10)
    comments = random.randint(0, 15)
    checklist_items = random.randint(0, 8)
    incomplete_checklist = random.randint(0, checklist_items)
    attachments = random.randint(0, 5)
    movement_count = random.randint(0, 8)

    description_present = random.randint(0, 1)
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

    # Assumption for the synthetic data: tasks placed in the
    # AT RISK stage are somewhat more likely to be delayed.
    if status == "AT RISK":
        risk_score += 0.4

    probability = 1 / (1 + pow(2.71828, -risk_score + 2.5))
    delayed = 1 if random.random() < probability else 0

    tasks.append([
        days_since_created,
        task_duration,
        days_to_due,
        workload,
        comments,
        checklist_items,
        incomplete_checklist,
        attachments,
        movement_count,
        description_present,
        member_count,
        status,
        delayed
    ])

with open(OUTPUT_FILE, "w", newline="") as file:
    writer = csv.writer(file)

    writer.writerow([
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
        "status",
        "delayed"
    ])

    writer.writerows(tasks)
    