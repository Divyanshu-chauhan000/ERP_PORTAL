const {getDB} = require('./../configs/db');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const dotenv = require('dotenv');
dotenv.config();


const login = async (req, res , next) =>{

  try{
  const {username, password} = req.body;
  if(typeof username !== 'string' || typeof password !== 'string' || !username.trim() || !password){
    return res.status(400).json({message : "Username and password are required"});
  }
  if(!process.env.JWT_SECRET){
    return res.status(500).json({message : "Authentication is not configured"});
  }
  const db = getDB();
  const query = "SELECT user_id, username, password, role, student_id, teacher_id FROM users WHERE username = ?";
  const [users] = await db.query(query , [username.trim()]);
  const user = users[0];

  if(!user || !(await bcrypt.compare(password, user.password))){
    return res.status(401).json({message : "Invalid username or password"});
  }
  const token = jwt.sign(
    {
      id : user.user_id,
      role : user.role,
      student_id : user.student_id,
      teacher_id : user.teacher_id
    },
    process.env.JWT_SECRET,
    {expiresIn : '7d'}
  );
  return res.status(200).json({message : "Login successful", token, username : user.username});
  }
 catch(error){
   next(error);
  }



}

module.exports = { login };