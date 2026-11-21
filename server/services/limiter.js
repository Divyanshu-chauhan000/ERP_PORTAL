const rateLimiter = require('express-rate-limit');

const limiter = rateLimiter({
  windowMs : 15 * 60 * 1000,
  max : process.env.NODE_ENV === 'production' ? 10 : 100,
  standardHeaders: true,
  legacyHeaders: false,
  message : {message : "Too many login attempts. Please try again later."}
})

module.exports = limiter;