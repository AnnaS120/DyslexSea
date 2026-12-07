const { Router } = require('express');

const userController = require('../controllers/user.js');

const userRouter = Router();

userRouter.get('/:email', userController.getUserId);
userRouter.post("/register", userController.register);
userRouter.post("/login", userController.login);
userrouter.patch('/:user_id/preferences', userController.updatePreferences);

module.exports = userRouter;