const moongoes = require('mongoose');

const mongo_conn = process.env.MONGO_URI;

moongoes.connect(mongo_conn)
  .then(() => {
    console.log(`Mongo DB Connected...!`)
  })
  .catch((error) => {
    console.log(`Mongo DB Connection failed... `, error)
  })