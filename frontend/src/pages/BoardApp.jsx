import React from 'react';
import { connect } from 'react-redux';
import { Route } from 'react-router-dom';

import {
    onSaveBoard,
    loadBoard,
    unsetBoard
} from '../store/actions/board.actions.js';

import { onLogin } from '../store/actions/app.actions';

import { boardService } from '../services/board.service';

import {
    DragDropContext,
    Droppable
} from 'react-beautiful-dnd';

import { closePopover } from '../store/actions/app.actions';

import { eventBusService } from '../services/event-bus.service';

import { Loader } from '../cmps/Loader';
import { CardEdit } from '../cmps/CardEdit';
import { CardList } from '../cmps/CardList';
import { CardListAdd } from '../cmps/CardListAdd';
import { CardDetails } from './CardDetails';
import { BoardHeader } from '../cmps/BoardHeader';

import { socketService } from '../services/socket.service';


class _BoardApp extends React.Component {

    state = {
        isCardEditOpen: false,
        currCard: null,
        elPos: null,
        activeTab: 'Kanban',
        prediction: null
    };


    async componentDidMount() {

        try {

            if (!this.props.loggedInUser) {
                this.props.onLogin();
            }

            const { boardId } = this.props.match.params;

            await this.props.loadBoard(boardId);

            const { board } = this.props;

            socketService.emit('join board', board._id);

            socketService.on(
                'board updated',
                savedBoard => {
                    this.props.loadBoard(savedBoard._id);
                    this.loadPrediction(savedBoard._id);
                }
            );


            this.removeEvent = eventBusService.on(
                'card-edit',
                ({ elPos, card }) => {

                    this.setState({
                        isCardEditOpen: true,
                        currCard: card,
                        elPos
                    });

                }
            );

            this.loadPrediction(boardId);

        } catch (err) {

            console.log(err);

        }

    }


    async componentDidUpdate(prevProps) {

        const { boardId } = this.props.match.params;

        const {
            loadBoard,
            closePopover
        } = this.props;


        if (
            prevProps.match.params.boardId !== boardId
        ) {

            closePopover();

            await loadBoard(boardId);

            socketService.emit(
                'join board',
                boardId
            );

            this.loadPrediction(boardId);

        }

    }


    componentWillUnmount() {

        socketService.off('board updated');

        if (this.removeEvent) {
            this.removeEvent();
        }

        closePopover();

        this.props.unsetBoard();

    }


    /* Real delay-risk prediction from the ML service (via the backend) */

    loadPrediction = async (boardId) => {

        try {

            const prediction =
                await boardService.getPrediction(boardId);

            this.setState({ prediction });

        } catch (err) {

            console.log('Prediction unavailable', err);

            this.setState({ prediction: null });

        }

    };


    onCloseCardEdit = () => {

        this.setState({
            isCardEditOpen: false
        });

    };


    onTabChange = (tab) => {

        this.setState({
            activeTab: tab
        });

    };


    onDragEnd = (result) => {

        let {
            board,
            board: { lists },
            onSaveBoard
        } = this.props;


        const {
            destination,
            source,
            type
        } = result;


        if (!destination) return;


        const droppableIdStart =
            source.droppableId;

        const droppableIdEnd =
            destination.droppableId;

        const droppableIdxStart =
            source.index;

        const droppableIdxEnd =
            destination.index;


        if (type === 'list') {

            const list =
                lists.splice(
                    droppableIdxStart,
                    1
                );

            lists.splice(
                droppableIdxEnd,
                0,
                ...list
            );

            board.lists = lists;

            onSaveBoard(board);

            return;
        }


        if (
            droppableIdStart ===
            droppableIdEnd
        ) {

            const list =
                lists.find(
                    list =>
                        list.id ===
                        droppableIdStart
                );


            const card =
                list.cards.splice(
                    droppableIdxStart,
                    1
                );


            list.cards.splice(
                droppableIdxEnd,
                0,
                ...card
            );


            const listIdx =
                lists.indexOf(list);

            lists[listIdx] = list;

        }


        if (
            droppableIdStart !==
            droppableIdEnd
        ) {

            const listStart =
                lists.find(
                    list =>
                        list.id ===
                        droppableIdStart
                );


            const card =
                listStart.cards.splice(
                    droppableIdxStart,
                    1
                );


            const listEnd =
                lists.find(
                    list =>
                        list.id ===
                        droppableIdEnd
                );


            listEnd.cards.splice(
                droppableIdxEnd,
                0,
                ...card
            );


            const listStartIdx =
                lists.indexOf(listStart);

            const listEndIdx =
                lists.indexOf(listEnd);


            lists[listStartIdx] =
                listStart;

            lists[listEndIdx] =
                listEnd;


            const txt =
                `${listStart.title} to ${listEnd.title}`;


            const savedActivity =
                boardService.createActivity(
                    'moved',
                    txt,
                    ...card
                );


            board.activities.unshift(
                savedActivity
            );

        }


        board.lists = lists;

        onSaveBoard(board);

    };


