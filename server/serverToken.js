const express = require('express')
const bodyParser = require('body-parser')
require('dotenv').config()

const app = express()
const PORT =process.env.PORT || 6010
const WEBHOOK_TOKEN =process.env.WEBHOOK_TOKEN;

app.user(bodyParser.json())

const verifyWebhookMiddleware =(webhookToken) =>{
    return (req,res,next)=>{
        const token = req.headers['x-webhook-token']
        if(!token || token !== webhookToken){
            return res.status(401).json({error: 'Unauthorized'})
        }
        next()
    }
}

app.post('/webhook',verifyWebhookMiddleware(WEBHOOK_TOKEN),(req,res)=>{
    console.log('Recibiendo payload webhook',req.body)
    res.status(200).send('Payload Recibido exitosamente')
})

app.listen(PORT , ()=>{
    console.log(`Servidor webhook ejecutandose en el puerto ${PORT}`)
})