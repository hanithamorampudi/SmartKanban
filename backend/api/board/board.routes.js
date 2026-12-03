const express = require('express')
const { log } = require('../../middlewares/logger.middleware')
const {
    getBoards,
    getBoard,
    getBoardPrediction,
    addBoard,
    updateBoard,
    deleteBoard
} = require('./board.controller')

const router = express.Router()

router.get('/', log, getBoards)
router.get('/:id/prediction', log, getBoardPrediction)
router.get('/:id', log, getBoard)
router.post('/', log, addBoard)
router.put('/:id', log, updateBoard)
router.delete('/:id', log, deleteBoard)

module.exports = router
