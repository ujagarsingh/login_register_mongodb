const products = async (req, res) => {
  try {
    console.log('--- Logged in user details ---', req.user);

    const productObj = [
      { name: 'Laptop', price: 45000 },
      { name: 'mobile', price: 50000 }
    ]
    return res.status(200)
      .json({
        message: 'Product list',
        success: true,
        data: productObj
      })
  }
  catch (error) {
    return res.status(500)
      .json({
        message: 'Internal server error',
        success: false
      })
  }
}

module.exports = products