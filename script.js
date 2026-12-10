/* script.js - the LOGIC of the SkillBridge prototype.
   Sections:  1 Helpers | 2 Student data | 3 Core logic (skill match, eligibility)
              4 Login | 5 Student pages | 6 Academician | 7 Industry | 8 Start-up */


/* ============================================================
   1. HELPER FUNCTIONS (small tools used everywhere)
   ============================================================ */

// Shortcut: instead of typing document.getElementById("x") every time
function $(id) {
  return document.getElementById(id);
}

// Show a Bootstrap coloured message inside the element with this id
// type = "success", "danger", "warning" or "info"
function showMsg(id, type, text) {
  $(id).innerHTML = '<div class="alert alert-' + type + ' mb-2">' + text + '</div>';
}

// Today's date as text like "2026-12-08".
// dayOffset lets the "Next day" demo button pretend that days have passed.
function dayString(extraDays) {
  var d = new Date();
  d.setDate(d.getDate() + dayOffset + extraDays);
  return d.toISOString().slice(0, 10);
}

// Make one small dashboard card
function statCard(title, value, note) {
  return '<div class="col-md-4 col-sm-6"><div class="card stat-card h-100"><div class="card-body">' +
         '<div class="text-muted small">' + title + '</div>' +
         '<div class="stat-value">' + value + '</div>' +
         '<div class="small">' + note + '</div></div></div></div>';
}

// Make a Bootstrap progress bar
function progressBar(percent, colour) {
  return '<div class="progress mb-1"><div class="progress-bar bg-' + colour + '" style="width:' + percent + '%">' +
         percent + '%</div></div>';
}


/* ============================================================
   2. STUDENT DATA (saved in the browser using localStorage)
   ============================================================ */

var dayOffset = Number(localStorage.getItem("sb_offset")) || 0;   // days skipped in the demo
var currentRole = "";                                             // who is logged in
var student = loadStudent();                                      // the logged-in student's data

// An empty student (used the first time)
function newStudent() {
  return {
    name: "", degree: "", branch: "", goal: "", skills: [],
    assessmentDone: false, levels: {},            // levels = rating for each skill
    quizStreak: 0, lastQuizDay: "", quizTotal: 0, quizCorrect: 0,
    courses: {},                                  // progress % for each course skill
    passedTests: []                               // careers whose monthly test was passed
  };
}

function loadStudent() {
  var saved = localStorage.getItem("sb_student");
  if (saved) {
    return JSON.parse(saved);        // text -> object
  }
  return newStudent();
}

function saveStudent() {
  localStorage.setItem("sb_student", JSON.stringify(student));   // object -> text
}


/* ============================================================
   3. CORE LOGIC (same as the pseudocode in the slides)
   ============================================================ */

// Profile is complete only if name, degree, branch, goal and at least one skill exist
function profileComplete(s) {
  return s.name.trim() !== "" && s.degree !== "" && s.branch !== "" &&
         s.goal !== "" && s.skills.length > 0;
}

// Skill match: AnalyzeSkills(s, req)
function analyzeSkills(skills, goal) {
  // IF no skill selected -> error
  if (skills.length === 0) {
    return { error: "Select a skill" };
  }
  var required = CAREERS[goal].skills;
  var gap = [];
  for (var i = 0; i < required.length; i++) {
    if (skills.indexOf(required[i]) === -1) {      // -1 = not found in the student's skills
      gap.push(required[i]);
    }
  }
  var matched = required.length - gap.length;
  var match = Math.round(matched / required.length * 100);   // match % = matched / required * 100
  return { error: "", required: required, matched: matched, match: match, gap: gap };
}

// Overall course progress: average of the gap courses (100% if there is no gap)
function courseProgress(s) {
  if (s.courseProgress !== undefined) {
    return s.courseProgress;                       // demo students have it ready-made
  }
  if (s.goal === "" || s.skills.length === 0) {
    return 0;
  }
  var gap = analyzeSkills(s.skills, s.goal).gap;
  if (gap.length === 0) {
    return 100;
  }
  var total = 0;
  for (var i = 0; i < gap.length; i++) {
    total = total + (s.courses[gap[i]] || 0);
  }
  return Math.round(total / gap.length);
}

