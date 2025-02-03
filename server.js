const express = require('express')
const bodyParser = require('body-parser')
const MongoClient = require('mongodb').MongoClient
const app = express()

// Connection string
const connectionString = 'mongodb+srv://fso3000:pbcxv0IS0AXew2W5@cluster0.yqtf5.mongodb.net/?retryWrites=true&w=majority'

// Set EJS as templating engine
app.set('view engine', 'ejs')
app.set('views', __dirname + '/views') // Explicitly set views directory

// Middleware
app.use(bodyParser.urlencoded({ extended: true }))
app.use(bodyParser.json())
app.use(express.static('public'))

// Basic route to test server
app.get('/test', (req, res) => {
    res.send('Server is working')
})

// Default route before DB connection
app.get('/', (req, res) => {
    res.render('index.ejs', { quotes: [] })
})

let db
let quotesCollection

// Connect to MongoDB
console.log('Attempting to connect to MongoDB...')
MongoClient.connect(connectionString)
    .then(client => {
        console.log('Connected to Database')
        db = client.db('star-wars-quotes')
        quotesCollection = db.collection('quotes')

        // Override routes after DB connection
        app.get('/', (req, res) => {
            quotesCollection.find().toArray()
                .then(results => {
                    console.log('Found quotes:', results)
                    res.render('index.ejs', { quotes: results })
                })
                .catch(error => {
                    console.error('Error fetching quotes:', error)
                    res.render('index.ejs', { quotes: [] })
                })
        })

        app.post('/quotes', (req, res) => {
            quotesCollection.insertOne(req.body)
                .then(result => {
                    console.log('Quote added')
                    res.redirect('/')
                })
                .catch(error => {
                    console.error('Error saving quote:', error)
                    res.status(500).send('Error saving quote')
                })
        })

        app.put('/quotes', (req, res) => {
            quotesCollection.findOneAndUpdate(
                { name: 'Yoda' },
                {
                    $set: {
                        name: req.body.name,
                        quote: req.body.quote
                    }
                },
                {
                    upsert: true
                }
            )
                .then(result => {
                    console.log('Quote updated')
                    res.json('Success')
                })
                .catch(error => {
                    console.error('Error updating quote:', error)
                    res.status(500).json('Error updating quote')
                })
        })

        app.delete('/quotes', (req, res) => {
            quotesCollection.deleteOne(
                { name: req.body.name }
            )
                .then(result => {
                    if (result.deletedCount === 0) {
                        return res.json('No quote to delete')
                    }
                    console.log('Quote deleted')
                    res.json('Deleted Darth Vader\'s quote')
                })
                .catch(error => {
                    console.error('Error deleting quote:', error)
                    res.status(500).json('Error deleting quote')
                })
        })
    })
    .catch(error => {
        console.error('Database connection error:', error)
    })

// Start server
const server = app.listen(3000, () => {
    console.log('Server is running on port 3000')
})