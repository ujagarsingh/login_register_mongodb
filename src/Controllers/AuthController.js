const UserModel = require('../Models/User');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcrypt');
const { verifyMail } = require('../Services/email.service');

const signUp = async (req, res) => {
  try {
    const { name, email, password } = req.body || {};
    const existingUser = await UserModel.findOne({ email });

    if (existingUser) {
      return res.status(409)
        .json({
          success: false,
          message: 'User is already exist, you can login'
        })
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = new UserModel({
      name,
      email,
      password: hashedPassword
    });

    const token = jwt.sign(
      { id: user._id, email },
      process.env.JWT_SECRET,
      { expiresIn: "10m" }
    )

    user.token = token;

    await user.save();


    verifyMail(token, email, name).catch(console.error)


    return res.status(201)
      .json({
        data: {
          id: user._id,
          name: user.name,
          email: user.email
        },
        message: 'Signup successfully, please verify your mail.',
        success: true
      })

  }
  catch (error) {
    res.status(500)
      .json({
        error,
        message: 'Internal server error.',
        success: false
      })
  }
};

const login = async (req, res) => {
  const { email, password } = req.body || {};
  const userData = await UserModel.findOne({ email });
  const message = 'Authentication failed, email or password are wrong!';
  if (!userData) {
    return res.status(403)
      .json({
        message,
        status: false
      })
  }
  const isMatchedPassowd = bcrypt.compare(password, userData.password);
  if (!isMatchedPassowd) {
    return res.status(403)
      .json({
        message, success: false
      })
  };

  try {
    const jwtToken = await jwt.sign(
      { email, _id: userData._id },
      process.env.JWT_SECRET,
      { expiresIn: '24h' }
    )

    return res.status(200)
      .json({
        message: 'Login success',
        success: true,
        jwtToken,
        data: { email, name: userData.name }
      })

  } catch (error) {
    res.status(500)
      .json({
        error,
        message: 'Internal server error',
        success: false
      })
  }
}

module.exports = {
  signUp,
  login
}