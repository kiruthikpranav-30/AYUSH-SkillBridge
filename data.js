/* data.js - the FIXED information used by the portal (like a tiny database).
   Arrays [ ] hold lists. Objects { } hold named values. */

// Password that works for every demo user (no real accounts - see "Scope: Out")
var DEMO_PASSWORD = "skill123";

// Options for the profile form
var DEGREES = ["BAMS (Ayurveda)", "BUMS (Unani)", "BHMS (Homeopathy)", "BSMS (Siddha)", "BNYS (Naturopathy & Yoga)"];
var BRANCHES = ["Kayachikitsa", "Panchakarma", "Dravyaguna", "Swasthavritta", "Yoga & Naturopathy", "Public Health"];

// All skills a student can pick
var ALL_SKILLS = [
  "Herbal Medicine", "Panchakarma", "Diagnosis (Nadi Pariksha)", "Patient Counselling",
  "Nutrition & Diet", "Yoga & Naturopathy", "Communication", "Digital Health Tools",
  "Research Methods", "Quality Control", "Pharmacology", "Data Analysis"
];

// One course for every skill (shown when the student has a skill gap)
var COURSES = {
  "Herbal Medicine": "Foundations of Herbal Medicine",
  "Panchakarma": "Panchakarma Procedures Basics",
  "Diagnosis (Nadi Pariksha)": "Pulse and Clinical Diagnosis",
  "Patient Counselling": "Patient Counselling Skills",
  "Nutrition & Diet": "Ahara: Diet and Nutrition",
  "Yoga & Naturopathy": "Yoga and Naturopathy Practice",
  "Communication": "Professional Communication",
  "Digital Health Tools": "Digital Health Tools and Telemedicine",
  "Research Methods": "Research Methods for AYUSH",
  "Quality Control": "Quality Control of Herbal Products",
  "Pharmacology": "Dravyaguna and Pharmacology",
  "Data Analysis": "Data Analysis with Spreadsheets"
};

// One real reference link for every course (opens in a new tab from the Recommendations page)
var COURSE_LINKS = {
  "Herbal Medicine": "https://www.nccih.nih.gov/health/herbsataglance",
  "Panchakarma": "https://en.wikipedia.org/wiki/Panchakarma",
  "Diagnosis (Nadi Pariksha)": "https://en.wikipedia.org/wiki/Pulse_diagnosis",
  "Patient Counselling": "https://en.wikipedia.org/wiki/Patient_education",
  "Nutrition & Diet": "https://www.who.int/health-topics/nutrition",
  "Yoga & Naturopathy": "https://yoga.ayush.gov.in",
  "Communication": "https://swayam.gov.in",
  "Digital Health Tools": "https://www.who.int/health-topics/digital-health",
  "Research Methods": "https://nptel.ac.in",
  "Quality Control": "https://en.wikipedia.org/wiki/Quality_control",
  "Pharmacology": "https://en.wikipedia.org/wiki/Pharmacology",
  "Data Analysis": "https://support.microsoft.com/en-us/excel"
};

