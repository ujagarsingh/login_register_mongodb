const products = require('../Controllers/ProductController');
const ensurAuthenticated = require('../Middlewares/Auth');

const router = require('express').Router();

router.get('/', ensurAuthenticated, products)

module.exports = router;