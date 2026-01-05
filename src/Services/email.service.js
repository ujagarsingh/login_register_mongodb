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

  const verifyLink = `${process.env.NEXT_PUBLIC_API_URL}/verify/${encodeURIComponent(token)}`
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

  try {
    const info = await transporter.sendMail(mailConfigurations);
    console.log('Email sent successfully');
    console.log(info);
  } catch (error) {
    console.error('Error sending email:', error);
    throw error;
  }
}

module.exports = {
  verifyMail
}