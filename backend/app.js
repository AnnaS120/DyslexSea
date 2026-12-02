const express = require('express')
const cors = require('cors')
const logger = require('./middleware/logger')

const userRouter = require('./routers/user');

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
        name: "Learning difficulty Dan",
        description: "Send help!!!!"
    })
})


app.use('/users', userRouter)


module.exports = app
