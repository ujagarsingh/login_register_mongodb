const UserModel = require('../Models/User');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcrypt');
const { verifyMail } = require('../Services/email.service');
const SessionModel = require('../Models/sessionModel');
const { generateOTP } = require('../Utils/helper');
const { sendOptMail } = require('../Services/sendOtpMail');

const signUp = async (req, res) => {
  try {
    const { name, email, password } = req.body || {};
    const existingUser = await UserModel.findOne({ email });

    // if (existingUser) {
    //   return res.status(409)
    //     .json({
    //       success: false,
    //       message: 'User is already exist, you can login'
    //     })
    // }

    if (existingUser) {
      return res.status(409).json({
        success: false,
        errors: [
          {
            field: 'email',
            message: 'User already exists, you can login'
          }
        ]
      });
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
        data: user,
        // data: {
        //   id: user._id,
        //   name: user.name,
        //   email: user.email
        // },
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

const verificaton = async (req, res) => {
  try {

    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        message: "Authorization token is missing or invalid"
      })
    }
    const token = authHeader.split(" ")[1]
    let decoded;

    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET);
    } catch (error) {
      return res.status(401).json({
        success: false,
        message:
          error.name === "TokenExpiredError"
            ? "Token expired"
            : "Invalid token"
      });
    }

    const user = await UserModel.findById(decoded.id);
    if (!user) {
      return res.status(404)
        .json({
          success: false,
          message: "User not found"
        })
    }
    user.token = null;
    user.isVerified = true;
    await user.save();

    return res.status(200).json({
      success: true,
      message: "Email successfully verified"
    })
  } catch (error) {
    return res.status(500)
      .json({
        success: false,
        message: error.message
      })
  }
}

const login = async (req, res) => {
  try {
    const { email, password } = req.body || {};
    const message = 'Authentication failed, email or password are wrong!';

    const user = await UserModel.findOne({ email });
    if (!user) {
      return res.status(401).json({
        success: false,
        message
      });
    }

    const isMatchedPassword = await bcrypt.compare(password, user.password);
    if (!isMatchedPassword) {
      return res.status(401).json({
        success: false,
        message
      });
    }

    // check if user is verified
    if (!user.isVerified) {
      return res.status(403).json({
        success: false,
        message: 'Verify your account then login.'
      });
    }

    // remove existing session
    await SessionModel.deleteOne({ userId: user._id });

    // create new session
    await SessionModel.create({ userId: user._id });

    // generate tokens
    const accessToken = jwt.sign(
      { id: user._id },
      process.env.JWT_SECRET,
      { expiresIn: '10d' }
    );

    const refreshToken = jwt.sign(
      { id: user._id },
      process.env.JWT_SECRET,
      { expiresIn: '30d' }
    );

    user.isLoggedIn = true;
    await user.save();

    // hide sensitive fields
    const userResponse = user.toObject();
    delete userResponse.password;
    delete userResponse.otp;
    delete userResponse.token;
    delete userResponse.__v;

    return res.status(200).json({
      success: true,
      message: `Welcome back ${user.name}`,
      accessToken,
      refreshToken,
      user: userResponse
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

const logout = async (req, res) => {
  try {
    const userId = req.user.id;

    const sessionResult = await SessionModel.deleteOne({ userId });

    if (sessionResult.deletedCount === 0) {
      return res.status(401).json({
        success: false,
        message: 'Session already expired or invalid'
      });
    }

    const user = await UserModel.findByIdAndUpdate(
      userId,
      { isLoggedIn: false },
      { new: true }
    );

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Logged out successfully'
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;
    const user = await UserModel.findOne({ email });
    if (!user) {
      return res.status(409).json({
        success: false,
        errors: [
          {
            field: 'email',
            message: 'Invalid User email'
          }
        ]
      })
    }

    const otp = generateOTP();
    const expiry = new Date(Date.now() + 10 * 60 * 1000);
    user.otp = otp;
    user.otpExpiry = expiry;
    await user.save();

    await sendOptMail(email, otp);
    return res.status(200)
      .json({
        success: true,
        message: 'Check email and get OTP for reset password!'
      })
  } catch (error) {
    return res.status(500)
      .json({
        success: false,
        message: error.message
      })
  }
}

const verifyOTP = async (req, res) => {
  const { otp } = req.body;
  const email = req.params.email;

  /* 
OTP_EXPIRED
OTP_INVALID
OTP_ALREADY_USED
OTP_MAX_ATTEMPTS
  */

  if (!otp) {
    return res.status(400)
      .json({
        success: false,
        message: `OTP is required`
      })
  }
  try {
    const user = await UserModel.findOne({ email });
    if (!user) {
      return res.status(404).json({
        success: false,
        message: `User not Found!`
      })
    }
    if (!user.otp || !user.otpExpiry) {
      return res.status(400).json({
        success: false,
        errors: [
          {
            field: 'otp',
            message: "OTP not generated or already verified"
          }
        ],
        code: "OTP_ALREADY_USED"
      })
    }
    if (user.otpExpiry < new Date()) {
      return res.status(400).json({
        success: false,
        errors: [
          {
            field: 'otp',
            message: `OTP has expired. Please request a new one`
          }
        ],
        code: "OTP_EXPIRED"
      })
    }
    if (otp !== user.otp) {
      return res.status(400).json({
        success: false,
        errors: [
          {
            field: "otp",
            message: `Invalid OTP`
          }
        ],
        code: "OTP_INVALID"
      })
    }
    user.otp = null;
    user.otpExpiry = null;
    await user.save();

    return res.status(200).json({
      success: true,
      message: `OTP verified successfully`
    })

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || 'Internal server error'
    })
  }
}

const changePassword = async (req, res) => {
  const { newPassword, confirmPassword } = req.body;
  const email = req.params.email;

  // if (!newPassword || !confirmPassword) {
  //   return res.status(400).json({
  //     success: false,
  //     masage: 'All fields are required'
  //   })
  // }
  // if (newPassword !== confirmPassword) {
  //   return res.status(400).json({
  //     success: false,
  //     message: 'Password do not match'
  //   })
  // }

  try {
    const user = await UserModel.findOne({ email })
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      })
    }
    const hashedPassword = await bcrypt.hash(newPassword, 10)
    user.password = hashedPassword;
    await user.save();
    return res.status(200).json({
      success: true,
      message: "Password changed successfully"
    })
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Internal server error'
    })
  }
}

module.exports = {
  signUp,
  verificaton,
  login,
  logout,
  forgotPassword,
  verifyOTP,
  changePassword
}