// Certification: CheckCertification(s) - the 4 requirements
function checkCertification(s) {
  var testPassed = s.goal !== "" && s.passedTests.indexOf(s.goal) !== -1;
  var requirements = [
    { label: "Profile complete", done: profileComplete(s) },
    { label: "Assessment completed", done: s.assessmentDone },
    { label: "Monthly test passed (70% or more)", done: testPassed },
    { label: "Course progress 75% or more", done: courseProgress(s) >= 75 }
  ];
  var met = 0;
  for (var i = 0; i < requirements.length; i++) {
    if (requirements[i].done) {
      met = met + 1;
    }
  }
  return {
    requirements: requirements,
    met: met,
    eligibility: met / 4 * 100,                    // eligibility = met / 4 * 100
    unlocked: met === 4                            // all 4 met -> UNLOCKED, else LOCKED
  };
}

// Quiz accuracy in percent
function accuracy(s) {
  if (s.quizTotal === 0) {
    return 0;
  }
  return Math.round(s.quizCorrect / s.quizTotal * 100);
}


/* ============================================================
   4. LOGIN & ROLE SELECTION
   ============================================================ */

$("loginBtn").addEventListener("click", function () {
  var role = document.querySelector('input[name="role"]:checked').value;   // which radio is ticked
  var user = $("username").value.trim();
  var pass = $("password").value;

  // Validation: username must not be empty and password must match
  if (user === "") {
    showMsg("loginMsg", "danger", "Please enter a username.");
    return;
  }
  if (pass !== DEMO_PASSWORD) {
    showMsg("loginMsg", "danger", "Wrong password. Use the demo password shown below.");
    return;
  }

  currentRole = role;
  $("loginMsg").innerHTML = "";
  $("loginPage").classList.add("d-none");      // hide login screen
  $("appPage").classList.remove("d-none");     // show the app
  $("roleBadge").textContent = role.toUpperCase() + ": " + user;

  // Show only the portal that belongs to this role
  $("studentPortal").classList.add("d-none");
  $("academicianPortal").classList.add("d-none");
  $("industryPortal").classList.add("d-none");

  if (role === "student") {
    $("studentPortal").classList.remove("d-none");
    showPage("dashboard");
  } else if (role === "academician") {
    $("academicianPortal").classList.remove("d-none");
    renderAcademician();
  } else {
    $("industryPortal").classList.remove("d-none");
    renderIndustry();
  }
});

// Pressing Enter in the username or password box also logs in
function loginOnEnter(event) {
  if (event.key === "Enter") {
    $("loginBtn").click();
  }
}
$("username").addEventListener("keydown", loginOnEnter);
$("password").addEventListener("keydown", loginOnEnter);

$("logoutBtn").addEventListener("click", function () {
  $("appPage").classList.add("d-none");
  $("loginPage").classList.remove("d-none");
  $("password").value = "";
});


/* ============================================================
   5. STUDENT PORTAL PAGES
   ============================================================ */

// Open one page and hide the others
function showPage(name) {
  var pages = document.querySelectorAll(".student-page");
  for (var i = 0; i < pages.length; i++) {
    pages[i].classList.add("d-none");
  }
  $("page-" + name).classList.remove("d-none");

  // Highlight the matching menu button
  var buttons = document.querySelectorAll("#studentMenu .nav-link");
  for (var j = 0; j < buttons.length; j++) {
    if (buttons[j].getAttribute("data-page") === name) {
      buttons[j].classList.add("active");
    } else {
      buttons[j].classList.remove("active");
    }
  }

  // Draw the content of that page
  if (name === "dashboard")   { renderDashboard(); }
  if (name === "profile")     { renderProfile(); }
  if (name === "assessment")  { renderAssessment(); }
  if (name === "analysis")    { renderAnalysis(); }
  if (name === "recommend")   { renderRecommend(); }
  if (name === "quiz")        { renderQuiz(); }
  if (name === "courses")     { renderCourses(); }
  if (name === "test")        { renderTest(); }
  if (name === "certificate") { renderCertificate(); }
}

// Make every menu button open its page when clicked
var menuButtons = document.querySelectorAll("#studentMenu .nav-link");
for (var m = 0; m < menuButtons.length; m++) {
  menuButtons[m].addEventListener("click", function () {
    showPage(this.getAttribute("data-page"));
  });
}

// A "please complete profile" message with a button (used by several pages)
function needProfileHtml(text) {
  return '<div class="alert alert-danger">' + text +
         '</div><button class="btn btn-success" onclick="showPage(\'profile\')">Go to Profile</button>';
}


