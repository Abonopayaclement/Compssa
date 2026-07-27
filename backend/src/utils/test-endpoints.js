
const API_URL = 'http://localhost:5000/api';

async function runTests() {
  console.log('=== Starting Backend Integration Tests ===');

  let token = '';
  let sessionId = '';
  
  // 1. Authenticate as Course Rep
  try {
    console.log('\n[Test 1] Logging in as Course Rep (rep@kstu.edu.gh)...');
    const response = await fetch(`${API_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'rep@kstu.edu.gh',
        password: 'Password123'
      })
    });
    
    const data = await response.json();
    if (response.ok && data.status === 'success') {
      token = data.token;
      console.log('✓ Login Successful!');
    } else {
      console.error('✗ Login Failed:', data.message);
      process.exit(1);
    }
  } catch (error) {
    console.error('✗ Login Error:', error.message);
    process.exit(1);
  }

  const headers = {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${token}`
  };

  // 2. Fetch Assigned Courses
  try {
    console.log('\n[Test 2] Fetching Assigned Courses...');
    const response = await fetch(`${API_URL}/course-rep/courses`, { headers });
    const data = await response.json();
    if (response.ok && data.status === 'success') {
      console.log(`✓ Fetched ${data.data.length} assigned courses.`);
      console.log('Courses:', data.data.map(c => `${c.code}: ${c.title}`).join(', '));
    } else {
      console.error('✗ Fetch Courses Failed:', data.message);
    }
  } catch (error) {
    console.error('✗ Fetch Courses Error:', error.message);
  }

  // 3. Fetch Class Students
  try {
    console.log('\n[Test 3] Fetching Class Students...');
    const response = await fetch(`${API_URL}/course-rep/students`, { headers });
    const data = await response.json();
    if (response.ok && data.status === 'success') {
      console.log(`✓ Fetched ${data.data.length} class students.`);
      console.log('Students Sample:', data.data.slice(0, 3).map(s => `${s.name} (${s.id})`).join(', '));
    } else {
      console.error('✗ Fetch Students Failed:', data.message);
    }
  } catch (error) {
    console.error('✗ Fetch Students Error:', error.message);
  }

  // 4. Fetch Lecturers
  try {
    console.log('\n[Test 4] Fetching Assigned Lecturers...');
    const response = await fetch(`${API_URL}/course-rep/lecturers`, { headers });
    const data = await response.json();
    if (response.ok && data.status === 'success') {
      console.log(`✓ Fetched ${data.data.length} assigned lecturers.`);
      console.log('Lecturers:', data.data.map(l => `${l.name} (${l.course_code})`).join(', '));
    } else {
      console.error('✗ Fetch Lecturers Failed:', data.message);
    }
  } catch (error) {
    console.error('✗ Fetch Lecturers Error:', error.message);
  }

  // 5. Fetch Timetable
  try {
    console.log('\n[Test 5] Fetching Timetable...');
    const response = await fetch(`${API_URL}/course-rep/timetable`, { headers });
    const data = await response.json();
    if (response.ok && data.status === 'success') {
      console.log(`✓ Fetched ${data.data.length} timetable entries.`);
      console.log('Timetable Slots:', data.data.map(t => `${t.course_code} on ${t.day_of_week} at ${t.start_time}`).join(', '));
    } else {
      console.error('✗ Fetch Timetable Failed:', data.message);
    }
  } catch (error) {
    console.error('✗ Fetch Timetable Error:', error.message);
  }

  // 6. Generate Attendance Session
  try {
    console.log('\n[Test 6] Generating Attendance Session...');
    const startTime = new Date();
    const expiryTime = new Date(startTime.getTime() + 15 * 60 * 1000); // 15 mins expiry
    
    const response = await fetch(`${API_URL}/attendance/sessions`, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        courseCode: 'CS-301',
        lecturePeriod: 'Test Lecture - System Testing',
        startTime: startTime.toISOString(),
        expiryTime: expiryTime.toISOString()
      })
    });
    const data = await response.json();
    if (response.ok && data.status === 'success') {
      sessionId = data.data.id;
      console.log(`✓ Attendance Session Generated successfully! ID: ${sessionId}`);
    } else {
      console.error('✗ Generate Session Failed:', data.message);
    }
  } catch (error) {
    console.error('✗ Generate Session Error:', error.message);
  }

  // 7. Submit Attendance (First time - Success)
  try {
    console.log(`\n[Test 7] Submitting Attendance for student COMP-2026-001 (Session ${sessionId})...`);
    const response = await fetch(`${API_URL}/attendance/submit`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        indexNumber: 'COMP-2026-001',
        sessionId: sessionId
      })
    });
    const data = await response.json();
    if (response.ok && data.status === 'success') {
      console.log('✓ Attendance Submitted Successfully:', data.message);
    } else {
      console.error('✗ Attendance Submission Failed:', data.message);
    }
  } catch (error) {
    console.error('✗ Attendance Submission Error:', error.message);
  }

  // 8. Submit Attendance (Second time - Duplicate prevention check)
  try {
    console.log(`\n[Test 8] Re-submitting Attendance for student COMP-2026-001 (Session ${sessionId})...`);
    const response = await fetch(`${API_URL}/attendance/submit`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        indexNumber: 'COMP-2026-001',
        sessionId: sessionId
      })
    });
    const data = await response.json();
    if (response.status === 409) {
      console.log('✓ Duplicate submission successfully blocked! (HTTP 409 Conflict)');
      console.log('Message:', data.message);
    } else {
      console.error('✗ Duplicate Submission Check Failed. Expected HTTP 409, got:', response.status, data.message);
    }
  } catch (error) {
    console.error('✗ Duplicate Submission Check Error:', error.message);
  }

  // 9. Fetch Session Roster (Course Rep Roster View)
  try {
    console.log('\n[Test 9] Fetching Attendance Session Roster...');
    const response = await fetch(`${API_URL}/attendance/sessions/details/${sessionId}/roster`, { headers });
    const data = await response.json();
    if (response.ok && data.status === 'success') {
      console.log(`✓ Roster Fetched successfully. Present students: ${data.data.length}`);
      console.log('Roster List:', data.data.map(item => `${item.student_name} (${item.student_id})`).join(', '));
    } else {
      console.error('✗ Fetch Roster Failed:', data.message);
    }
  } catch (error) {
    console.error('✗ Fetch Roster Error:', error.message);
  }

  console.log('\n=== Backend Integration Tests Completed ===');
}

runTests();