    /* =========================================================
       SMARTKANBAN BOARD STATISTICS
       ========================================================= */

    get boardStats() {

        const { board } = this.props;
        const { prediction } = this.state;


        const hasPrediction =
            prediction &&
            prediction.projectRisk !== undefined;

        const risk = hasPrediction
            ? prediction.projectRisk
            : null;

        const riskLevel = hasPrediction
            ? prediction.projectRiskLevel
            : null;


        if (!board || !board.lists) {

            return {
                lists: 0,
                totalTasks: 0,
                activeTasks: 0,
                completedTasks: 0,
                progress: 0,
                risk,
                riskLevel
            };

        }


        const lists = board.lists;


        const totalTasks =
            lists.reduce(
                (total, list) =>
                    total + list.cards.length,
                0
            );


        const activeList =
            lists.find(
                list =>
                    list.title &&
                    list.title.toUpperCase() === 'ACTIVE'
            );


        const completedList =
            lists.find(
                list =>
                    list.title &&
                    list.title.toUpperCase() === 'COMPLETED'
            );


        const activeTasks =
            activeList
                ? activeList.cards.length
                : 0;


        const completedTasks =
            completedList
                ? completedList.cards.length
                : 0;


        const progress =
            totalTasks > 0
                ? Math.round(
                    (completedTasks / totalTasks) * 100
                )
                : 0;


        return {
            lists: lists.length,
            totalTasks,
            activeTasks,
            completedTasks,
            progress,
            risk,
            riskLevel
        };

    }


    getRiskLabel = (level) => {

        if (level === 'HIGH') return 'High risk';
        if (level === 'MEDIUM') return 'Medium risk';
        if (level === 'LOW') return 'Low risk';

        return 'Prediction unavailable';

    };


    getRiskNote = (level) => {

        if (!level) {
            return 'The ML service did not return a prediction. Start it and reload this page.';
        }

        return 'Average predicted delay probability across active tasks. It is an indicator, not a validated project probability.';

    };


    /* =========================================================
       OVERVIEW
       ========================================================= */

    renderOverview = () => {

        const {
            lists,
            totalTasks,
            activeTasks,
            completedTasks,
            progress,
            risk,
            riskLevel
        } = this.boardStats;

        const riskText =
            risk !== null
                ? `${risk}%`
                : '—';


        return (

            <div className="smartkanban-overview">

                <div className="smartkanban-overview-heading">

                    <div>

                        <h2>
                            Project Overview
                        </h2>

                        <p>
                            Monitor task progress and identify
                            potential delivery risks.
                        </p>

                    </div>

                </div>


                <div className="smartkanban-overview-grid">


                    <div className="smartkanban-overview-card">

                        <span className="smartkanban-overview-card-label">
                            Total Tasks
                        </span>

                        <strong>
                            {totalTasks}
                        </strong>

                        <span className="smartkanban-overview-card-note">
                            Across {lists} workflow stages
                        </span>

                    </div>


                    <div className="smartkanban-overview-card">

                        <span className="smartkanban-overview-card-label">
                            Active Tasks
                        </span>

                        <strong>
                            {activeTasks}
                        </strong>

                        <span className="smartkanban-overview-card-note">
                            Currently in progress
                        </span>

                    </div>


                    <div className="smartkanban-overview-card">

                        <span className="smartkanban-overview-card-label">
                            Completed
                        </span>

                        <strong>
                            {completedTasks}
                        </strong>

                        <span className="smartkanban-overview-card-note">
                            Tasks delivered
                        </span>

                    </div>


                    <div className="smartkanban-overview-card risk">

                        <span className="smartkanban-overview-card-label">
                            Delay Risk
                        </span>

                        <strong>
                            {riskText}
                        </strong>

                        <span className="smartkanban-overview-card-note">
                            Average of task predictions
                        </span>

                    </div>


                </div>


                <div className="smartkanban-overview-panels">


                    <div className="smartkanban-overview-panel">

                        <div className="smartkanban-panel-heading">

                            <div>

                                <h3>
                                    Project Progress
                                </h3>

                                <span>
                                    Completion based on finished tasks
                                </span>

                            </div>

                            <strong>
                                {progress}%
                            </strong>

                        </div>


                        <div className="smartkanban-progress-track">

                            <div
                                className="smartkanban-progress-fill"
                                style={{
                                    width: `${progress}%`
                                }}
                            />

                        </div>


                        <div className="smartkanban-progress-meta">

                            <span>
                                {completedTasks} completed
                            </span>

                            <span>
                                {totalTasks - completedTasks} remaining
                            </span>

                        </div>

                    </div>


                    <div className="smartkanban-overview-panel">

                        <div className="smartkanban-panel-heading">

                            <div>

                                <h3>
                                    Delivery Risk
                                </h3>

                                <span>
                                    ML-based delay risk indicator
                                </span>

                            </div>

                            <strong className="risk-value">
                                {riskText}
                            </strong>

                        </div>


                        <div className="smartkanban-risk-status">

                            <div className="smartkanban-risk-dot" />

                            <div>

                                <strong>
                                    {this.getRiskLabel(riskLevel)}
                                </strong>

                                <span>
                                    {this.getRiskNote(riskLevel)}
                                </span>

                            </div>

                        </div>

                    </div>


                </div>


                <div className="smartkanban-workflow-panel">

                    <div className="smartkanban-panel-heading">

                        <div>

                            <h3>
                                Workflow Summary
                            </h3>

                            <span>
                                Tasks distributed across project stages
                            </span>

                        </div>

                    </div>


                    <div className="smartkanban-workflow-list">

                        {this.props.board.lists.map(
                            list => (

                                <div
                                    className="smartkanban-workflow-item"
                                    key={list.id}
                                >

                                    <div className="smartkanban-workflow-name">

                                        <span className="smartkanban-workflow-dot" />

                                        <span>
                                            {list.title}
                                        </span>

                                    </div>

                                    <strong>
                                        {list.cards.length}
                                    </strong>

                                </div>

                            )
                        )}

                    </div>

                </div>


            </div>

        );

    };