/* ---------- 5.1 Dashboard ---------- */
function renderDashboard() {
  var cert = checkCertification(student);
  var html = '<h4>Welcome, ' + (student.name || "Student") + '!</h4>';

  if (!profileComplete(student)) {
    html += '<div class="alert alert-warning">Your profile is incomplete. Complete it to start.</div>';
  }

  html += '<div class="row g-3">';

  // Skill match card
  if (profileComplete(student)) {
    var a = analyzeSkills(student.skills, student.goal);
    html += statCard("Skill match", a.match + "%", "Goal: " + student.goal);
  } else {
    html += statCard("Skill match", "--", "Complete your profile");
  }

  html += statCard("Assessment", student.assessmentDone ? "Done" : "Pending", "Rate your skills");
  html += statCard("Quiz streak", student.quizStreak + " 🔥", "Accuracy: " + accuracy(student) + "%");
  html += statCard("Course progress", courseProgress(student) + "%", "Need 75% for certificate");
  html += statCard("Monthly test", cert.requirements[2].done ? "Passed" : "Pending", "Pass mark: 70%");
  html += statCard("Certificate", cert.unlocked ? "UNLOCKED" : "LOCKED", "Eligibility: " + cert.eligibility + "%");
  html += '</div>';

  $("page-dashboard").innerHTML = html;
}


/* ---------- 5.2 Profile (with validation) ---------- */
function fillSelect(id, list, firstText) {
  var html = '<option value="">' + firstText + '</option>';
  for (var i = 0; i < list.length; i++) {
    html += '<option>' + list[i] + '</option>';
  }
  $(id).innerHTML = html;
}

function renderProfile() {
  // Fill dropdowns
  fillSelect("pDegree", DEGREES, "-- Select degree --");
  fillSelect("pBranch", BRANCHES, "-- Select branch --");
  fillSelect("pGoal", Object.keys(CAREERS), "-- Select career goal --");   // Object.keys = list of names

  // Fill skill checkboxes
  var html = "";
  for (var i = 0; i < ALL_SKILLS.length; i++) {
    var checked = student.skills.indexOf(ALL_SKILLS[i]) !== -1 ? "checked" : "";
    html += '<div class="col-md-4"><div class="form-check">' +
            '<input class="form-check-input pskill" type="checkbox" id="ps' + i + '" value="' + ALL_SKILLS[i] + '" ' + checked + '>' +
            '<label class="form-check-label" for="ps' + i + '">' + ALL_SKILLS[i] + '</label></div></div>';
  }
  $("pSkills").innerHTML = html;

  // Show saved values
  $("pName").value = student.name;
  $("pDegree").value = student.degree;
  $("pBranch").value = student.branch;
  $("pGoal").value = student.goal;
  $("profileMsg").innerHTML = "";
}

$("saveProfileBtn").addEventListener("click", function () {
  // Read the skills that are ticked
  var chosen = [];
  var boxes = document.querySelectorAll(".pskill");
  for (var i = 0; i < boxes.length; i++) {
    if (boxes[i].checked) {
      chosen.push(boxes[i].value);
    }
  }

  // Validation: every required field must be filled
  var problems = [];
  if ($("pName").value.trim() === "") { problems.push("Name"); }
  if ($("pDegree").value === "")      { problems.push("Degree"); }
  if ($("pBranch").value === "")      { problems.push("Branch"); }
  if ($("pGoal").value === "")        { problems.push("Career goal"); }
  if (chosen.length === 0)            { problems.push("at least one Skill"); }

  if (problems.length > 0) {
    showMsg("profileMsg", "danger", "Please fill: " + problems.join(", ") + ".");
    return;
  }

  // If the goal or skills changed, old assessment and course progress no longer fit
  if (student.goal !== $("pGoal").value || student.skills.join() !== chosen.join()) {
    student.assessmentDone = false;
    student.levels = {};
    student.courses = {};
  }

  student.name = $("pName").value.trim();
  student.degree = $("pDegree").value;
  student.branch = $("pBranch").value;
  student.goal = $("pGoal").value;
  student.skills = chosen;
  saveStudent();
  showMsg("profileMsg", "success", "Profile saved! Now take the Assessment.");
});


