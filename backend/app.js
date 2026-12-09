const express = require('express')
const cors = require('cors')
const path = require('path')
const logger = require('./middleware/logger')

const userRouter = require('./routers/user')
const fileRouter = require('./routers/files')
const dictionaryRouter = require('./routers/dictionary')

const app = express()

app.use(cors())
app.use(logger)
app.use(express.json())

//app.use(express.static(path.join(__dirname, '../client')));

// app.get("/", (req, res) => {
//     res.redirect("/html/login.html");
// });


const apiRouter = express.Router()

apiRouter.use('/users', userRouter)
apiRouter.use('/files', fileRouter)
apiRouter.use('/dictionary', dictionaryRouter)

app.use('/api', apiRouter)

app.use('/api', (req, res) => {
    res.status(404).json({ error: 'Endpoint not found' })
})



if (process.env.SERVE_FRONTEND === 'true') {

    app.use(express.static(path.join(__dirname, 'dist')))

    app.get(/.*/, (req, res) => {
        res.sendFile(path.join(__dirname, 'dist', 'index.html'))
    })

} else {

    
    app.use('/users', userRouter)
    app.use('/files', fileRouter)
    
    app.use('/dictionary', dictionaryRouter)

    app.get("/", (req, res) => {
        res.json({
            name: "UnFold",
            description: "Welcome to your easy reading experience"
        })
    })
}

module.exports = app