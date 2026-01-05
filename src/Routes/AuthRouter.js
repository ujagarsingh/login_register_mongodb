const { signUp, login, verificaton, logout, forgotPassword, verifyOTP, changePassword } = require('../Controllers/AuthController');
const ensureAuthenticated = require('../Middlewares/Auth');
const { signupValidation, loginValidation } = require('../Middlewares/AuthValidator');
const { validate } = require('../Middlewares/validate');
const { registerBodySchema, changePasswordSchema, emailParamSchema } = require('../validators/userValidate');

const router = require('express').Router();

// router.post('/signup', signupValidation, signUp);
router.post('/signup', validate({ body: registerBodySchema }), signUp);
router.post('/verify', verificaton);
router.post('/login', loginValidation, login)
router.post('/logout', ensureAuthenticated, logout);
router.post('/forgot-password', forgotPassword);
router.post('/verify-otp/:email', verifyOTP);
router.post('/change-password/:email', validate({ body: changePasswordSchema, params: emailParamSchema }), changePassword);

module.exports = router;