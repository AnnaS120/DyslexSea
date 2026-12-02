const { Router } = require('express')
const fileController = require('../controllers/files')

const fileRouter = Router()

fileRouter.get('/', fileController.index)

module.exports = fileRouter