    /* =========================================================
       ACTIVITIES
       ========================================================= */

    renderActivities = () => {

        const { board } = this.props;

        const activities =
            board.activities || [];


        return (

            <div className="smartkanban-activities">

                <div className="smartkanban-activities-heading">

                    <div>

                        <h2>
                            Recent Activities
                        </h2>

                        <p>
                            Track important changes and actions
                            performed on this project.
                        </p>

                    </div>

                </div>


                <div className="smartkanban-activity-panel">


                    {activities.length === 0 ? (

                        <div className="smartkanban-empty-activities">

                            <div className="smartkanban-empty-icon">
                                —
                            </div>

                            <h3>
                                No activities yet
                            </h3>

                            <p>
                                Project activity will appear here
                                as changes are made.
                            </p>

                        </div>

                    ) : (

                        <div className="smartkanban-activity-list">

                            {activities
                                .slice(0, 20)
                                .map(
                                    (activity, idx) => {

                                        const activityType =
                                            activity.type ||
                                            activity.action ||
                                            'updated';

                                        const activityTxt =
                                            activity.txt ||
                                            activity.text ||
                                            activity.title ||
                                            'Project updated';

                                        const activityDate =
                                            activity.createdAt ||
                                            activity.timestamp ||
                                            activity.date;


                                        return (

                                            <div
                                                className="smartkanban-activity-item"
                                                key={
                                                    activity.id ||
                                                    activity._id ||
                                                    idx
                                                }
                                            >

                                                <div className="smartkanban-activity-marker">

                                                    <span />

                                                </div>


                                                <div className="smartkanban-activity-content">

                                                    <div className="smartkanban-activity-top">

                                                        <span className="smartkanban-activity-type">
                                                            {activityType}
                                                        </span>

                                                        {activityDate && (

                                                            <span className="smartkanban-activity-date">

                                                                {new Date(
                                                                    activityDate
                                                                ).toLocaleString()}

                                                            </span>

                                                        )}

                                                    </div>


                                                    <p>
                                                        {activityTxt}
                                                    </p>

                                                </div>

                                            </div>

                                        );

                                    }
                                )}

                        </div>

                    )}

                </div>

            </div>

        );

    };


    /* =========================================================
       RENDER
       ========================================================= */

