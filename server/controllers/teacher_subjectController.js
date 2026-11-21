const {getDB} = require('./../configs/db');

const getTeacher_subject = async ( req, res , next) =>{
  try{
    const db = getDB();
    const [teacher_subject] = await db.query("SELECT * FROM teacher_subjects");
    res.json(teacher_subject);
  }
  catch(error){
   next(error);
  }
}

const addTeacher_subject = async (req, res , next) =>{
  try{
    const db = getDB();
    const query = "INSERT INTO teacher_subjects (teacher_id , subject_id ) VALUES (?,?)";
    const [teacher_subject] = await db.query(query , [req.body.teacher_id , req.body.subject_id]);
    res.status(201).json(teacher_subject);
  }
  catch(error){
   next(error);
  }
}

const updateTeacher_subject = async (req, res , next) =>{
  try{
    const db = getDB();
    const query = "UPDATE teacher_subjects SET teacher_id = ? , subject_id = ? WHERE teacher_subject_id = ?";

    const [teacher_subject] = await db.query(query , [req.body.teacher_id , req.body.subject_id , req.params.id]);
    if(!teacher_subject.affectedRows) return res.status(404).json({message: "Teacher-subject assignment not found"});
    res.json(teacher_subject);
  }
  catch(error){
   next(error);
  }
}

const deleteTeacher_subject = async (req, res , next) =>{
  try{
    const db = getDB();
    query = "DELETE FROM teacher_subjects WHERE teacher_subject_id = ? ";
    const [teacher_subject] = await db.query(query , [req.params.id]);
    res.json(teacher_subject);
  }
 catch(error){
   next(error);
  }
}

module.exports = {
  getTeacher_subject , addTeacher_subject , updateTeacher_subject , deleteTeacher_subject
}