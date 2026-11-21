const {getDB} = require('./../configs/db');

const getallsubjects = async (req, res , next) =>{
  try{
    const db = getDB();
    const query = "SELECT * FROM subjects ORDER BY subject_name";

    const [subjects] = await db.query(query);
    res.json(subjects);
  }
  catch(error){
   next(error);
  }
}

const addsubject = async (req, res , next) =>{
  try{
    const db = getDB();
    const query = "INSERT INTO subjects (subject_name) VALUES (?)";
    
    const[subjects] = await db.query(query ,[ req.body.subject_name]);
    res.status(201).json(subjects);
  }
catch(error){
   next(error);
  }
}

const updatesubject = async (req, res , next) =>{
  try{
    const db = getDB();
    const query = "UPDATE subjects SET subject_name = ? WHERE subject_id = ?";
    
    const [subjects ] = await db.query(query , [req.body.subject_name , req.params.id]);
    if(!subjects.affectedRows) return res.status(404).json({message: "Subject not found"});
    res.json(subjects);
  }
 catch(error){
   next(error);
  }
}

const deletesubject = async (req, res , next) =>{
  try{
    const db = getDB();

    const query =  "DELETE FROM subjects WHERE subject_id = ?";
    
    const [subjects] = await db.query(query , [req.params.id]);
    if(!subjects.affectedRows) return res.status(404).json({message: "Subject not found"});
    res.json(subjects);
  }
 catch(error){
   next(error);
  }
}

module.exports = {
  getallsubjects ,
  addsubject,
  updatesubject,
  deletesubject
}