/* ---------- 5.3 Assessment (rate each selected skill) ---------- */
function renderAssessment() {
  var box = $("page-assessment");
  var html = '<h4>Skill Assessment</h4>';

  // Error cases (test cases TC-02 and TC-05)
  if (student.name.trim() === "" || !profileComplete(student)) {
    if (student.skills.length === 0) {
      html += needProfileHtml("Error: no skills selected. The assessment cannot start.");
    } else {
      html += needProfileHtml("Error: please complete your profile (name, degree, branch, goal). The assessment cannot start.");
    }
    box.innerHTML = html;
    return;
  }

  html += '<p>Rate how well you know each skill you selected.</p><div class="card"><div class="card-body">';
  for (var i = 0; i < student.skills.length; i++) {
    var s = student.skills[i];
    var level = student.levels[s] || 1;
    html += '<div class="row mb-2"><div class="col-md-6">' + s + '</div><div class="col-md-6">' +
            '<select class="form-select level-select" data-skill="' + s + '">' +
            '<option value="1"' + (level == 1 ? " selected" : "") + '>1 - Beginner</option>' +
            '<option value="2"' + (level == 2 ? " selected" : "") + '>2 - Intermediate</option>' +
            '<option value="3"' + (level == 3 ? " selected" : "") + '>3 - Advanced</option>' +
            '</select></div></div>';
  }
  html += '<button class="btn btn-success mt-2" onclick="submitAssessment()">Submit Assessment</button>' +
          '<div id="assessMsg" class="mt-3"></div>';
  if (student.assessmentDone) {
    html += '<div class="alert alert-success mt-3">Assessment already completed ✔ (you can submit again to update).</div>';
  }
  html += '</div></div>';
  box.innerHTML = html;
}

function submitAssessment() {
  var selects = document.querySelectorAll(".level-select");
  var total = 0;
  for (var i = 0; i < selects.length; i++) {
    var level = Number(selects[i].value);
    student.levels[selects[i].getAttribute("data-skill")] = level;
    total = total + level;
  }
  student.assessmentDone = true;
  saveStudent();
  var average = (total / selects.length).toFixed(1);
  showMsg("assessMsg", "success", "Assessment completed! Your average level is " + average + " out of 3.");
}


/* ---------- 5.4 Skill Analysis ---------- */
function renderAnalysis() {
  var box = $("page-analysis");
  var html = '<h4>Skill Analysis</h4>';

  if (!profileComplete(student)) {
    box.innerHTML = html + needProfileHtml("Select a skill and complete your profile first.");
    return;
  }

  var a = analyzeSkills(student.skills, student.goal);
  html += '<div class="card"><div class="card-body">' +
          '<p>Career goal: <strong>' + student.goal + '</strong></p>' +
          '<p>Required skills: ' + a.required.join(", ") + '</p>' +
          '<h5>Skill match: ' + a.match + '%</h5>' + progressBar(a.match, a.match >= 60 ? "success" : "warning") +
          '<p class="mt-2">' + a.matched + ' of ' + a.required.length + ' required skills selected → ' +
          a.matched + ' / ' + a.required.length + ' × 100 = ' + a.match + '%</p>';

  if (a.gap.length === 0) {
    html += '<div class="alert alert-success">No skill gap. 🎉</div>';
  } else {
    html += '<div class="alert alert-warning"><strong>Skill gap:</strong> ' + a.gap.join(", ") + '</div>';
  }
  html += '<button class="btn btn-success" onclick="showPage(\'recommend\')">See Recommendations</button></div></div>';
  box.innerHTML = html;
}


/* ---------- 5.5 Recommendations (courses, jobs, internships) ---------- */
function renderRecommend() {
  var box = $("page-recommend");
  var html = '<h4>Recommendations</h4>';

  if (!profileComplete(student)) {
    box.innerHTML = html + needProfileHtml("Complete your profile to get recommendations.");
    return;
  }
  var a = analyzeSkills(student.skills, student.goal);

  // Courses for the skill gap
  html += '<div class="card mb-3"><div class="card-body"><h5>📚 Recommended courses</h5>';
  if (a.gap.length === 0) {
    html += '<p>No courses needed - you have all required skills.</p>';
  } else {
    html += '<p class="small text-muted">Click a course link to open the reference. Each click adds 25% to that course.</p>';
    for (var i = 0; i < a.gap.length; i++) {
      var p = student.courses[a.gap[i]] || 0;
      html += '<div class="border rounded p-2 mb-2">' +
              '<div class="d-flex justify-content-between align-items-center">' +
              '<div><strong>' + COURSES[a.gap[i]] + '</strong> <span class="text-muted">(for ' + a.gap[i] + ')</span></div>' +
              '<button class="btn btn-sm btn-outline-success" onclick="openCourseLink(' + i + ')">Open link ↗</button></div>' +
              progressBar(p, "success");
      if (p >= 100) {
        html += '<small class="text-success">Course completed ✔</small>';
      }
      html += '</div>';
    }
  }
  html += '</div></div>';

  // Other jobs that fit the skills (match 40% or more)
  html += '<div class="card mb-3"><div class="card-body"><h5>💼 Job suggestions for your skills</h5>';
  var jobs = [];
  var names = Object.keys(CAREERS);
  for (var j = 0; j < names.length; j++) {
    if (names[j] !== student.goal) {
      var m = analyzeSkills(student.skills, names[j]).match;
      if (m >= 40) {
        jobs.push({ name: names[j], match: m });
      }
    }
  }
  if (jobs.length === 0) {
    html += '<p>No other job matches 40% or more yet. Add more skills!</p>';
  } else {
    for (var k = 0; k < jobs.length; k++) {
      html += '<div>' + jobs[k].name + ' - ' + jobs[k].match + '% match</div>';
    }
  }
  html += '</div></div>';

  // Internships for the career goal
  html += '<div class="card"><div class="card-body"><h5>🏥 Internship suggestions for ' + student.goal + '</h5><ul>';
  var list = CAREERS[student.goal].internships;
  for (var n = 0; n < list.length; n++) {
    html += '<li>' + list[n] + '</li>';
  }
  html += '</ul><p class="small text-muted mb-0">Demo data only - no live company links in this prototype.</p></div></div>';

  box.innerHTML = html;
}