// Careers: required skills, internships, an expert contact and 5 monthly-test questions.
// In each question, "answer" is the position (0,1,2,3) of the correct option.
var CAREERS = {
  "Ayurveda Clinical Practitioner": {
    skills: ["Herbal Medicine", "Panchakarma", "Diagnosis (Nadi Pariksha)", "Patient Counselling", "Nutrition & Diet"],
    internships: ["Demo Ayurveda Hospital - Clinical Intern", "Demo Kayachikitsa Clinic - Trainee"],
    expert: "Dr. Meera Nair, Senior Vaidya (demo contact)",
    test: [
      { q: "How many doshas are there in Ayurveda?", options: ["2", "3", "4", "5"], answer: 1 },
      { q: "Which of these are the three doshas?", options: ["Vata, Pitta, Kapha", "Sattva, Rajas, Tamas", "Agni, Vayu, Jala", "Rasa, Rakta, Mamsa"], answer: 0 },
      { q: "Panchakarma has how many main cleansing procedures?", options: ["3", "4", "5", "7"], answer: 2 },
      { q: "Nadi Pariksha is the examination of the:", options: ["Eyes", "Pulse", "Tongue", "Skin"], answer: 1 },
      { q: "In Ayurveda, 'Ahara' means:", options: ["Exercise", "Sleep", "Diet / food", "Medicine"], answer: 2 }
    ]
  },
  "Wellness & Yoga Consultant": {
    skills: ["Yoga & Naturopathy", "Nutrition & Diet", "Patient Counselling", "Communication", "Digital Health Tools"],
    internships: ["Demo Wellness Centre - Yoga Intern", "Demo Naturopathy Hospital - Trainee"],
    expert: "Mr. Arjun Rao, Yoga Therapist (demo contact)",
    test: [
      { q: "'Asana' in yoga means:", options: ["Breathing", "Posture", "Meditation", "Diet"], answer: 1 },
      { q: "Pranayama is:", options: ["Breath control", "A diet plan", "A herb", "A massage"], answer: 0 },
      { q: "International Day of Yoga is observed on:", options: ["21 March", "21 June", "21 September", "21 December"], answer: 1 },
      { q: "A basic idea of naturopathy is that:", options: ["Only medicines heal", "The body can heal itself", "Diet does not matter", "Rest is harmful"], answer: 1 },
      { q: "The Yoga Sutras are credited to:", options: ["Patanjali", "Charaka", "Sushruta", "Vagbhata"], answer: 0 }
    ]
  },
  "Herbal Product Researcher": {
    skills: ["Herbal Medicine", "Research Methods", "Quality Control", "Pharmacology", "Data Analysis"],
    internships: ["Demo Herbal Research Lab - Research Intern", "Demo Pharma Unit - QC Trainee"],
    expert: "Dr. Kavitha Iyer, Herbal Scientist (demo contact)",
    test: [
      { q: "Another name for Withania somnifera is:", options: ["Tulsi", "Ashwagandha", "Neem", "Brahmi"], answer: 1 },
      { q: "The main active compound in turmeric is:", options: ["Curcumin", "Caffeine", "Menthol", "Nicotine"], answer: 0 },
      { q: "A control group in an experiment is the group that:", options: ["Gets the new treatment", "Does not get the treatment", "Is the largest", "Is chosen last"], answer: 1 },
      { q: "Quality control of herbal products ensures:", options: ["Higher price", "Safety, purity and consistency", "Bright colour", "Longer names"], answer: 1 },
      { q: "Tulsi belongs to the genus:", options: ["Ocimum", "Aloe", "Mentha", "Curcuma"], answer: 0 }
    ]
  },
  "Digital Health Specialist": {
    skills: ["Digital Health Tools", "Data Analysis", "Communication", "Research Methods", "Patient Counselling"],
    internships: ["Demo Health-Tech Startup - Intern", "Demo Telemedicine Platform - Trainee"],
    expert: "Ms. Priya Menon, Health-Tech Lead (demo contact)",
    test: [
      { q: "EHR stands for:", options: ["Easy Health Report", "Electronic Health Record", "Emergency Hospital Room", "External Heart Rate"], answer: 1 },
      { q: "Telemedicine means:", options: ["Medicine on TV", "Remote consultation using technology", "A new tablet", "A medical shop"], answer: 1 },
      { q: "Why must patient data be protected?", options: ["For privacy", "To make it slower", "For decoration", "No reason"], answer: 0 },
      { q: "Which chart is best to compare categories?", options: ["Bar chart", "Map", "Photograph", "Timeline of one point"], answer: 0 },
      { q: "A website starting with HTTPS is:", options: ["Slower", "Secure (encrypted)", "Free", "Offline"], answer: 1 }
    ]
  }
};

