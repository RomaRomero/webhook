const express  = require('express')
const bodyParser = require('body-parser')

const app = express()
const PORT = process.env.PORT || 6010;

app.use(bodyParser.json());

app.post('/webhook',(req,res)=> {
    console.log('Payload Recibido :',req.body)
    res.status(200).send('Webhook recibido exitosamente')
})

app.listen(PORT,() =>{
    console.log(`Webhook seguro ejecutandose en el puerto ${PORT}`)
})