    render() {

        const {
            onSaveBoard,
            board,
            filterBy
        } = this.props;


        const {
            currCard,
            elPos,
            isCardEditOpen,
            activeTab
        } = this.state;


        if (!board) {
            return <Loader />;
        }


        const {
            lists,
            totalTasks,
            activeTasks,
            completedTasks,
            risk
        } = this.boardStats;


        const riskText =
            risk !== null
                ? `${risk}%`
                : '—';


        return (

            <>

                <DragDropContext
                    onDragEnd={this.onDragEnd}
                >

                    <section className="board-app flex column">


                        <BoardHeader
                            board={board}
                            onSaveBoard={onSaveBoard}
                        />


                        <div className="smartkanban-board-strip">


                            <div className="smartkanban-board-info">

                                <span className="smartkanban-project-label">
                                    PROJECT BOARD
                                </span>

                                <span className="smartkanban-project-name">
                                    Intelligent Task Management
                                </span>

                            </div>


                            <nav className="smartkanban-board-tabs">


                                <span
                                    className={
                                        'smartkanban-tab ' +
                                        (
                                            activeTab === 'Overview'
                                                ? 'active'
                                                : ''
                                        )
                                    }
                                    onClick={() =>
                                        this.onTabChange('Overview')
                                    }
                                >
                                    Overview
                                </span>


                                <span
                                    className={
                                        'smartkanban-tab ' +
                                        (
                                            activeTab === 'Kanban'
                                                ? 'active'
                                                : ''
                                        )
                                    }
                                    onClick={() =>
                                        this.onTabChange('Kanban')
                                    }
                                >
                                    Kanban
                                </span>


                                <span
                                    className={
                                        'smartkanban-tab ' +
                                        (
                                            activeTab === 'Activities'
                                                ? 'active'
                                                : ''
                                        )
                                    }
                                    onClick={() =>
                                        this.onTabChange('Activities')
                                    }
                                >
                                    Activities
                                </span>
                            </nav>

                        </div>


                        <div className="smartkanban-toolbar">


                            <div className="smartkanban-toolbar-left">

                                <span className="smartkanban-toolbar-label">
                                    {activeTab}
                                </span>

                                <span className="smartkanban-toolbar-muted">
                                    {totalTasks} tasks across {lists} lists
                                </span>

                            </div>


                            <div className="smartkanban-toolbar-right">


                                <div className="smartkanban-stat">

                                    <span className="smartkanban-stat-value">
                                        {activeTasks}
                                    </span>

                                    <span className="smartkanban-stat-label">
                                        Active
                                    </span>

                                </div>


                                <div className="smartkanban-stat">

                                    <span className="smartkanban-stat-value">
                                        {completedTasks}
                                    </span>

                                    <span className="smartkanban-stat-label">
                                        Completed
                                    </span>

                                </div>


                                <div className="smartkanban-stat risk">

                                    <span className="smartkanban-stat-value">
                                        {riskText}
                                    </span>

                                    <span className="smartkanban-stat-label">
                                        Delay Risk
                                    </span>

                                </div>


                            </div>

                        </div>


                        <Route
                            path="/board/:boardId/:listId/:cardId"
                            component={CardDetails}
                        />


                        {activeTab === 'Overview' && (

                            this.renderOverview()

                        )}


                        {activeTab === 'Activities' && (

                            this.renderActivities()

                        )}


                        {activeTab === 'Kanban' && (

                            <Droppable
                                droppableId="all-lists"
                                direction="horizontal"
                                type="list"
                            >

                                {provided => (

                                    <div
                                        {...provided.droppableProps}
                                        ref={provided.innerRef}
                                        className="card-list-container flex"
                                    >

                                        {board.lists.map(
                                            (currList, idx) => (

                                                <CardList
                                                    filterBy={filterBy}
                                                    key={currList.id}
                                                    currListIdx={idx}
                                                    currList={currList}
                                                    onSaveBoard={onSaveBoard}
                                                    board={board}
                                                />

                                            )
                                        )}


                                        {provided.placeholder}


                                        <CardListAdd
                                            board={board}
                                            onSaveBoard={onSaveBoard}
                                        />

                                    </div>

                                )}

                            </Droppable>

                        )}


                    </section>

                </DragDropContext>


                {isCardEditOpen && (

                    <CardEdit
                        board={board}
                        card={currCard}
                        elPos={elPos}
                        onCloseCardEdit={
                            this.onCloseCardEdit
                        }
                    />

                )}


            </>

        );

    }

}


function mapStateToProps(state) {

    return {

        board:
            state.boardModule.board,

        isLoading:
            state.boardModule.isLoading,

        loggedInUser:
            state.appModule.loggedInUser,

        filterBy:
            state.boardModule.filterBy

    };

}


const mapDispatchToProps = {

    loadBoard,
    onSaveBoard,
    unsetBoard,
    onLogin,
    closePopover

};


export const BoardApp =
    connect(
        mapStateToProps,
        mapDispatchToProps
    )(_BoardApp);