// General questions for the Daily Quiz (3 random ones are asked each day)
var DAILY_QUESTIONS = [
  { q: "AYUSH stands for Ayurveda, Yoga & Naturopathy, Unani, Siddha and ...?", options: ["Homeopathy", "Hygiene", "Herbology", "Healing"], answer: 0 },
  { q: "Which AYUSH system is strongly linked to Tamil Nadu?", options: ["Unani", "Siddha", "Homeopathy", "Yoga"], answer: 1 },
  { q: "Who founded homeopathy?", options: ["Charaka", "Hippocrates", "Samuel Hahnemann", "Patanjali"], answer: 2 },
  { q: "Which herb is known as 'Holy Basil'?", options: ["Neem", "Tulsi", "Amla", "Brahmi"], answer: 1 },
  { q: "Surya Namaskar means:", options: ["Moon walk", "Sun salutation", "Breath control", "Deep sleep"], answer: 1 },
  { q: "Charaka Samhita is a classic text of:", options: ["Ayurveda", "Unani", "Homeopathy", "Naturopathy"], answer: 0 },
  { q: "Which vitamin do we get from sunlight?", options: ["A", "C", "D", "K"], answer: 2 },
  { q: "Amla is rich in which vitamin?", options: ["Vitamin C", "Vitamin B12", "Vitamin K", "Vitamin E"], answer: 0 }
];

// Fake students so the Academician and Industry dashboards have data to show.
// courseProgress is given directly (a number) for these demo students.
var DEMO_STUDENTS = [
  { name: "Ananya R", degree: "BAMS (Ayurveda)", branch: "Kayachikitsa", goal: "Ayurveda Clinical Practitioner",
    skills: ["Herbal Medicine", "Panchakarma", "Diagnosis (Nadi Pariksha)", "Patient Counselling"],
    assessmentDone: true, passedTests: ["Ayurveda Clinical Practitioner"], courseProgress: 90, quizStreak: 12, quizTotal: 36, quizCorrect: 31 },
  { name: "Rahul S", degree: "BNYS (Naturopathy & Yoga)", branch: "Yoga & Naturopathy", goal: "Wellness & Yoga Consultant",
    skills: ["Yoga & Naturopathy", "Nutrition & Diet", "Communication"],
    assessmentDone: true, passedTests: [], courseProgress: 60, quizStreak: 5, quizTotal: 18, quizCorrect: 12 },
  { name: "Kavin Srinivas", degree: "BAMS (Ayurveda)", branch: "Dravyaguna", goal: "Herbal Product Researcher",
    skills: ["Herbal Medicine", "Research Methods", "Quality Control", "Pharmacology", "Data Analysis"],
    assessmentDone: true, passedTests: ["Herbal Product Researcher", "Digital Health Specialist"], courseProgress: 100, quizStreak: 20, quizTotal: 60, quizCorrect: 54 },
  { name: "Mohammed F", degree: "BUMS (Unani)", branch: "Public Health", goal: "Digital Health Specialist",
    skills: ["Digital Health Tools", "Communication"],
    assessmentDone: false, passedTests: [], courseProgress: 20, quizStreak: 2, quizTotal: 9, quizCorrect: 5 },
  { name: "Lakshmi P", degree: "BSMS (Siddha)", branch: "Swasthavritta", goal: "Ayurveda Clinical Practitioner",
    skills: ["Herbal Medicine", "Nutrition & Diet"],
    assessmentDone: true, passedTests: [], courseProgress: 45, quizStreak: 0, quizTotal: 6, quizCorrect: 3 },
  { name: "Vikram T", degree: "BHMS (Homeopathy)", branch: "Public Health", goal: "Digital Health Specialist",
    skills: ["Digital Health Tools", "Data Analysis", "Communication", "Research Methods"],
    assessmentDone: true, passedTests: ["Digital Health Specialist"], courseProgress: 80, quizStreak: 8, quizTotal: 27, quizCorrect: 22 }
  
];
