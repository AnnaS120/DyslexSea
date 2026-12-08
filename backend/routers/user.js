const { Router } = require('express');

const userController = require('../controllers/user.js');

const userRouter = Router();

userRouter.get('/:email', userController.getUserId);
userRouter.post("/register", userController.register);
userRouter.post("/login", userController.login);
userRouter.patch('/:user_id/preferences', userController.updatePreferences);
userRouter.get('/:user_id/preferences', userController.getPreferences);

module.exports = userRouter;