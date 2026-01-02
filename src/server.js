
const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');

require('dotenv').config();
require('./db/db_conn')

const AuthRouter = require('./Routes/AuthRouter')
const ProductRouter = require('./Routes/ProductRouter')

const app = express()
const PORT = process.env.PORT || 5000;

app.use(bodyParser.json());
app.use(cors());

app.get('/', (req, res) => {
  res.send('Welcome India')
})

app.use('/auth', AuthRouter)
app.use('/products', ProductRouter)

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`)
  console.log(`http://localhost:${PORT}/`)
})