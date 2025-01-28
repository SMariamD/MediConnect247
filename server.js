const express = require('express')
const bodyParser = require('body-parser')
const MongoClient = require('mongodb').MongoClient
const app = express()

// Connection string (replace <password> with your actual password)
const connectionString = 'mongodb+srv://fso3000:pbcxv0IS0AXew2W5@cluster0.yqtf5.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0'

// Body Parser Middleware
app.use(bodyParser.urlencoded({ extended: true }))

MongoClient.connect(connectionString, { useUnifiedTopology: true },
    (err, client) => {
        if (err) return console.error(err)
        console.log('Connected to Database')
    }
)
  .then(client => {
    console.log('Connected to Database')
    const db = client.db('Mediconnect-360')
    const quotesCollection = db.collection('quotes')
    
    // Routes
    app.get('/', (req, res) => {
      res.sendFile(__dirname + '/index.html')
    })

    app.post('/quotes', (req, res) => {
      quotesCollection.insertOne(req.body)
        .then(result => {
          res.redirect('/')
        })
        .catch(error => console.error(error))
    })

    app.get('/', (req, res) => {
        const cursor = db.collection('quotes').find()
        console.log(cursor)
        // ...
    })

    // Start server
    app.listen(3000, () => {
      console.log('Server is running on port 3000')
    })
  })
  .catch(error => console.error(error))