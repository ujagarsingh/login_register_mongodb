const nodemailer = require('nodemailer');
const fs = require('fs');
const path = require('path');
const handlebars = require('handlebars');

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.MAIL_USER,
    pass: process.env.MAIL_PASS
  }
});

const verifyMail = async (token, email, name) => {

  const templatePath = path.join(__dirname, '../templates/emailTemplate.hbs');

  const source = fs.readFileSync(templatePath, 'utf-8')
  const template = handlebars.compile(source);

  const verifyLink = `http://localhost:5000/${encodeURIComponent(token)}`
  const htmlToSend = template({
    name,
    verifyLink,
    expiry: "10"
  });


  const mailConfigurations = {
    from: process.env.MAIL_USER,
    to: email,
    subject: 'Email Verofication',
    html: htmlToSend
    // text: `Hey this is just a testing email!`
  }

  transporter.sendMail(mailConfigurations, (error, info) => {
    if (error) {
      throw new Error(error);
    };
    console.log('Email sent successfully');
    console.log(info)
  })

}

module.exports = {
  verifyMail
}