// Open the course link in a new tab and add 25% to that course (never above 100)
function openCourseLink(i) {
  var gap = analyzeSkills(student.skills, student.goal).gap;
  var skill = gap[i];
  window.open(COURSE_LINKS[skill], "_blank");           // open the reference link
  var p = student.courses[skill] || 0;
  student.courses[skill] = Math.min(100, p + 25);       // +25%, max 100
  saveStudent();
  renderRecommend();                                    // redraw so the bar updates
}


/* ---------- 5.6 Daily Quiz & Streak ---------- */
var todaysQuestions = [];     // the 3 questions chosen for the current quiz

function renderQuiz() {
  var box = $("page-quiz");
  var html = '<h4>Daily Quiz &amp; Streak</h4>' +
             '<div class="row g-3 mb-3">' +
             statCard("Streak", student.quizStreak + " 🔥", "days in a row") +
             statCard("Accuracy", accuracy(student) + "%", student.quizCorrect + " of " + student.quizTotal + " correct") +
             '</div>';

  // Already done today?
  if (student.lastQuizDay === dayString(0)) {
    html += '<div class="alert alert-success">You finished today\'s quiz ✔ Come back tomorrow to keep your streak!</div>' +
            '<button class="btn btn-outline-secondary btn-sm" onclick="nextDay()">Demo: skip to next day</button>';
    box.innerHTML = html;
    return;
  }

  // Pick 3 different random questions
  todaysQuestions = [];
  var pool = DAILY_QUESTIONS.slice();                 // copy of the list
  for (var i = 0; i < 3; i++) {
    var index = Math.floor(Math.random() * pool.length);
    todaysQuestions.push(pool[index]);
    pool.splice(index, 1);                            // remove so it is not picked twice
  }

  html += '<div class="card"><div class="card-body">' + questionsHtml(todaysQuestions, "dq") +
          '<button class="btn btn-success" onclick="submitQuiz()">Submit Quiz</button>' +
          '<div id="quizMsg" class="mt-3"></div></div></div>';
  box.innerHTML = html;
}

// Make the HTML for a list of multiple-choice questions (used by quiz and monthly test)
function questionsHtml(questions, prefix) {
  var html = "";
  for (var i = 0; i < questions.length; i++) {
    html += '<p class="fw-bold mb-1">' + (i + 1) + '. ' + questions[i].q + '</p>';
    for (var j = 0; j < questions[i].options.length; j++) {
      html += '<div class="form-check"><input class="form-check-input" type="radio" name="' + prefix + i +
              '" id="' + prefix + i + '_' + j + '" value="' + j + '">' +
              '<label class="form-check-label" for="' + prefix + i + '_' + j + '">' + questions[i].options[j] + '</label></div>';
    }
    html += '<div class="mb-3"></div>';
  }
  return html;
}

// Count correct answers. Returns -1 if some question is not answered.
function countCorrect(questions, prefix) {
  var correct = 0;
  for (var i = 0; i < questions.length; i++) {
    var picked = document.querySelector('input[name="' + prefix + i + '"]:checked');
    if (picked === null) {
      return -1;
    }
    if (Number(picked.value) === questions[i].answer) {
      correct = correct + 1;
    }
  }
  return correct;
}

