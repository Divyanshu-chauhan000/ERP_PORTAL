const dotenv = require('dotenv');
dotenv.config();


const errorHandler = (err , req ,res, next) =>{
  console.error(err);
  if (res.headersSent) return next(err);
  const status = err.code === 'ER_DUP_ENTRY' ? 409 :
    ['ER_NO_REFERENCED_ROW_2', 'ER_ROW_IS_REFERENCED_2'].includes(err.code) ? 400 : 500;
  res.status(status).json({
    message: status === 500 && process.env.NODE_ENV !== 'development'
      ? 'Something went wrong'
      : err.message || 'Something went wrong'
  });
}

module.exports = errorHandler;