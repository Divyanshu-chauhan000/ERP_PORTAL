const jwt = require('jsonwebtoken');
const dotenv = require('dotenv');
dotenv.config();

const verifyToken = (req, res , next) =>{
  const authHeader = req.headers.authorization;
  if(!authHeader || !authHeader.startsWith('Bearer ')){
    return res.status(401).json({message : "No token provided"});
  }
  
  try{
   if(!process.env.JWT_SECRET){
     return res.status(500).json({message : "Authentication is not configured"});
   }
   const decoded = jwt.verify(authHeader.slice(7), process.env.JWT_SECRET);
   if(!decoded.id || !['admin', 'teacher', 'student'].includes(decoded.role)){
     return res.status(401).json({message : "Invalid or expired token"});
   }
   req.user = decoded;
   next();
  }
  catch(error){
    return res.status(401).json({message : "Invalid or expired token"});
  }
}

module.exports = {verifyToken}