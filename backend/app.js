const express = require('express')
const cors = require('cors')
const logger = require('./middleware/logger')

const userRouter = require('./routers/user')
const fileRouter = require('./routers/files')
const dictionaryRouter = require('./routers/dictionary')

const app = express()
app.use(cors())
app.use(logger)
app.use(express.json())
const path = require("path");


//app.use(express.static(path.join(__dirname, '../client')));

// app.get("/", (req, res) => {
//     res.redirect("/html/login.html");
// });


app.get("/", (req, res) => {
    res.json({
        name: "UnFold",
        description: "Welcome to your easy reading experience"
    })
})


app.use('/users', userRouter)

app.use('/files', fileRouter)

app.use('/dictionary', dictionaryRouter)


module.exports = app
