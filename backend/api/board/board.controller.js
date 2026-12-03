const logger = require('../../services/logger.service')
const boardService = require('../board/board.service')
const mlService = require('../../services/ml.service')

async function getBoards(req, res) {
    try {
        const filterBy = req.query
        const boards = await boardService.query(filterBy)
        res.send(boards)
    } catch (err) {
        logger.error('Failed to get boards', err)
        res.status(500).send({ err: 'Failed to get boards' })
    }
}

async function getBoard(req, res) {
    try {
        const board = await boardService.getById(req.params.id)
        res.send(board)
    } catch (err) {
        logger.error('Failed to get board', err)
        res.status(500).send({ err: 'Failed to get board' })
    }
}

async function addBoard(req, res) {
    try {
        const board = req.body
        const savedBoard = await boardService.save(board)
        res.send(savedBoard)
    } catch (err) {
        console.log(err)
        logger.error('Failed to add board', err)
        res.status(500).send({ err: 'Failed to add board' })
    }
}

async function updateBoard(req, res) {
    try {
        const board = req.body
        savedBoard = await boardService.save(board)
        res.send(savedBoard)
    } catch (err) {
        console.log(err)
        logger.error('Failed to update board', err)
        res.status(500).send({ err: 'Failed to update board' })
    }
}

async function deleteBoard(req, res) {
    try {
        await boardService.remove(req.params.id)
        res.send({ msg: 'Board deleted successfully' })
    } catch (err) {
        logger.error('Failed to delete board', err)
        res.status(500).send({ err: 'Failed to delete board' })
    }
}

async function getBoardPrediction(req, res) {
    try {
        const board = await boardService.getById(req.params.id)

        if (!board) {
            return res.status(404).send({ err: 'Board not found' })
        }

        const now = Date.now()
        const DAY_MS = 1000 * 60 * 60 * 24

        const cards = []

        ;(board.lists || []).forEach(list => {
            ;(list.cards || []).forEach(card => {
                if (card.isArchived) return

                const memberCount = Array.isArray(card.members)
                    ? card.members.length
                    : 0

                const checklistItems = Array.isArray(card.checklists)
                    ? card.checklists.length
                    : 0

                const incompleteChecklist = Array.isArray(card.checklists)
                    ? card.checklists.filter(item => !item.isDone).length
                    : 0

                const comments = Array.isArray(card.comments)
                    ? card.comments.length
                    : 0

                const attachments = Array.isArray(card.attachments)
                    ? card.attachments.length
                    : 0

                const createdTime = card.createdAt
                    ? new Date(card.createdAt).getTime()
                    : 0

                const daysSinceCreated =
                    createdTime > 0
                        ? Math.max(
                            0,
                            Math.round((now - createdTime) / DAY_MS)
                        )
                        : 0

                const startTime = card.startDate
                    ? new Date(card.startDate).getTime()
                    : 0

                const dueTime = card.dueDate
                    ? new Date(card.dueDate).getTime()
                    : 0

                const taskDuration =
                    startTime > 0 && dueTime > startTime
                        ? Math.max(
                            1,
                            Math.round(
                                (dueTime - startTime) / DAY_MS
                            )
                        )
                        : 1

                const daysToDue =
                    dueTime > 0
                        ? Math.round(
                            (dueTime - now) / DAY_MS
                        )
                        : 30

                const workload = Math.max(
                    1,
                    memberCount + incompleteChecklist
                )

                const movementCount = (board.activities || []).filter(
                    activity =>
                        activity.actionType === 'moved' &&
                        activity.card &&
                        activity.card.id === card.id
                ).length

                cards.push({
                    card,
                    status: list.title || 'BACKLOG',
                    features: {
                        days_since_created: daysSinceCreated,
                        task_duration: taskDuration,
                        days_to_due: daysToDue,
                        workload,
                        comments,
                        checklist_items: checklistItems,
                        incomplete_checklist: incompleteChecklist,
                        attachments,
                        movement_count: movementCount,
                        description_present: card.description ? 1 : 0,
                        member_count: memberCount,
                        status: list.title || 'BACKLOG'
                    }
                })
            })
        })

        const predictions = await Promise.all(
            cards.map(async item => {
                const prediction = await mlService.predictDelay(
                    item.features
                )

                return {
                    cardId: item.card.id || item.card._id,
                    title: item.card.title,
                    status: item.status,
                    delay_probability: prediction.delay_probability,
                    risk_level: prediction.risk_level,
                    features: item.features,
                    feature_importance: prediction.feature_importance
                }
            })
        )

        const totalProbability = predictions.reduce(
            (sum, item) => sum + item.delay_probability,
            0
        )

        const projectRisk =
            predictions.length > 0
                ? Number(
                    (
                        totalProbability / predictions.length
                    ).toFixed(2)
                )
                : 0

        let projectRiskLevel = 'LOW'

        if (projectRisk >= 70) {
            projectRiskLevel = 'HIGH'
        } else if (projectRisk >= 40) {
            projectRiskLevel = 'MEDIUM'
        }

        const topRiskTasks = [...predictions]
            .sort(
                (a, b) =>
                    b.delay_probability -
                    a.delay_probability
            )
            .slice(0, 5)

        res.send({
            boardId: board._id,
            projectRisk,
            projectRiskLevel,
            totalPredictions: predictions.length,
            predictions,
            topRiskTasks
        })
    } catch (err) {
        logger.error(
            'Failed to generate board prediction',
            err
        )

        res.status(500).send({
            err: 'Failed to generate board prediction'
        })
    }
}

module.exports = {
    getBoards,
    getBoard,
    getBoardPrediction,
    addBoard,
    updateBoard,
    deleteBoard
}

