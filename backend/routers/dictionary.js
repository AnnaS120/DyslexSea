const { Router } = require('express')
const dictionaryController = require('../controllers/dictionary')

const dictionaryRouter = Router()

dictionaryRouter.get('/:word', dictionaryController.getDefinition)

module.exports = dictionaryRouter