function submitQuiz() {
  var correct = countCorrect(todaysQuestions, "dq");
  if (correct === -1) {
    showMsg("quizMsg", "danger", "Please answer all questions.");
    return;
  }
  // Streak: yesterday done -> +1, otherwise start again from 1
  if (student.lastQuizDay === dayString(-1)) {
    student.quizStreak = student.quizStreak + 1;
  } else {
    student.quizStreak = 1;
  }
  student.lastQuizDay = dayString(0);
  student.quizTotal = student.quizTotal + todaysQuestions.length;
  student.quizCorrect = student.quizCorrect + correct;
  saveStudent();
  renderQuiz();
  $("page-quiz").insertAdjacentHTML("afterbegin",
    '<div class="alert alert-info">You scored ' + correct + ' / ' + todaysQuestions.length + '. Streak is now ' + student.quizStreak + ' 🔥</div>');
}

// Demo helper: pretend one day has passed (so streak can be tested)
function nextDay() {
  dayOffset = dayOffset + 1;
  localStorage.setItem("sb_offset", dayOffset);
  renderQuiz();
}


/* ---------- 5.7 Course Progress ---------- */
function renderCourses() {
  var box = $("page-courses");
  var html = '<h4>Course Progress</h4>';

  if (!profileComplete(student)) {
    box.innerHTML = html + needProfileHtml("Complete your profile to see your courses.");
    return;
  }
  var gap = analyzeSkills(student.skills, student.goal).gap;
  var overall = courseProgress(student);

  html += '<div class="card mb-3"><div class="card-body"><strong>Overall progress: ' + overall + '%</strong>' +
          progressBar(overall, overall >= 75 ? "success" : "warning") +
          '<small>You need 75% or more for the certificate.</small></div></div>';

  if (gap.length === 0) {
    html += '<div class="alert alert-success">No courses needed - you have no skill gap.</div>';
  }
  for (var i = 0; i < gap.length; i++) {
    var p = student.courses[gap[i]] || 0;
    html += '<div class="card mb-2"><div class="card-body">' +
            '<div class="d-flex justify-content-between"><strong>' + COURSES[gap[i]] + '</strong>' +
            '<button class="btn btn-sm btn-success" ' + (p >= 100 ? "disabled" : "") +
            ' onclick="studyCourse(' + i + ')">Study +25%</button></div>' +
            progressBar(p, "success") + '</div></div>';
  }
  box.innerHTML = html;
}

function studyCourse(i) {
  var gap = analyzeSkills(student.skills, student.goal).gap;
  var skill = gap[i];
  var p = student.courses[skill] || 0;
  student.courses[skill] = Math.min(100, p + 25);      // Math.min makes sure it never goes above 100
  saveStudent();
  renderCourses();
}


/* ---------- 5.8 Monthly Test ---------- */
var testQuestions = [];
var testCareer = "";

function renderTest() {
  var box = $("page-test");
  var html = '<h4>Monthly Test</h4>';

  if (!profileComplete(student)) {
    box.innerHTML = html + needProfileHtml("Complete your profile to take the monthly test.");
    return;
  }

  var passedGoal = student.passedTests.indexOf(student.goal) !== -1;

  // Before passing: only the career-goal test. After passing: any other skill test too.
  html += '<p>Score <strong>70% or more</strong> to pass and earn a certificate.</p>' +
          '<label class="form-label">Choose test</label><select id="testSelect" class="form-select mb-3" onchange="loadTest()">';
  var names = Object.keys(CAREERS);
  for (var i = 0; i < names.length; i++) {
    if (names[i] === student.goal || passedGoal) {
      var done = student.passedTests.indexOf(names[i]) !== -1 ? " ✔ passed" : "";
      html += '<option value="' + names[i] + '">' + names[i] + done + '</option>';
    }
  }
  html += '</select>';
  if (!passedGoal) {
    html += '<p class="small text-muted">Pass your career-goal test to unlock tests in other skills.</p>';
  }
  html += '<div id="testArea"></div>';
  box.innerHTML = html;
  loadTest();
}

function loadTest() {
  testCareer = $("testSelect").value;
  testQuestions = CAREERS[testCareer].test;
  $("testArea").innerHTML = '<div class="card"><div class="card-body">' + questionsHtml(testQuestions, "mt") +
    '<button class="btn btn-success" onclick="submitTest()">Submit Test</button>' +
    '<div id="testMsg" class="mt-3"></div></div></div>';
}

