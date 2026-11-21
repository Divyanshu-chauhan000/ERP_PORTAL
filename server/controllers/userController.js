const {getDB} = require('./../configs/db');
const bcrypt = require('bcryptjs');

const getAllusers = async (req, res , next) =>{
  try{
    const db = getDB();
    const [users] = await db.query("SELECT user_id, username, role, student_id, teacher_id FROM users ORDER BY username");
    res.json(users);
  }
  catch(error){
   next(error);
  }
}
const addusers = async (req, res , next) =>{
  try{
    const {username, password, role, student_id, teacher_id} = req.body;
    if(typeof username !== 'string' || !username.trim() || typeof password !== 'string' || password.length < 8 ||
      !['admin', 'student', 'teacher'].includes(role)){
      return res.status(400).json({message: "Username, role, and a password of at least 8 characters are required"});
    }
    if((role === 'student' && (!student_id || teacher_id)) ||
      (role === 'teacher' && (!teacher_id || student_id)) ||
      (role === 'admin' && (student_id || teacher_id))){
      return res.status(400).json({message: "The linked student/teacher ID must match the account role"});
    }
    const db = getDB();
    const hashpassword = await bcrypt.hash(password , 12);
    const query = "INSERT INTO users (username , password , role , student_id , teacher_id ) VALUES (?,?,?,?,?)";
    const [users] = await db.query(query , [username.trim() , hashpassword , role , student_id || null , teacher_id || null]);
    res.status(201).json({user_id: users.insertId});
  }
  catch(error){
   next(error);
  }
}

const updateusers = async (req, res , next) =>{
  try{
    const {username, password, role, student_id, teacher_id} = req.body;
    if(typeof username !== 'string' || !username.trim() || !['admin', 'student', 'teacher'].includes(role)){
      return res.status(400).json({message: "Username and a valid role are required"});
    }
    if(password !== undefined && (typeof password !== 'string' || password.length < 8)){
      return res.status(400).json({message: "Password must be at least 8 characters"});
    }
    if((role === 'student' && (!student_id || teacher_id)) ||
      (role === 'teacher' && (!teacher_id || student_id)) ||
      (role === 'admin' && (student_id || teacher_id))){
      return res.status(400).json({message: "The linked student/teacher ID must match the account role"});
    }
    const db = getDB();
    const values = [username.trim(), role, student_id || null, teacher_id || null];
    let query = "UPDATE users SET username = ? , role = ? , student_id = ? , teacher_id = ? WHERE user_id = ?";
    if(password){
      query = "UPDATE users SET username = ? , role = ? , student_id = ? , teacher_id = ? , password = ? WHERE user_id = ?";
      values.push(await bcrypt.hash(password, 12));
    }
    values.push(req.params.id);
    const [users] = await db.query(query, values);
    if(!users.affectedRows) return res.status(404).json({message: "User not found"});
    res.json(users);
  }
  catch(error){
   next(error);
  }
}


const deleteusers = async (req, res , next) =>{
  try{
    const db = getDB();
    if(Number(req.params.id) === Number(req.user.id)){
      return res.status(400).json({message: "You cannot delete the account currently in use"});
    }
    const query = "DELETE FROM users WHERE user_id = ?";
    const [users] = await db.query(query , [req.params.id]);
    if(!users.affectedRows) return res.status(404).json({message: "User not found"});
    res.json(users);
  }
  catch(error){
   next(error);
  }
}

module.exports = {
  getAllusers , addusers , updateusers , deleteusers
}