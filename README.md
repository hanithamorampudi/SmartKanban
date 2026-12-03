# SmartKanban
### Intelligent Task Management and Risk Analytics

SmartKanban is a machine-learning-powered task management system that combines Kanban-based project tracking with predictive delay-risk analytics.

It helps teams organize tasks, monitor project progress, understand workload distribution, and identify tasks that may be at risk of delay.

## Overview

Traditional task management systems mainly focus on organizing and tracking tasks. SmartKanban extends this approach by integrating machine learning to estimate the likelihood of task delays.

The system provides:
- Kanban-based task and project management.
- Task assignment and workload tracking.
- Checklist, comments, attachments and due-date management.
- Machine learning-based task delay-risk prediction.
- Risk classification into Low, Medium and High.
- Project-level risk analytics and dashboard insights.

## Key Features

### 1. Intelligent Task Management
- Create and manage projects and tasks.
- Organize tasks through workflow stages.
- Assign tasks to team members.
- Manage due dates, descriptions and checklists.
- Track task activity and progress.

### 2. Machine Learning-Based Risk Prediction
- Predicts the likelihood of task delays.
- Uses task-related features such as task duration, due dates, workload, comments and checklist information.
- Uses a Random Forest classification model.
- Displays risk probability and risk category.

### 3. Risk Analytics Dashboard
- Displays project-level task statistics.
- Shows task delay-risk probability.
- Identifies higher-risk tasks.
- Provides workload and project-progress insights.

## Risk Classification

SmartKanban categorizes predicted delay probabilities into three levels:

| Risk Level | Probability |
|---|---:|
| Low | Below 40% |
| Medium | 40% to below 70% |
| High | 70% and above |

These categories provide an early risk indication to help project teams review tasks that may need attention.

## Machine Learning Approach

**Algorithm:** Random Forest Classifier

**Current model configuration:**
- Number of estimators: 200
- Maximum depth: 10
- Random state: 42

**Feature engineering includes:**
- Days since task creation
- Task duration
- Days remaining until due date
- Workload estimation
- Comments and checklist information
- Incomplete checklist items
- Attachments
- Task movement history
- Description availability
- Number of assigned members
- Task status

**Dataset:** The current prototype uses a seeded, synthetic historical task dataset (`task_history.csv`) for model development and testing. Further validation using real-world task histories is part of the planned improvement work.

## Technology Stack

| Component | Technologies |
|---|---|
| Frontend | React.js, JavaScript, HTML, SCSS |
| Backend | Node.js, Express.js |
| Machine Learning API | Python, Flask |
| ML Libraries | Scikit-learn, NumPy |
| Database | MongoDB Atlas |
| Communication | REST APIs |

## System Architecture

```text
             USER
               |
               v
       REACT FRONTEND
          Port 3000
               |
               v
      NODE.JS / EXPRESS
          Port 3030
               |
          +----+----+
          |         |
          v         v
     MONGODB     FLASK ML API
      ATLAS       Port 5000
                     |
                     v
              RANDOM FOREST
                  MODEL
                     |
                     v
              RISK PREDICTION
                     |
                     v
              ANALYTICS DASHBOARD
```

## Project Structure

```text
SmartKanban/
|
|-- backend/
|   |-- api/
|   |-- config/
|   |-- middlewares/
|   |-- ml-service/
|   |   |-- data/
|   |   |-- ml_api.py
|   |   |-- train_model.py
|   |   |-- predict.py
|   |   |-- generate_dataset.py
|   |   |-- validate_models.py
|   |   |-- feature_importance.py
|   |-- services/
|   |-- server.js
|   |-- package.json
|   |-- .env.example
|
|-- frontend/
|   |-- public/
|   |-- src/
|   |-- package.json
|
|-- .gitignore
|-- README.md
|-- start-smartkanban.bat
```

## Installation and Setup

### Prerequisites

- Node.js 14.x
- npm 6.x
- Python 3.7
- MongoDB Atlas account
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/hanithamorampudi/SmartKanban.git
cd SmartKanban
```

### 2. Configure Environment Variables

Create a `.env` file inside the `backend` directory using `.env.example` as a reference.

Configure the following variables:

```env
MONGODB_KEY_CONNECT=your_mongodb_connection_string
SESSION_SECRET=your_session_secret
```

Never commit your actual `.env` file or expose credentials publicly.

### 3. Install Backend Dependencies

```bash
cd backend
npm install
```

### 4. Install Frontend Dependencies

Open another terminal:

```bash
cd frontend
npm install
```

### 5. Start the Machine Learning Service

Open another terminal:

```bash
cd backend/ml-service
py -3.7 ml_api.py
```

The Flask API runs on:

`http://127.0.0.1:5000`

### 6. Start the Backend

```bash
cd backend
npm start
```

The backend runs on port `3030`.

### 7. Start the Frontend

```bash
cd frontend
npm start
```

Open the application at:

`http://localhost:3000`

Alternatively, on Windows, use the provided `start-smartkanban.bat` launcher to start the services.

## Model Evaluation

The current Random Forest model has achieved approximately 67% accuracy in the existing evaluation experiments.

Model evaluation and improvement are ongoing. Accuracy alone is not sufficient to assess delay prediction, so additional evaluation includes:

- Precision
- Recall
- F1-score
- ROC-AUC
- Matthews Correlation Coefficient (MCC)

Future work includes comparing multiple classification algorithms and validating performance on more representative real-world task data.

## Future Enhancements

- Compare Logistic Regression, Decision Tree, Random Forest, XGBoost and LightGBM.
- Improve historical task and movement data collection.
- Enhance feature engineering and model validation.
- Add explainability for individual task-risk predictions.
- Improve workload and project-risk analytics.
- Develop more advanced reporting and visualization.
- Deploy the application for online access.

## Project Information

**Project Title:** SmartKanban: Intelligent Task Management and Risk Analytics

**Domain:** Data Science, Machine Learning and Web Development

**Department:** Computer Science and Engineering (Data Science)

**Institution:** MRCE

**Academic Year:** 2026–2027

## Contributors

- Morampudi Hanitha
- Pandiri Kiranmai
- Parvathi Abhinash
- Masam Manikanta

**Project Guide:** Mr. V. Ramesh, Assistant Professor, CSE (Data Science)

---

*SmartKanban aims to make project management more intelligent by combining task organization with machine learning-based delay-risk analytics.*
