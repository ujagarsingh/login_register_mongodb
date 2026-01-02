const jwt = require('jsonwebtoken')

const ensurAuthenticated = async (req, res, next) => {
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
    const decodedUser = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decodedUser;
    next();
  }
  catch (error) {
    res.status(500)
      .json({
        message: "UnAutherized, JWT token wrong or expired!",
        success: false
      })
  }
}

module.exports = ensurAuthenticated