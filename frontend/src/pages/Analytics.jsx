import React, { useEffect, useState } from "react";
import "./analytics.scss";
import { boardService } from "../services/board.service";

export const Analytics = () => {
    const [board, setBoard] = useState(null);
    const [loading, setLoading] = useState(true);
    const [prediction, setPrediction] = useState(null);

    useEffect(() => {
        loadBoard();
    }, []);

    async function loadBoard() {
        try {
            const boardId = window.location.pathname.split("/")[2];

            const boardData = await boardService.getById(boardId);
            setBoard(boardData);

            const predictionData =
                await boardService.getPrediction(boardId);

            setPrediction(predictionData);
        } catch (err) {
            console.error("Failed to load analytics board", err);
        } finally {
            setLoading(false);
        }
    }

    if (loading) {
        return (
            <div className="smartkanban-analytics">
                <div className="analytics-loading">
                    Loading project analytics...
                </div>
            </div>
        );
    }

    if (!board) {
        return (
            <div className="smartkanban-analytics">
                <div className="analytics-loading">
                    Unable to load project data.
                </div>
            </div>
        );
    }

    const allCards = board.lists
        ? board.lists.flatMap(list => list.cards || [])
        : [];

    const activeCards = allCards.filter(
        card => !card.isArchived
    );

    const totalTasks = activeCards.length;

    const completedTasks = activeCards.filter(
        card => card.isDone
    ).length;

    const pendingTasks = totalTasks - completedTasks;

    const progress =
        totalTasks > 0
            ? Math.round(
                (completedTasks / totalTasks) * 100
            )
            : 0;

    const now = Date.now();

    const overdueTasks = activeCards.filter(card => {
        if (!card.dueDate || card.isDone) return false;

        return (
            new Date(card.dueDate).getTime() < now
        );
    }).length;

    const workloadMap = {};

    activeCards.forEach(card => {
        if (!Array.isArray(card.members)) return;

        card.members.forEach(member => {
            const memberId = member._id;

            if (!workloadMap[memberId]) {
                workloadMap[memberId] = {
                    id: memberId,
                    name:
                        member.fullname ||
                        member.name ||
                        "Unknown member",
                    tasks: 0
                };
            }

            workloadMap[memberId].tasks += 1;
        });
    });

    const workload = Object.values(workloadMap)
        .sort((a, b) => b.tasks - a.tasks);

    const unassignedTasks = activeCards.filter(
        card =>
            !Array.isArray(card.members) ||
            card.members.length === 0
    ).length;

    const maxWorkload = Math.max(
        1,
        unassignedTasks,
        ...workload.map(member => member.tasks)
    );

    const hasPrediction =
        prediction && prediction.projectRisk !== undefined;

    const projectRisk = hasPrediction
        ? prediction.projectRisk
        : null;

    const projectRiskLevel = hasPrediction
        ? prediction.projectRiskLevel
        : null;

    const topRiskTasks = prediction
        ? prediction.topRiskTasks || []
        : [];

    const highestRiskTask =
        topRiskTasks.length > 0
            ? topRiskTasks[0]
            : null;

    const getRiskClass = level => {
        if (level === "HIGH") return "risk-high";
        if (level === "MEDIUM") return "risk-medium";
        return "risk-low";
    };

    const highestRiskFeatures =
        highestRiskTask && highestRiskTask.features
            ? highestRiskTask.features
            : null;

    const featureImportance =
        highestRiskTask &&
        Array.isArray(highestRiskTask.feature_importance)
            ? highestRiskTask.feature_importance
            : [];

    const topFeatureImportance =
        featureImportance.slice(0, 5);

    const getFeatureLabel = feature => {
        const labels = {
            days_since_created: "Days since created",
            task_duration: "Task duration",
            days_to_due: "Days to due",
            workload: "Workload",
            comments: "Comments",
            checklist_items: "Checklist items",
            incomplete_checklist: "Incomplete checklist",
            attachments: "Attachments",
            movement_count: "Task movements",
            description_present: "Description present",
            member_count: "Members",
            status_BACKLOG: "Backlog status",
            status_PLANNED: "Planned status",
            status_ACTIVE: "Active status",
            status_REVIEW: "Review status",
            status_AT_RISK: "At-risk status",
            status_COMPLETED: "Completed status"
        };

        return labels[feature] || feature;
    };

    return (
        <div className="smartkanban-analytics">

            {/* PAGE HEADER */}
            <div className="analytics-header">
                <div className="analytics-header-copy">
                    <span className="analytics-eyebrow">
                        PROJECT INTELLIGENCE
                    </span>
                    <h1>Project Analytics</h1>
                    <p>
                        Understand progress, workload and
                        potential project risks.
                    </p>
                </div>

                <button
                    className="analytics-filter"
                    type="button"
                >
                    This project
                </button>
            </div>


            {/* KPI SUMMARY */}
            <div className="analytics-stats">

                <div className="analytics-stat-card">
                    <span>PROJECT PROGRESS</span>
                    <strong>{progress}%</strong>
                    <small>Overall completion</small>
                </div>

                <div className="analytics-stat-card">
                    <span>TOTAL TASKS</span>
                    <strong>{totalTasks}</strong>
                    <small>Active tasks</small>
                </div>

                <div className="analytics-stat-card">
                    <span>COMPLETED</span>
                    <strong>{completedTasks}</strong>
                    <small>Tasks completed</small>
                </div>

                <div className="analytics-stat-card">
                    <span>OVERDUE</span>
                    <strong>{overdueTasks}</strong>
                    <small>Needs attention</small>
                </div>

            </div>


            {/* PROGRESS + PROJECT STATUS */}
            <div className="analytics-grid">

                {/* PROGRESS */}
                <div className="analytics-panel progress-panel">

                    <div className="panel-header">
                        <div>
                            <span>PROGRESS OVERVIEW</span>
                            <h2>Task status</h2>
                        </div>

                        <small>{pendingTasks} pending</small>
                    </div>

                    <div className="status-summary">

                        <div className="status-item">
                            <strong>{completedTasks}</strong>
                            <span>Completed</span>
                        </div>

                        <div className="status-item">
                            <strong>{pendingTasks}</strong>
                            <span>Pending</span>
                        </div>

                        <div className="status-item">
                            <strong>{overdueTasks}</strong>
                            <span>Overdue</span>
                        </div>

                    </div>

                    <div className="progress-track">
                        <span
                            style={{
                                width: `${progress}%`
                            }}
                        ></span>
                    </div>

                    <div className="progress-caption">
                        <span>Project completion</span>
                        <strong>{progress}%</strong>
                    </div>

                </div>


                {/* PROJECT STATUS */}
                <div className="analytics-panel health-panel">

                    <div className="panel-header">
                        <div>
                            <span>PROJECT STATUS</span>
                            <h2>Completion status</h2>
                        </div>
                    </div>

                    <div className="health-score">
                        <strong>{progress}%</strong>
                        <span>project completion</span>
                    </div>

                    <div className="health-status">
                        <span></span>
                        {overdueTasks > 0
                            ? "Overdue tasks need attention"
                            : "No overdue tasks"}
                    </div>

                    <p>
                        {overdueTasks > 0
                            ? `${overdueTasks} task${overdueTasks > 1 ? "s are" : " is"} currently overdue.`
                            : "The project currently has no overdue tasks."}
                    </p>

                </div>

            </div>


            {/* WORKLOAD + DELAY RISK */}
            <div className="analytics-grid">

                {/* WORKLOAD */}
                <div className="analytics-panel workload-panel">

                    <div className="panel-header">
                        <div>
                            <span>TEAM ANALYTICS</span>
                            <h2>Workload distribution</h2>
                        </div>
                    </div>

                    {workload.length === 0 &&
                    unassignedTasks === 0 ? (

                        <div className="empty-analytics">
                            No team workload data available.
                        </div>

                    ) : (

                        <div className="workload-list">

                            {workload.map(member => (

                                <div
                                    className="workload-row"
                                    key={member.id}
                                >

                                    <div className="workload-person">
                                        <strong>{member.name}</strong>
                                        <span>
                                            {member.tasks} task
                                            {member.tasks !== 1
                                                ? "s"
                                                : ""}
                                        </span>
                                    </div>

                                    <div className="workload-bar">
                                        <span
                                            style={{
                                                width: `${(member.tasks / maxWorkload) * 100}%`
                                            }}
                                        ></span>
                                    </div>

                                </div>

                            ))}

                            {unassignedTasks > 0 && (

                                <div className="workload-row">

                                    <div className="workload-person">
                                        <strong>Unassigned</strong>
                                        <span>
                                            {unassignedTasks} task
                                            {unassignedTasks !== 1
                                                ? "s"
                                                : ""}
                                        </span>
                                    </div>

                                    <div className="workload-bar">
                                        <span
                                            style={{
                                                width: `${(unassignedTasks / maxWorkload) * 100}%`,
                                                background: "#c1c7d0"
                                            }}
                                        ></span>
                                    </div>

                                </div>

                            )}

                        </div>

                    )}

                    {unassignedTasks > 0 && (
                        <p
                            className="signals-note"
                            style={{ margin: "18px 22px 0" }}
                        >
                            Unassigned tasks have no member, so they
                            are not counted in any member's workload.
                        </p>
                    )}

                </div>


                {/* DELAY RISK PREDICTION */}
                <div className="analytics-panel intelligence-panel">

                    <div className="intelligence-top">

                        <div className="intelligence-label">
                            <span>INTELLIGENCE</span>
                            <b>ML</b>
                        </div>

                        <h2>Delay risk prediction</h2>

                    </div>

                    <div className="prediction-main">

                        <div className="prediction-score">
                            <strong>
                                {hasPrediction
                                    ? `${projectRisk}%`
                                    : "—"}
                            </strong>
                            <span>Project delay probability</span>
                        </div>

                        {hasPrediction && (
                            <span
                                className={`risk-pill ${getRiskClass(projectRiskLevel)}`}
                            >
                                {projectRiskLevel}
                            </span>
                        )}

                    </div>

                    <div className="risk-scale">

                        <div className="risk-scale-track">
                            <span
                                style={{
                                    width: `${Math.min(
                                        Math.max(projectRisk || 0, 0),
                                        100
                                    )}%`
                                }}
                            ></span>
                        </div>

                        <div className="risk-scale-labels">
                            <span>Low probability</span>
                            <span>High probability</span>
                        </div>

                    </div>

                    <p className="signals-note">
                        Average predicted delay probability across
                        active tasks. It is not a validated
                        probability for the whole project.
                    </p>

                </div>

            </div>


            {/* HIGHEST-RISK TASK */}
            <div className="analytics-panel risk-task-panel">

                <div className="panel-header">
                    <div>
                        <span>PREDICTION RESULT</span>
                        <h2>Highest-risk task</h2>
                    </div>
                </div>

                {highestRiskTask ? (

                    <div className="risk-task-body">

                        <div className="risk-task-info">
                            <strong>{highestRiskTask.title}</strong>
                            <span>
                                Predicted delay probability
                                {highestRiskTask.status
                                    ? ` · ${highestRiskTask.status}`
                                    : ""}
                            </span>
                        </div>

                        <div className="risk-task-side">
                            <strong>
                                {highestRiskTask.delay_probability}%
                            </strong>

                            {highestRiskTask.risk_level && (
                                <span
                                    className={`risk-pill ${getRiskClass(highestRiskTask.risk_level)}`}
                                >
                                    {highestRiskTask.risk_level}
                                </span>
                            )}
                        </div>

                    </div>

                ) : (

                    <div className="empty-analytics">
                        Task prediction data is currently
                        unavailable.
                    </div>

                )}

            </div>


            {/* MODEL SIGNALS */}
            <div className="analytics-panel signals-panel">

                <div className="panel-header">
                    <div>
                        <span>MODEL SIGNALS</span>
                        <h2>Prediction inputs</h2>
                    </div>

                    <small>For the highest-risk task</small>
                </div>

                <div className="signals-grid">

                    <div className="signal">
                        <span>Status</span>
                        <strong>
                            {highestRiskFeatures?.status ||
                                highestRiskTask?.status ||
                                "—"}
                        </strong>
                    </div>

                    <div className="signal">
                        <span>Days to due</span>
                        <strong>
                            {highestRiskFeatures &&
                            highestRiskFeatures.days_to_due !== undefined
                                ? `${highestRiskFeatures.days_to_due} days`
                                : "—"}
                        </strong>
                    </div>

                    <div className="signal">
                        <span>Workload</span>
                        <strong>
                            {highestRiskFeatures?.workload ?? "—"}
                        </strong>
                    </div>

                    <div className="signal">
                        <span>Members</span>
                        <strong>
                            {highestRiskFeatures?.member_count ?? "—"}
                        </strong>
                    </div>

                    <div className="signal">
                        <span>Checklist items</span>
                        <strong>
                            {highestRiskFeatures?.checklist_items ?? "—"}
                        </strong>
                    </div>

                    <div className="signal">
                        <span>Incomplete items</span>
                        <strong>
                            {highestRiskFeatures?.incomplete_checklist ?? "—"}
                        </strong>
                    </div>

                    <div className="signal">
                        <span>Comments</span>
                        <strong>
                            {highestRiskFeatures?.comments ?? "—"}
                        </strong>
                    </div>

                    <div className="signal">
                        <span>Task movements</span>
                        <strong>
                            {highestRiskFeatures?.movement_count ?? "—"}
                        </strong>
                    </div>

                </div>


                {/* FEATURE IMPORTANCE */}
                {topFeatureImportance.length > 0 && (

                    <div className="feature-importance-section">

                        <div className="signals-heading">
                            <span>FEATURE IMPORTANCE</span>
                            <h3>Top prediction signals</h3>
                        </div>

                        <div className="feature-importance-list">

                            {topFeatureImportance.map(item => (

                                <div
                                    className="feature-importance-row"
                                    key={item.feature}
                                >

                                    <div className="feature-importance-info">
                                        <span>
                                            {getFeatureLabel(item.feature)}
                                        </span>
                                        <strong>
                                            {item.importance}%
                                        </strong>
                                    </div>

                                    <div className="feature-importance-bar">
                                        <span
                                            style={{
                                                width: `${Math.min(
                                                    Math.max(
                                                        item.importance,
                                                        0
                                                    ),
                                                    100
                                                )}%`
                                            }}
                                        ></span>
                                    </div>

                                </div>

                            ))}

                        </div>

                        <p className="signals-note">
                            Model-level importance learned during
                            training. It shows which inputs the model
                            relies on, not what causes a delay.
                        </p>

                    </div>

                )}

                <p className="signals-note signals-footnote">
                    Schedule, activity and workload signals are
                    evaluated by the prediction model.
                </p>

            </div>

        </div>
    );
};