function submitTest() {
  var correct = countCorrect(testQuestions, "mt");
  if (correct === -1) {
    showMsg("testMsg", "danger", "Please answer all questions.");
    return;
  }
  var score = correct / testQuestions.length * 100;
  if (score >= 70) {
    if (student.passedTests.indexOf(testCareer) === -1) {
      student.passedTests.push(testCareer);
    }
    saveStudent();
    showMsg("testMsg", "success", "Score: " + score + "% - <strong>Passed!</strong> Check the Certification page. " +
            "Expert contacts are now unlocked.");
  } else {
    showMsg("testMsg", "danger", "Score: " + score + "% - Not passed. You need 70%. Try again!");
  }
}


/* ---------- 5.9 Certification ---------- */
function renderCertificate() {
  var box = $("page-certificate");
  var html = '<h4>Certification</h4>';

  // IF profile incomplete -> "Complete profile"
  if (!profileComplete(student)) {
    box.innerHTML = html + needProfileHtml("Complete profile to check certification.");
    return;
  }

  var cert = checkCertification(student);
  var colour = cert.unlocked ? "success" : "danger";

  html += '<div class="card mb-3"><div class="card-body"><h5>Requirements</h5><ul class="list-group mb-3">';
  for (var i = 0; i < cert.requirements.length; i++) {
    var r = cert.requirements[i];
    html += '<li class="list-group-item d-flex justify-content-between">' + r.label +
            '<span class="badge bg-' + (r.done ? "success" : "secondary") + '">' + (r.done ? "Done" : "Pending") + '</span></li>';
  }
  html += '</ul><strong>Eligibility: ' + cert.eligibility + '% (' + cert.met + ' of 4)</strong>' +
          progressBar(cert.eligibility, colour) +
          '<span class="badge bg-' + colour + ' fs-6">' + (cert.unlocked ? "UNLOCKED" : "LOCKED") + '</span></div></div>';

  // If unlocked, show the certificate
  if (cert.unlocked) {
    html += '<div class="certificate-box mb-3"><h3 class="text-success">Certificate of Achievement</h3>' +
            '<p>This is to certify that</p><h2>' + student.name + '</h2>' +
            '<p>(' + student.degree + ', ' + student.branch + ')</p>' +
            '<p>has passed the monthly test for</p><h4>' + student.goal + '</h4>' +
            '<p class="mb-0">Issued by AYUSH SkillBridge · ' + dayString(0) + '</p></div>' +
            '<button class="btn btn-success mb-3" onclick="window.print()">Print / Save as PDF</button>';

    // More certificates from other skill tests
    var more = [];
    for (var j = 0; j < student.passedTests.length; j++) {
      if (student.passedTests[j] !== student.goal) {
        more.push(student.passedTests[j]);
      }
    }
    if (more.length > 0) {
      html += '<div class="alert alert-info"><strong>More certificates:</strong> ' + more.join(", ") + '</div>';
    }
  }

  // Expert contacts unlock after passing the test
  if (cert.requirements[2].done) {
    html += '<div class="alert alert-success"><strong>Expert contact unlocked:</strong> ' + CAREERS[student.goal].expert + '</div>';
  }
  box.innerHTML = html;
}


/* ============================================================
   6. ACADEMICIAN DASHBOARD
   ============================================================ */

// All students = demo students + the real logged-in student (if profile is complete)
function allStudents() {
  var list = DEMO_STUDENTS.slice();
  if (profileComplete(student)) {
    list.push(student);
  }
  return list;
}

