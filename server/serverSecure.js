const express = require('express')
const bodyParser = require('body-parser')
require('dotenv').config()
const crypto = require('crypto')

const app = express()
const PORT = process.env.PORT || 6010

const WEBHOOK_TOKEN = "token"
const SECRET = "secret"
const MAX_TIME_DIFFERENCE = +process.env.MAX_TIME_DIFFERENCE || 60

app.use(bodyParser.json())

const verifySignature =(secret,payload,signature)=>{
    if(!secret || !payload || !signature ) return false;
    const digest = crypto.createHmac('sha256',secret).update(payload).digest('hex')
    return crypto.timingSafeEqual(Buffer.from(digest,'utf-8'),Buffer.from(signature,'utf-8'))
}

const verifyWebhookMiddleware =(webhookToken, secret, timeDifference)=>{
    return (req,res,next)=>
        {
            const token = req.headers['x-webhook-token']
            const signature = req.headers['x-signature']
            const timestamp = req.headers['x-timestamp']
            const payload = req.body;

            if(!token || token !== webhookToken){
                return res.status(401).json({error:'Unauthorized'})
            }
            if(!signature || !timestamp){
                return res.status(401).json({error: 'Signature or timestamp header is missing'})
            }
            const currentTimeStamp = Math.floor(Date.now()/1000)
            if(Math.abs(currentTimeStamp-timestamp)>timeDifference){
                return res.status(400).json({error:'Invalid Payload'});
            }
            if (!payload?.event || !payload?.data) {
                return res.status(400).json({error: 'Invalid Payload'})
                
            }
            const payloadWithTimeStamp = JSON.stringify(req.body)+timestamp;
            if (!verifySignature(secret,payloadWithTimeStamp,signature)) {
                return res.status(403).json({error: 'Invalid signature'})
                
            }
            next()
        }
}

app.post('/webhook',verifyWebhookMiddleware(WEBHOOK_TOKEN,SECRET,MAX_TIME_DIFFERENCE),(req,res)=>{
    console.log('Webhook payload: ',req.body)
    const {event, data}= req.body

    if (event === 'user.created') {
        console.log(`New User Created ${data.id}`)        
    }
    res.status(200).send('Webhook recibido exitosamente')
})

app.listen(PORT,()=>{
    console.log(`Servidor seguro ejeutandose en el puerto : ${PORT}`)
})