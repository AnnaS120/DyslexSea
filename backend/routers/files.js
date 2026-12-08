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
fileRouter.patch('/:user_id/:file_id', fileController.update);
fileRouter.delete('/:title', fileController.destroy)

module.exports = fileRouter