function renderAcademician() {
  var list = allStudents();
  var totalMatch = 0, certified = 0;
  var gapCount = {};                       // how many students miss each skill

  var rows = "";
  for (var i = 0; i < list.length; i++) {
    var s = list[i];
    var a = analyzeSkills(s.skills, s.goal);
    var cert = checkCertification(s);
    totalMatch = totalMatch + a.match;
    if (cert.unlocked) { certified = certified + 1; }
    for (var g = 0; g < a.gap.length; g++) {
      gapCount[a.gap[g]] = (gapCount[a.gap[g]] || 0) + 1;
    }
    rows += '<tr><td>' + s.name + (s === student ? " <span class='badge bg-info'>You</span>" : "") + '</td>' +
            '<td>' + s.branch + '</td><td>' + s.goal + '</td>' +
            '<td>' + a.match + '%</td><td>' + courseProgress(s) + '%</td>' +
            '<td>' + s.quizStreak + '🔥</td>' +
            '<td><span class="badge bg-' + (cert.unlocked ? "success" : "secondary") + '">' +
            (cert.unlocked ? "Certified" : cert.eligibility + "%") + '</span></td></tr>';
  }

  var html = '<h4>Academician Dashboard</h4><div class="row g-3 mb-3">' +
             statCard("Students", list.length, "in this portal") +
             statCard("Average skill match", Math.round(totalMatch / list.length) + "%", "across all students") +
             statCard("Certified students", certified, "all 4 requirements met") + '</div>';

  // Skill gaps: biggest first
  html += '<div class="card card-body mb-3"><h5>Common skill gaps</h5>';
  var gapNames = Object.keys(gapCount);
  gapNames.sort(function (x, y) { return gapCount[y] - gapCount[x]; });    // sort big -> small
  for (var k = 0; k < gapNames.length; k++) {
    var percent = Math.round(gapCount[gapNames[k]] / list.length * 100);
    html += '<div class="small">' + gapNames[k] + ' - missing in ' + gapCount[gapNames[k]] + ' students</div>' +
            progressBar(percent, "warning");
  }
  html += '</div>';

  html += '<h5>Student progress</h5><div class="table-responsive"><table class="table table-striped table-bordered">' +
          '<thead class="table-dark"><tr><th>Student</th><th>Branch</th><th>Career goal</th><th>Skill match</th>' +
          '<th>Course progress</th><th>Streak</th><th>Certificate</th></tr></thead><tbody>' + rows + '</tbody></table></div>';

  $("academicianPortal").innerHTML = html;
}


/* ============================================================
   7. INDUSTRY DASHBOARD
   ============================================================ */

var industryReady = false;

function renderIndustry() {
  var list = allStudents();

  // Fill the skill filter only once
  if (!industryReady) {
    fillSelect("fSkill", ALL_SKILLS, "Any skill");
    $("fSkill").onchange = renderIndustry;     // re-draw when a filter changes
    $("fMatch").onchange = renderIndustry;
    $("fCert").onchange = renderIndustry;
    industryReady = true;
  }

  // Skill trends: how many students have each skill
  var trends = "";
  for (var i = 0; i < ALL_SKILLS.length; i++) {
    var count = 0;
    for (var j = 0; j < list.length; j++) {
      if (list[j].skills.indexOf(ALL_SKILLS[i]) !== -1) { count = count + 1; }
    }
    var percent = Math.round(count / list.length * 100);
    trends += '<div class="small">' + ALL_SKILLS[i] + ' - ' + count + ' students</div>' + progressBar(percent, "primary");
  }
  $("industryTrends").innerHTML = trends;

  // Candidates, using the filters
  var skillFilter = $("fSkill").value;
  var minMatch = Number($("fMatch").value);
  var certOnly = $("fCert").checked;
  var rows = "";
  var shown = 0;
  for (var k = 0; k < list.length; k++) {
    var s = list[k];
    var match = analyzeSkills(s.skills, s.goal).match;
    var cert = checkCertification(s);
    if (skillFilter !== "" && s.skills.indexOf(skillFilter) === -1) { continue; }   // skip this student
    if (match < minMatch) { continue; }
    if (certOnly && !cert.unlocked) { continue; }
    shown = shown + 1;
    rows += '<tr><td>' + s.name + '</td><td>' + s.degree + '</td><td>' + s.goal + '</td><td>' + s.skills.join(", ") + '</td>' +
            '<td>' + match + '%</td><td>' + s.quizStreak + '🔥 / ' + accuracy(s) + '%</td>' +
            '<td>' + (cert.unlocked ? '<span class="badge bg-success">Certified</span>' : '<span class="badge bg-secondary">No</span>') + '</td>' +
            '<td><button class="btn btn-sm btn-outline-success" onclick="connectStudent(\'' + s.name + '\')">Connect</button></td></tr>';
  }

  if (shown === 0) {
    $("industryTable").innerHTML = '<div class="alert alert-warning">No candidates match these filters.</div>';
  } else {
    $("industryTable").innerHTML = '<table class="table table-striped table-bordered"><thead class="table-dark"><tr>' +
      '<th>Name</th><th>Degree</th><th>Career goal</th><th>Skills</th><th>Skill match</th><th>Streak / Accuracy</th>' +
      '<th>Certificate</th><th></th></tr></thead><tbody>' + rows + '</tbody></table>';
  }
}

function connectStudent(name) {
  showMsg("industryMsg", "info", "Connection request sent to " + name + " (demo only - no real messages are sent).");
}


/* ============================================================
   8. START-UP: nothing to do - the login screen is shown first
   ============================================================ */
