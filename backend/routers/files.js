const { Router } = require('express')
const fileController = require('../controllers/files')

const fileRouter = Router()

fileRouter.get('/', fileController.index)
fileRouter.get('/:title', fileController.show)
fileRouter.post('/', fileController.createFileRecord)
fileRouter.delete('/:title', fileController.destroy)

module.exports = fileRouter
