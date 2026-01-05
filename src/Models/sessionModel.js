const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const sessionSchema = new Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'users'
  }
})

const SessionModel = mongoose.model("session", sessionSchema)

module.exports = SessionModel;
