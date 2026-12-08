const { Router } = require('express')
const fileController = require('../controllers/files')
const multer = require('multer')

const fileRouter = Router()

const upload = multer({
    storage: multer.memoryStorage()
})

fileRouter.get('/', fileController.index)
fileRouter.get('/:title', fileController.show)
fileRouter.post('/', upload.single('file'), fileController.createFileRecord)
fileRouter.patch('/:file_id/color', fileController.updateColor)
fileRouter.delete('/:title', fileController.destroy)
fileRouter.patch('/:file_id/preferences', fileController.updatePreferences)

module.exports = fileRouter