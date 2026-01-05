const products = require('../Controllers/ProductController');
const ensureAuthenticated = require('../Middlewares/Auth');

const router = require('express').Router();

router.get('/', ensureAuthenticated, products)

module.exports = router;