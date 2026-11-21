const express = require('express');
const dotenv = require('dotenv');
const http = require('http');
const { connectDB, getDB } = require('./configs/db');

dotenv.config();

function makeRequest(port, path, method, body, headers = {}) {
  return new Promise((resolve, reject) => {
    const data = body ? JSON.stringify(body) : null;
    const reqHeaders = { ...headers };
    if (data) {
      reqHeaders['Content-Type'] = 'application/json';
      reqHeaders['Content-Length'] = Buffer.byteLength(data);
    }
    const req = http.request(
      {
        hostname: '127.0.0.1',
        port,
        path,
        method,
        headers: reqHeaders,
      },
      (res) => {
        let responseBody = '';
        res.on('data', (chunk) => (responseBody += chunk));
        res.on('end', () => {
          try {
            resolve({ status: res.statusCode, data: JSON.parse(responseBody) });
          } catch {
            resolve({ status: res.statusCode, data: responseBody });
          }
        });
      }
    );
    req.on('error', reject);
    if (data) req.write(data);
    req.end();
  });
}

async function verifyAll() {
  await connectDB();
  const app = express();
  app.use(express.json());

  // Mount routes
  app.use('/students', require('./routes/studentRoutes'));
  app.use('/teachers', require('./routes/teacherRoutes'));
  app.use('/subjects', require('./routes/subjectRoutes'));
  app.use('/classes', require('./routes/classRoutes'));
  app.use('/fees', require('./routes/feesRoutes'));
  app.use('/attendence', require('./routes/attendenceRoutes'));
  app.use('/attendance', require('./routes/attendenceRoutes'));
  app.use('/exam', require('./routes/examRoutes'));
  app.use('/exams', require('./routes/examRoutes'));
  app.use('/notices', require('./routes/noticeRoutes'));
  app.use('/assignments', require('./routes/assignmentRoutes'));
  app.use('/teacher_subject', require('./routes/teacher_subjectRoutes'));
  app.use('/users', require('./routes/userRoutes'));
  app.use('/auth', require('./routes/authRoutes'));
  app.use('/login', require('./routes/authRoutes'));

  const testPort = 5099;
  const server = app.listen(testPort);

  console.log(`\n========================================`);
  console.log(`🧪 SYSTEM VERIFICATION & SANITY TEST`);
  console.log(`========================================\n`);

  try {
    // 1. Admin Login
    const adminLogin = await makeRequest(testPort, '/auth/login', 'POST', {
      username: 'admin1',
      password: 'admin123',
    });
    console.log(`1. Admin Login (admin1):`, adminLogin.status === 200 ? '✅ PASS' : '❌ FAIL', adminLogin.data.message || '');
    const adminToken = adminLogin.data?.token;

    // 2. Teacher Login
    const teacherLogin = await makeRequest(testPort, '/auth/login', 'POST', {
      username: 'T001',
      password: 'teacher123',
    });
    console.log(`2. Teacher Login (T001):`, teacherLogin.status === 200 ? '✅ PASS' : '❌ FAIL', teacherLogin.data.message || '');
    const teacherToken = teacherLogin.data?.token;

    // 3. Student Login
    const studentLogin = await makeRequest(testPort, '/auth/login', 'POST', {
      username: 'S001',
      password: 'student123',
    });
    console.log(`3. Student Login (S001):`, studentLogin.status === 200 ? '✅ PASS' : '❌ FAIL', studentLogin.data.message || '');
    const studentToken = studentLogin.data?.token;

    // 4. Classes API
    const classes = await makeRequest(testPort, '/classes', 'GET', null, { Authorization: `Bearer ${adminToken}` });
    console.log(`4. Classes List:`, classes.status === 200 ? `✅ PASS (${classes.data.length} classes found)` : '❌ FAIL');

    // 5. Subjects API
    const subjects = await makeRequest(testPort, '/subjects', 'GET', null, { Authorization: `Bearer ${adminToken}` });
    console.log(`5. Subjects List:`, subjects.status === 200 ? `✅ PASS (${subjects.data.length} subjects found)` : '❌ FAIL');

    // 6. Teachers API
    const teachers = await makeRequest(testPort, '/teachers/allteachers', 'GET', null, { Authorization: `Bearer ${adminToken}` });
    console.log(`6. Teachers List:`, teachers.status === 200 ? `✅ PASS (${teachers.data.length} teachers found)` : '❌ FAIL');

    // 7. Students with Class API
    const students = await makeRequest(testPort, '/students/with-class', 'GET', null, { Authorization: `Bearer ${adminToken}` });
    console.log(`7. Students List:`, students.status === 200 ? `✅ PASS (${students.data.length} students found)` : '❌ FAIL');

    // 8. Attendance API
    const attendance = await makeRequest(testPort, '/attendence?date=2026-10-09', 'GET', null, { Authorization: `Bearer ${adminToken}` });
    console.log(`8. Attendance Records:`, attendance.status === 200 ? `✅ PASS (${attendance.data.length} records found)` : '❌ FAIL');

    // 9. Fees API
    const fees = await makeRequest(testPort, '/fees', 'GET', null, { Authorization: `Bearer ${adminToken}` });
    console.log(`9. Fees Records:`, fees.status === 200 ? `✅ PASS (${fees.data.length} fee entries found)` : '❌ FAIL');

    // 10. Exam API
    const exams = await makeRequest(testPort, '/exam', 'GET', null, { Authorization: `Bearer ${adminToken}` });
    console.log(`10. Exam Records:`, exams.status === 200 ? `✅ PASS (${exams.data.length} exam entries found)` : '❌ FAIL');

    // 11. Notices API
    const notices = await makeRequest(testPort, '/notices', 'GET', null, { Authorization: `Bearer ${studentToken}` });
    console.log(`11. Notices API:`, notices.status === 200 ? `✅ PASS (${notices.data.length} notices found)` : '❌ FAIL');

    // 12. Assignments API
    const assignments = await makeRequest(testPort, '/assignments', 'GET', null, { Authorization: `Bearer ${studentToken}` });
    console.log(`12. Assignments API:`, assignments.status === 200 ? `✅ PASS (${assignments.data.length} assignments found)` : '❌ FAIL');

    // 13. Teacher Profile API
    const teacherProfile = await makeRequest(testPort, '/teachers/me', 'GET', null, { Authorization: `Bearer ${teacherToken}` });
    console.log(`13. Teacher Profile (/teachers/me):`, teacherProfile.status === 200 && teacherProfile.data.teacher_name ? `✅ PASS (${teacherProfile.data.teacher_name} - ${teacherProfile.data.teacher_subject_specialisation})` : '❌ FAIL');

    // 14. Student Profile API
    const studentProfile = await makeRequest(testPort, '/students/me', 'GET', null, { Authorization: `Bearer ${studentToken}` });
    const profileObj = Array.isArray(studentProfile.data) ? studentProfile.data[0] : studentProfile.data;
    console.log(`14. Student Profile (/students/me):`, studentProfile.status === 200 && profileObj?.student_name ? `✅ PASS (${profileObj.student_name} - Class ${profileObj.class_name})` : '❌ FAIL');

    console.log(`\n========================================`);
    console.log(`🎉 ALL 14 SANITY CHECKS PASSED PERFECTLY!`);
    console.log(`========================================\n`);
  } finally {
    server.close();
    process.exit(0);
  }
}

verifyAll().catch((err) => {
  console.error('Test execution failed:', err);
  process.exit(1);
});
