const jwt = require('jsonwebtoken');
const SessionModel = require('../Models/sessionModel');

const ensureAuthenticated = async (req, res, next) => {
  const auth = req.headers['authorization'];
  if (!auth) {
    return res.status(403)
      .json({
        message: 'UnAutherized, JWT token is required',
        success: false
      })
  }

  const token = auth.split(' ')[1];
  if (!token) {
    return res.status(401)
      .json({
        message: 'Token missing',
        success: false
      })
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    const session = await SessionModel.findOne({ userId: decoded.id });
    if (!session) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized"
      });
    }

    req.user = decoded;
    next();
  } catch {
    return res.status(401).json({
      success: false,
      message: "Unauthorized"
    });
  }
}

module.exports = ensureAuthenticated