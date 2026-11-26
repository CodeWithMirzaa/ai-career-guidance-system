// Academic catalog defining education levels, programmes, stages, subjects, and skill mapping for frontend.

export interface StageInfo {
  id: string;
  label: string;
  isEarlyStage?: boolean;
}

export interface ProgrammeConfig {
  name: string;
  domain:
    | "computer_science"
    | "business"
    | "healthcare"
    | "engineering"
    | "law"
    | "psychology"
    | "education"
    | "arts"
    | "science"
    | "social"
    | "general";
  stages: StageInfo[];
  subjectsByStage: Record<string, string[]>;
  coreSkillNames: string[];
  advancedSkillNames: string[];
  recommendedInterestNames: string[];
}

export const UNIVERSAL_SKILL_NAMES = [
  "Communication",
  "Problem Solving",
  "Writing",
  "Project Planning",
  "Public Speaking",
  "Excel",
];

export const ACADEMIC_PROGRAMMES: Record<string, ProgrammeConfig[]> = {
  secondary: [
    {
      name: "General Science",
      domain: "science",
      stages: [
        { id: "grade_9", label: "9th Class (Matric Part 1)", isEarlyStage: true },
        { id: "grade_10", label: "10th Class (Matric Part 2)" },
        { id: "completed", label: "Completed Secondary / Matric" },
      ],
      subjectsByStage: {
        grade_9: ["Biology", "Chemistry", "Physics", "Mathematics", "English"],
        grade_10: ["Advanced Biology", "Organic Basics", "Physics", "Mathematics"],
        completed: ["All Secondary Science Subjects"],
      },
      coreSkillNames: ["Biology", "Chemistry", "Physics", "Mathematics", "Problem Solving"],
      advancedSkillNames: ["Lab Work"],
      recommendedInterestNames: ["Health and Medicine", "Nature and Environment", "Data and Research"],
    },
    {
      name: "Computer Science (Matric)",
      domain: "computer_science",
      stages: [
        { id: "grade_9", label: "9th Class (Matric Part 1)", isEarlyStage: true },
        { id: "grade_10", label: "10th Class (Matric Part 2)" },
        { id: "completed", label: "Completed Secondary / Matric" },
      ],
      subjectsByStage: {
        grade_9: ["Computer Fundamentals", "Operating Systems Basics", "Mathematics", "Physics"],
        grade_10: ["Programming Logic & Flowcharts", "Basic Python / C", "Database Concepts"],
        completed: ["All Secondary CS Subjects"],
      },
      coreSkillNames: ["Python", "Mathematics", "Problem Solving"],
      advancedSkillNames: ["SQL", "Linux"],
      recommendedInterestNames: ["Building Software", "Data and Research"],
    },
    {
      name: "General Arts",
      domain: "arts",
      stages: [
        { id: "grade_9", label: "9th Class (Matric Part 1)", isEarlyStage: true },
        { id: "grade_10", label: "10th Class (Matric Part 2)" },
        { id: "completed", label: "Completed Secondary / Matric" },
      ],
      subjectsByStage: {
        grade_9: ["General Science", "General Mathematics", "Civics", "English Literature"],
        grade_10: ["History", "Islamic Studies / Ethics", "Economics Basics", "Art"],
        completed: ["All Secondary Arts Subjects"],
      },
      coreSkillNames: ["Writing", "Communication", "Creative Writing"],
      advancedSkillNames: ["Public Speaking"],
      recommendedInterestNames: ["Arts and Expression", "Social Impact and Policy"],
    },
  ],
  intermediate: [
    {
      name: "Pre-Medical (FSc)",
      domain: "healthcare",
      stages: [
        { id: "year_1", label: "1st Year / FSc Part 1 / AS", isEarlyStage: true },
        { id: "year_2", label: "2nd Year / FSc Part 2 / A2" },
        { id: "completed", label: "Completed Intermediate / A-Levels" },
      ],
      subjectsByStage: {
        year_1: ["Biology I (Cell Biology & Diversity)", "Chemistry I", "Physics I", "English"],
        year_2: ["Biology II (Physiology & Genetics)", "Chemistry II (Organic & Physical)", "Physics II"],
        completed: ["Complete FSc Pre-Medical Curriculum"],
      },
      coreSkillNames: ["Biology", "Chemistry", "Physics", "Problem Solving"],
      advancedSkillNames: ["Lab Work", "Patient Care", "Pharmacology"],
      recommendedInterestNames: ["Health and Medicine", "Data and Research", "Helping People"],
    },
    {
      name: "Pre-Engineering (FSc)",
      domain: "engineering",
      stages: [
        { id: "year_1", label: "1st Year / FSc Part 1 / AS", isEarlyStage: true },
        { id: "year_2", label: "2nd Year / FSc Part 2 / A2" },
        { id: "completed", label: "Completed Intermediate / A-Levels" },
      ],
      subjectsByStage: {
        year_1: ["Mathematics I (Algebra & Trigonometry)", "Physics I (Mechanics)", "Chemistry I"],
        year_2: ["Mathematics II (Calculus & Analytic Geometry)", "Physics II", "Chemistry II"],
        completed: ["Complete FSc Pre-Engineering Curriculum"],
      },
      coreSkillNames: ["Mathematics", "Physics", "Chemistry", "Problem Solving"],
      advancedSkillNames: ["CAD (Drawing/Design)", "Circuit Analysis"],
      recommendedInterestNames: ["Engineering and Making", "Data and Research"],
    },
    {
      name: "ICS (Intermediate Computer Science)",
      domain: "computer_science",
      stages: [
        { id: "year_1", label: "1st Year / ICS Part 1", isEarlyStage: true },
        { id: "year_2", label: "2nd Year / ICS Part 2" },
        { id: "completed", label: "Completed ICS" },
      ],
      subjectsByStage: {
        year_1: ["Computer Science I (IT Basics & Networking)", "Mathematics I", "Physics / Statistics I"],
        year_2: ["Computer Science II (C Programming & Database)", "Mathematics II", "Physics / Statistics II"],
        completed: ["Complete ICS Curriculum"],
      },
      coreSkillNames: ["Python", "Mathematics", "Networking", "Problem Solving"],
      advancedSkillNames: ["SQL", "JavaScript"],
      recommendedInterestNames: ["Building Software", "Data and Research"],
    },
    {
      name: "Commerce (ICom)",
      domain: "business",
      stages: [
        { id: "year_1", label: "1st Year / ICom Part 1", isEarlyStage: true },
        { id: "year_2", label: "2nd Year / ICom Part 2" },
        { id: "completed", label: "Completed ICom" },
      ],
      subjectsByStage: {
        year_1: ["Principles of Accounting I", "Principles of Commerce", "Business Mathematics", "Economics I"],
        year_2: ["Principles of Accounting II", "Commercial Geography", "Business Statistics", "Banking"],
        completed: ["Complete ICom Curriculum"],
      },
      coreSkillNames: ["Accounting", "Financial Analysis", "Excel", "Problem Solving"],
      advancedSkillNames: ["Supply Chain", "Power BI"],
      recommendedInterestNames: ["Finance and Economics", "Business and Organisation"],
    },
    {
      name: "Arts / Humanities (FA)",
      domain: "arts",
      stages: [
        { id: "year_1", label: "1st Year / FA Part 1", isEarlyStage: true },
        { id: "year_2", label: "2nd Year / FA Part 2" },
        { id: "completed", label: "Completed FA" },
      ],
      subjectsByStage: {
        year_1: ["English Literature", "Psychology I", "Sociology", "Civics", "Fine Arts"],
        year_2: ["Philosophy", "History", "Mass Communication", "Political Science"],
        completed: ["Complete FA Curriculum"],
      },
      coreSkillNames: ["Writing", "Creative Writing", "Communication", "Public Speaking"],
      advancedSkillNames: ["Journalism", "Research Methods"],
      recommendedInterestNames: ["Arts and Expression", "Social Impact and Policy", "Helping People"],
    },
    {
      name: "General Science",
      domain: "science",
      stages: [
        { id: "year_1", label: "1st Year / General Science Part 1", isEarlyStage: true },
        { id: "year_2", label: "2nd Year / General Science Part 2" },
        { id: "completed", label: "Completed General Science" },
      ],
      subjectsByStage: {
        year_1: ["Mathematics I", "Statistics I", "Physics I / Economics I"],
        year_2: ["Mathematics II", "Statistics II", "Physics II / Economics II"],
        completed: ["Complete General Science Curriculum"],
      },
      coreSkillNames: ["Mathematics", "Statistics", "Physics", "Problem Solving"],
      advancedSkillNames: ["Research Methods", "Excel"],
      recommendedInterestNames: ["Data and Research", "Science"],
    },
  ],
  bachelor: [
    {
      name: "Computer Science",
      domain: "computer_science",
      stages: [
        { id: "year_1", label: "1st Year (Semester 1-2)", isEarlyStage: true },
        { id: "year_2", label: "2nd Year (Semester 3-4)" },
        { id: "year_3", label: "3rd Year (Semester 5-6)" },
        { id: "year_4", label: "4th Year / Final Year (Semester 7-8)" },
        { id: "completed", label: "Completed Bachelor's Degree" },
      ],
      subjectsByStage: {
        year_1: [
          "Programming Fundamentals",
          "Discrete Structures",
          "Calculus & Analytical Geometry",
          "Applied Physics",
          "Computer Organization",
          "Communication Skills",
        ],
        year_2: [
          "Object-Oriented Programming (OOP)",
          "Data Structures & Algorithms",
          "Digital Logic Design",
          "Database Systems",
          "Linear Algebra",
          "Software Engineering",
        ],
        year_3: [
          "Operating Systems",
          "Computer Networks",
          "Theory of Automata",
          "Web Technologies",
          "Design & Analysis of Algorithms",
          "Computer Architecture",
        ],
        year_4: [
          "Artificial Intelligence",
          "Machine Learning",
          "Cloud Computing",
          "Compiler Construction",
          "Information Security",
          "Final Year Capstone Project",
        ],
      },
      coreSkillNames: ["Python", "JavaScript", "SQL", "Mathematics", "Git", "Problem Solving"],
      advancedSkillNames: ["React", "Linux", "Networking"],
      recommendedInterestNames: ["Building Software", "Data and Research", "Security and Infrastructure"],
    },
    {
      name: "Software Engineering",
      domain: "computer_science",
      stages: [
        { id: "year_1", label: "1st Year (Semester 1-2)", isEarlyStage: true },
        { id: "year_2", label: "2nd Year (Semester 3-4)" },
        { id: "year_3", label: "3rd Year (Semester 5-6)" },
        { id: "year_4", label: "4th Year / Final Year (Semester 7-8)" },
        { id: "completed", label: "Completed Bachelor's Degree" },
      ],
      subjectsByStage: {
        year_1: [
          "Programming Fundamentals",
          "Computing Essentials",
          "Calculus & Analytical Geometry",
          "Discrete Mathematics",
          "Applied Physics",
          "English Composition",
        ],
        year_2: [
          "Data Structures & Algorithms",
          "Software Requirements Engineering",
          "Database Systems",
          "Object-Oriented Software Design",
          "Digital Logic Design",
          "Linear Algebra",
        ],
        year_3: [
          "Software Architecture & Design",
          "Software Quality Engineering",
          "Web Engineering",
          "Human-Computer Interaction (HCI)",
          "Operating Systems",
          "Computer Networks",
        ],
        year_4: [
          "Software Project Management",
          "DevOps & Cloud Deployment",
          "Software Testing & Verification",
          "Information Security",
          "Artificial Intelligence",
          "Senior Capstone Project",
        ],
      },
      coreSkillNames: ["JavaScript", "React", "Python", "SQL", "Git", "Problem Solving"],
      advancedSkillNames: ["Linux", "Project Planning", "User Research"],
      recommendedInterestNames: ["Building Software", "Design and Creativity"],
    },
    {
      name: "Information Technology",
      domain: "computer_science",
      stages: [
        { id: "year_1", label: "1st Year (Semester 1-2)", isEarlyStage: true },
        { id: "year_2", label: "2nd Year (Semester 3-4)" },
        { id: "year_3", label: "3rd Year (Semester 5-6)" },
        { id: "year_4", label: "4th Year / Final Year (Semester 7-8)" },
        { id: "completed", label: "Completed Bachelor's Degree" },
      ],
      subjectsByStage: {
        year_1: [
          "Introduction to ICT",
          "Computer Programming",
          "Applied Mathematics",
          "Digital Logic & Systems",
          "Technical English",
        ],
        year_2: [
          "Data Structures",
          "Network Fundamentals",
          "Database Administration & SQL",
          "Operating Systems Administration",
          "Object Oriented Programming",
        ],
        year_3: [
          "Web Technologies & Frameworks",
          "Cyber Security Fundamentals",
          "Cloud Computing & Infrastructure",
          "IT Project Management",
          "Wireless Networks",
        ],
        year_4: [
          "Enterprise Systems Architecture",
          "Advanced Routing & Switching",
          "IT Auditing & Governance",
          "DevOps Fundamentals",
          "Senior IT Capstone Project",
        ],
      },
      coreSkillNames: ["Networking", "Linux", "SQL", "Python", "Problem Solving"],
      advancedSkillNames: ["Power BI", "Project Planning"],
      recommendedInterestNames: ["Security and Infrastructure", "Building Software"],
    },
    {
      name: "Business Administration (BBA)",
      domain: "business",
      stages: [
        { id: "year_1", label: "1st Year (Semester 1-2)", isEarlyStage: true },
        { id: "year_2", label: "2nd Year (Semester 3-4)" },
        { id: "year_3", label: "3rd Year (Semester 5-6)" },
        { id: "year_4", label: "4th Year / Final Year (Semester 7-8)" },
        { id: "completed", label: "Completed Bachelor's Degree" },
      ],
      subjectsByStage: {
        year_1: [
          "Principles of Management",
          "Microeconomics",
          "Business Mathematics & Statistics",
          "Financial Accounting I",
          "Business Communication",
          "Sociology / Psychology",
        ],
        year_2: [
          "Macroeconomics",
          "Financial Accounting II",
          "Principles of Marketing",
          "Cost Accounting",
          "Business Law",
          "Business Finance",
        ],
        year_3: [
          "Financial Management",
          "Human Resource Management (HRM)",
          "Consumer Behavior",
          "Operations & Supply Chain Management",
          "Marketing Management",
          "Business Research Methods",
        ],
        year_4: [
          "Strategic Management",
          "Entrepreneurship & Small Business",
          "International Business",
          "Business Analytics & Power BI",
          "Corporate Governance",
          "Final Year BBA Project",
        ],
      },
      coreSkillNames: ["Accounting", "Financial Analysis", "Marketing", "Excel", "Problem Solving"],
      advancedSkillNames: ["Supply Chain", "Entrepreneurship", "Power BI"],
      recommendedInterestNames: ["Business and Organisation", "Finance and Economics"],
    },
    {
      name: "Commerce / Accounting",
      domain: "business",
      stages: [
        { id: "year_1", label: "1st Year (Semester 1-2)", isEarlyStage: true },
        { id: "year_2", label: "2nd Year (Semester 3-4)" },
        { id: "year_3", label: "3rd Year (Semester 5-6)" },
        { id: "year_4", label: "4th Year / Final Year (Semester 7-8)" },
        { id: "completed", label: "Completed Bachelor's Degree" },
      ],
      subjectsByStage: {
        year_1: ["Financial Accounting", "Mercantile Law", "Business Mathematics", "Microeconomics"],
        year_2: ["Advanced Financial Accounting", "Cost Accounting", "Corporate Finance", "Business Taxation"],
        year_3: ["Auditing", "Management Accounting", "Financial Reporting", "Corporate Law"],
        year_4: ["Forensic Accounting", "Advanced Financial Management", "Strategic Management"],
        completed: ["Complete B.Com / Accounting Degree"],
      },
      coreSkillNames: ["Accounting", "Financial Analysis", "Excel", "Problem Solving"],
      advancedSkillNames: ["Power BI", "Contract Drafting"],
      recommendedInterestNames: ["Finance and Economics", "Business and Organisation"],
    },
    {
      name: "Economics / Finance",
      domain: "business",
      stages: [
        { id: "year_1", label: "1st Year (Semester 1-2)", isEarlyStage: true },
        { id: "year_2", label: "2nd Year (Semester 3-4)" },
        { id: "year_3", label: "3rd Year (Semester 5-6)" },
        { id: "year_4", label: "4th Year / Final Year (Semester 7-8)" },
        { id: "completed", label: "Completed Bachelor's Degree" },
      ],
      subjectsByStage: {
        year_1: ["Principles of Microeconomics", "Principles of Macroeconomics", "Calculus for Economists", "Financial Accounting"],
        year_2: ["Intermediate Microeconomics", "Intermediate Macroeconomics", "Econometrics I", "Financial Markets"],
        year_3: ["Corporate Finance", "Applied Econometrics", "Monetary Economics", "Investment Analysis"],
        year_4: ["Financial Risk Management", "International Trade", "Portfolio Management", "Senior Thesis"],
        completed: ["Complete BS Economics / Finance"],
      },
      coreSkillNames: ["Financial Analysis", "Statistics", "Excel", "Mathematics", "Problem Solving"],
      advancedSkillNames: ["Power BI", "Research Methods"],
      recommendedInterestNames: ["Finance and Economics", "Data and Research"],
    },
    {
      name: "Psychology",
      domain: "psychology",
      stages: [
        { id: "year_1", label: "1st Year (Semester 1-2)", isEarlyStage: true },
        { id: "year_2", label: "2nd Year (Semester 3-4)" },
        { id: "year_3", label: "3rd Year (Semester 5-6)" },
        { id: "year_4", label: "4th Year / Final Year (Semester 7-8)" },
        { id: "completed", label: "Completed Bachelor's Degree" },
      ],
      subjectsByStage: {
        year_1: ["Introduction to Psychology", "History of Psychology", "English Communication", "Biology for Behavioral Sciences"],
        year_2: ["Developmental Psychology", "Cognitive Psychology", "Social Psychology", "Behavioral Statistics"],
        year_3: ["Experimental Psychology", "Abnormal Psychology", "Research Methods in Psychology", "Psychological Assessment"],
        year_4: ["Clinical Psychology", "Counselling Psychology", "Health Psychology", "Research Thesis / Internship"],
        completed: ["Complete BS Psychology Curriculum"],
      },
      coreSkillNames: ["Research Methods", "Counselling Skills", "Statistics", "Communication", "Problem Solving"],
      advancedSkillNames: ["User Research"],
      recommendedInterestNames: ["Helping People", "Social Impact and Policy", "Data and Research"],
    },
    {
      name: "MBBS / Medicine",
      domain: "healthcare",
      stages: [
        { id: "year_1", label: "1st Year (Pre-Clinical)", isEarlyStage: true },
        { id: "year_2", label: "2nd Year (Pre-Clinical)" },
        { id: "year_3", label: "3rd Year (Para-Clinical)" },
        { id: "year_4", label: "4th / Final Year (Clinical Wards)", isEarlyStage: false },
        { id: "completed", label: "Completed MBBS / House Officer" },
      ],
      subjectsByStage: {
        year_1: ["Gross Anatomy", "General Histology", "Medical Biochemistry", "Medical Physiology I"],
        year_2: ["Neuroanatomy", "Embryology", "Physiology II", "Clinical Biochemistry"],
        year_3: ["General Pathology", "Microbiology", "Pharmacology & Therapeutics", "Forensic Medicine"],
        year_4: ["Special Pathology", "Community Medicine", "Ophthalmology & ENT", "Internal Medicine & Surgery"],
        completed: ["Complete Medical Degree & House Job"],
      },
      coreSkillNames: ["Biology", "Chemistry", "Patient Care", "Pharmacology", "Lab Work"],
      advancedSkillNames: ["Research Methods"],
      recommendedInterestNames: ["Health and Medicine", "Helping People"],
    },
    {
      name: "Pharmacy",
      domain: "healthcare",
      stages: [
        { id: "year_1", label: "1st Year (Semester 1-2)", isEarlyStage: true },
        { id: "year_2", label: "2nd Year (Semester 3-4)" },
        { id: "year_3", label: "3rd Year (Semester 5-6)" },
        { id: "year_4", label: "4th / 5th Year (Final Clinical Years)" },
        { id: "completed", label: "Completed Pharm-D" },
      ],
      subjectsByStage: {
        year_1: ["Pharmaceutical Chemistry", "Anatomy & Histology", "Physiology", "Pharmaceutics I"],
        year_2: ["Organic Chemistry", "Pharmaceutical Microbiology", "Biochemistry", "Pharmacology I"],
        year_3: ["Pharmacognosy", "Pathology", "Pharmaceutical Analysis", "Pharmacology II"],
        year_4: ["Clinical Pharmacy", "Biopharmaceutics", "Industrial Pharmacy", "Toxicology"],
        completed: ["Complete Pharm-D Degree"],
      },
      coreSkillNames: ["Pharmacology", "Chemistry", "Biology", "Lab Work", "Patient Care"],
      advancedSkillNames: ["Research Methods"],
      recommendedInterestNames: ["Health and Medicine", "Data and Research"],
    },
    {
      name: "Medical Lab Technology",
      domain: "healthcare",
      stages: [
        { id: "year_1", label: "1st Year (Semester 1-2)", isEarlyStage: true },
        { id: "year_2", label: "2nd Year (Semester 3-4)" },
        { id: "year_3", label: "3rd Year (Semester 5-6)" },
        { id: "year_4", label: "4th Year / Final Year (Semester 7-8)" },
        { id: "completed", label: "Completed Bachelor's Degree" },
      ],
      subjectsByStage: {
        year_1: ["Human Anatomy & Physiology", "Clinical Biochemistry I", "General Microbiology"],
        year_2: ["Hematology I", "Clinical Pathology", "Medical Parasitology", "Clinical Chemistry II"],
        year_3: ["Blood Banking & Transfusion", "Histopathology", "Immunology", "Molecular Biology"],
        year_4: ["Diagnostic Microbiology", "Quality Assurance in Lab", "Clinical Internship"],
        completed: ["Complete BS MLT"],
      },
      coreSkillNames: ["Lab Work", "Biology", "Chemistry", "Patient Care"],
      advancedSkillNames: ["Research Methods"],
      recommendedInterestNames: ["Health and Medicine", "Data and Research"],
    },
    {
      name: "Civil Engineering",
      domain: "engineering",
      stages: [
        { id: "year_1", label: "1st Year (Semester 1-2)", isEarlyStage: true },
        { id: "year_2", label: "2nd Year (Semester 3-4)" },
        { id: "year_3", label: "3rd Year (Semester 5-6)" },
        { id: "year_4", label: "4th Year / Final Year (Semester 7-8)" },
        { id: "completed", label: "Completed Bachelor's Degree" },
      ],
      subjectsByStage: {
        year_1: ["Engineering Drawing & CAD", "Engineering Mechanics", "Calculus", "Applied Geology"],
        year_2: ["Mechanics of Solids", "Surveying", "Fluid Mechanics", "Structural Analysis I"],
        year_3: ["Plain & Reinforced Concrete", "Soil Mechanics & Geotech", "Transportation Engineering", "Structural Analysis II"],
        year_4: ["Steel Structures", "Environmental Engineering", "Construction Management & Estimation", "Senior Project"],
        completed: ["Complete BS Civil Engineering"],
      },
      coreSkillNames: ["Structural Analysis", "CAD (Drawing/Design)", "Physics", "Mathematics", "Problem Solving"],
      advancedSkillNames: ["Project Planning"],
      recommendedInterestNames: ["Engineering and Making", "Nature and Environment"],
    },
    {
      name: "Electrical Engineering",
      domain: "engineering",
      stages: [
        { id: "year_1", label: "1st Year (Semester 1-2)", isEarlyStage: true },
        { id: "year_2", label: "2nd Year (Semester 3-4)" },
        { id: "year_3", label: "3rd Year (Semester 5-6)" },
        { id: "year_4", label: "4th Year / Final Year (Semester 7-8)" },
        { id: "completed", label: "Completed Bachelor's Degree" },
      ],
      subjectsByStage: {
        year_1: ["Linear Circuit Analysis", "Calculus", "Applied Physics", "Engineering Workshop"],
        year_2: ["Electronic Devices & Circuits", "Signals & Systems", "Digital Logic Design", "Network Analysis"],
        year_3: ["Electromagnetic Field Theory", "Control Systems", "Microprocessor Systems", "Electrical Machines"],
        year_4: ["Power Systems Engineering", "Digital Signal Processing", "Telecommunications", "Capstone Project"],
        completed: ["Complete BS Electrical Engineering"],
      },
      coreSkillNames: ["Circuit Analysis", "Physics", "Mathematics", "CAD (Drawing/Design)", "Problem Solving"],
      advancedSkillNames: ["Python"],
      recommendedInterestNames: ["Engineering and Making", "Data and Research"],
    },
    {
      name: "Mechanical Engineering",
      domain: "engineering",
      stages: [
        { id: "year_1", label: "1st Year (Semester 1-2)", isEarlyStage: true },
        { id: "year_2", label: "2nd Year (Semester 3-4)" },
        { id: "year_3", label: "3rd Year (Semester 5-6)" },
        { id: "year_4", label: "4th Year / Final Year (Semester 7-8)" },
        { id: "completed", label: "Completed Bachelor's Degree" },
      ],
      subjectsByStage: {
        year_1: ["Engineering Drawing & CAD", "Engineering Statics", "Calculus", "Materials Science"],
        year_2: ["Engineering Dynamics", "Thermodynamics I", "Mechanics of Materials", "Manufacturing Processes"],
        year_3: ["Fluid Mechanics", "Thermodynamics II", "Machine Design", "Heat & Mass Transfer"],
        year_4: ["Mechanical Vibrations", "Control Engineering", "Power Plants", "Capstone Design Project"],
        completed: ["Complete BS Mechanical Engineering"],
      },
      coreSkillNames: ["CAD (Drawing/Design)", "Structural Analysis", "Physics", "Mathematics", "Problem Solving"],
      advancedSkillNames: ["3D Modelling"],
      recommendedInterestNames: ["Engineering and Making"],
    },
    {
      name: "Architecture",
      domain: "engineering",
      stages: [
        { id: "year_1", label: "1st Year", isEarlyStage: true },
        { id: "year_2", label: "2nd Year" },
        { id: "year_3", label: "3rd Year" },
        { id: "year_4", label: "4th / 5th Year" },
        { id: "completed", label: "Completed B.Arch" },
      ],
      subjectsByStage: {
        year_1: ["Basic Design Studio", "Architectural Graphics & Freehand", "History of Architecture I", "Building Materials"],
        year_2: ["Architectural Design Studio II", "Computer Applications & CAD", "Structural Mechanics", "Climate & Architecture"],
        year_3: ["Architectural Design Studio III", "Building Construction & Tech", "Urban Planning Basics", "Landscape Design"],
        year_4: ["Advanced Design Studio", "Interior Design", "Professional Practice", "Architectural Thesis Project"],
        completed: ["Complete B.Arch Degree"],
      },
      coreSkillNames: ["CAD (Drawing/Design)", "3D Modelling", "Visual Design", "Structural Analysis"],
      advancedSkillNames: ["Project Planning"],
      recommendedInterestNames: ["Engineering and Making", "Design and Creativity"],
    },
    {
      name: "Biology / Zoology",
      domain: "science",
      stages: [
        { id: "year_1", label: "1st Year (Semester 1-2)", isEarlyStage: true },
        { id: "year_2", label: "2nd Year (Semester 3-4)" },
        { id: "year_3", label: "3rd Year (Semester 5-6)" },
        { id: "year_4", label: "4th Year / Final Year (Semester 7-8)" },
        { id: "completed", label: "Completed Bachelor's Degree" },
      ],
      subjectsByStage: {
        year_1: ["Invertebrate Zoology", "Plant Diversity", "General Chemistry", "Biostatistics"],
        year_2: ["Vertebrate Zoology", "Cell & Molecular Biology", "Animal Physiology", "Genetics"],
        year_3: ["Ecology & Conservation", "Developmental Biology", "Microbiology", "Biochemistry"],
        year_4: ["Evolutionary Biology", "Wildlife Management", "Research Project / Thesis"],
        completed: ["Complete BS Biology/Zoology"],
      },
      coreSkillNames: ["Biology", "Chemistry", "Lab Work", "Research Methods", "Problem Solving"],
      advancedSkillNames: ["Statistics"],
      recommendedInterestNames: ["Nature and Environment", "Health and Medicine", "Data and Research"],
    },
    {
      name: "Chemistry / Biochemistry",
      domain: "science",
      stages: [
        { id: "year_1", label: "1st Year (Semester 1-2)", isEarlyStage: true },
        { id: "year_2", label: "2nd Year (Semester 3-4)" },
        { id: "year_3", label: "3rd Year (Semester 5-6)" },
        { id: "year_4", label: "4th Year / Final Year (Semester 7-8)" },
        { id: "completed", label: "Completed Bachelor's Degree" },
      ],
      subjectsByStage: {
        year_1: ["Inorganic Chemistry", "Organic Chemistry Basics", "Calculus", "Physics for Chemists"],
        year_2: ["Physical Chemistry", "Analytical Chemistry", "Spectroscopy", "Biochemical Principles"],
        year_3: ["Advanced Organic Synthesis", "Enzymology & Metabolism", "Polymer Chemistry", "Instrumental Analysis"],
        year_4: ["Bioinorganic Chemistry", "Medicinal Chemistry", "Chemical Research Thesis"],
        completed: ["Complete BS Chemistry"],
      },
      coreSkillNames: ["Chemistry", "Biology", "Lab Work", "Physics", "Problem Solving"],
      advancedSkillNames: ["Research Methods"],
      recommendedInterestNames: ["Data and Research", "Science"],
    },
    {
      name: "Physics / Mathematics",
      domain: "science",
      stages: [
        { id: "year_1", label: "1st Year (Semester 1-2)", isEarlyStage: true },
        { id: "year_2", label: "2nd Year (Semester 3-4)" },
        { id: "year_3", label: "3rd Year (Semester 5-6)" },
        { id: "year_4", label: "4th Year / Final Year (Semester 7-8)" },
        { id: "completed", label: "Completed Bachelor's Degree" },
      ],
      subjectsByStage: {
        year_1: ["Calculus I & II", "Classical Mechanics", "Linear Algebra", "Waves & Optics"],
        year_2: ["Multivariable Calculus", "Electromagnetism", "Differential Equations", "Thermodynamics"],
        year_3: ["Quantum Mechanics I", "Mathematical Methods in Physics", "Real Analysis", "Statistical Mechanics"],
        year_4: ["Nuclear & Particle Physics", "Complex Analysis", "Computational Physics / Thesis"],
        completed: ["Complete BS Physics / Math"],
      },
      coreSkillNames: ["Mathematics", "Physics", "Statistics", "Problem Solving"],
      advancedSkillNames: ["Python", "Research Methods"],
      recommendedInterestNames: ["Data and Research", "Engineering and Making"],
    },
    {
      name: "Law (LLB)",
      domain: "law",
      stages: [
        { id: "year_1", label: "1st Year", isEarlyStage: true },
        { id: "year_2", label: "2nd Year" },
        { id: "year_3", label: "3rd Year" },
        { id: "year_4", label: "4th / 5th Year (Final Years)" },
        { id: "completed", label: "Completed LLB" },
      ],
      subjectsByStage: {
        year_1: ["Introduction to Legal Systems", "Constitutional Law I", "Legal Research & Writing", "Islamic Jurisprudence"],
        year_2: ["Law of Torts", "Law of Contract", "Criminal Law I", "English Legal History"],
        year_3: ["Civil Procedure Code", "Criminal Procedure Code", "Corporate Law", "Public International Law"],
        year_4: ["Law of Evidence", "Advocacy & Trial Skills", "Human Rights Law", "Moot Court & Legal Drafting"],
        completed: ["Complete LLB Degree"],
      },
      coreSkillNames: ["Legal Research", "Contract Drafting", "Public Speaking", "Writing", "Communication"],
      advancedSkillNames: ["Research Methods"],
      recommendedInterestNames: ["Law and Justice", "Social Impact and Policy"],
    },
    {
      name: "Education / B.Ed",
      domain: "education",
      stages: [
        { id: "year_1", label: "1st Year (Semester 1-2)", isEarlyStage: true },
        { id: "year_2", label: "2nd Year (Semester 3-4)" },
        { id: "year_3", label: "3rd Year (Semester 5-6)" },
        { id: "year_4", label: "4th Year / Final Year (Semester 7-8)" },
        { id: "completed", label: "Completed Bachelor's Degree" },
      ],
      subjectsByStage: {
        year_1: ["Foundations of Education", "Child Development", "Methods of Teaching", "Educational Psychology"],
        year_2: ["Curriculum Development", "Classroom Management", "Educational Assessment", "School Organization"],
        year_3: ["Teaching of Special Subjects", "Educational Technology", "Research in Education", "Critical Pedagogy"],
        year_4: ["Comparative Education", "Educational Leadership", "Student Teaching Practicum"],
        completed: ["Complete B.Ed Degree"],
      },
      coreSkillNames: ["Teaching", "Curriculum Design", "Communication", "Public Speaking"],
      advancedSkillNames: ["Research Methods", "Project Planning"],
      recommendedInterestNames: ["Teaching and Mentoring", "Helping People"],
    },
    {
      name: "Social Work / Sociology",
      domain: "social",
      stages: [
        { id: "year_1", label: "1st Year (Semester 1-2)", isEarlyStage: true },
        { id: "year_2", label: "2nd Year (Semester 3-4)" },
        { id: "year_3", label: "3rd Year (Semester 5-6)" },
        { id: "year_4", label: "4th Year / Final Year (Semester 7-8)" },
        { id: "completed", label: "Completed Bachelor's Degree" },
      ],
      subjectsByStage: {
        year_1: ["Intro to Sociology", "Social Work Philosophy", "Social Institutions", "Pakistani Society"],
        year_2: ["Social Research Methods", "Community Development", "Social Psychology", "Gender Studies"],
        year_3: ["Human Rights & Social Policy", "Counselling Techniques", "Social Welfare Administration", "Field Work I"],
        year_4: ["NGO Management", "Social Action & Advocacy", "Field Work Practicum / Thesis"],
        completed: ["Complete BS Social Work / Sociology"],
      },
      coreSkillNames: ["Counselling Skills", "Research Methods", "Communication", "Public Speaking", "Writing"],
      advancedSkillNames: ["Project Planning"],
      recommendedInterestNames: ["Helping People", "Social Impact and Policy"],
    },
    {
      name: "Mass Communication / Journalism",
      domain: "arts",
      stages: [
        { id: "year_1", label: "1st Year (Semester 1-2)", isEarlyStage: true },
        { id: "year_2", label: "2nd Year (Semester 3-4)" },
        { id: "year_3", label: "3rd Year (Semester 5-6)" },
        { id: "year_4", label: "4th Year / Final Year (Semester 7-8)" },
        { id: "completed", label: "Completed Bachelor's Degree" },
      ],
      subjectsByStage: {
        year_1: ["Intro to Mass Communication", "News Writing", "Media History", "National & International Affairs"],
        year_2: ["Broadcast Journalism", "Photojournalism", "Media Ethics & Laws", "Feature & Column Writing"],
        year_3: ["Investigative Reporting", "Digital Media Production", "Public Relations & Advertising", "Documentary"],
        year_4: ["Media Management", "Communication Theories", "Media Research Thesis / Internship"],
        completed: ["Complete BS Mass Communication"],
      },
      coreSkillNames: ["Journalism", "Creative Writing", "Communication", "Writing", "Public Speaking"],
      advancedSkillNames: ["Visual Design"],
      recommendedInterestNames: ["Arts and Expression", "Social Impact and Policy"],
    },
    {
      name: "English / Linguistics",
      domain: "arts",
      stages: [
        { id: "year_1", label: "1st Year (Semester 1-2)", isEarlyStage: true },
        { id: "year_2", label: "2nd Year (Semester 3-4)" },
        { id: "year_3", label: "3rd Year (Semester 5-6)" },
        { id: "year_4", label: "4th Year / Final Year (Semester 7-8)" },
        { id: "completed", label: "Completed Bachelor's Degree" },
      ],
      subjectsByStage: {
        year_1: ["English Composition", "Intro to Linguistics", "Classical Poetry", "History of English Literature"],
        year_2: ["Phonetics & Phonology", "Syntax & Morphology", "Classical Drama", "English Prose"],
        year_3: ["Sociolinguistics", "Psycholinguistics", "The Novel", "Literary Criticism"],
        year_4: ["Discourse Analysis", "Teaching English (ELT)", "Creative Writing Thesis"],
        completed: ["Complete BS English"],
      },
      coreSkillNames: ["Writing", "Creative Writing", "Communication", "Public Speaking"],
      advancedSkillNames: ["Research Methods"],
      recommendedInterestNames: ["Arts and Expression", "Teaching and Mentoring"],
    },
    {
      name: "Fine Arts / Graphic Design",
      domain: "arts",
      stages: [
        { id: "year_1", label: "1st Year", isEarlyStage: true },
        { id: "year_2", label: "2nd Year" },
        { id: "year_3", label: "3rd Year" },
        { id: "year_4", label: "4th Year (Degree Show)" },
        { id: "completed", label: "Completed BFA / Graphic Design" },
      ],
      subjectsByStage: {
        year_1: ["Drawing & Sketching", "Design Fundamentals", "Color Theory", "Art History I"],
        year_2: ["Typography", "Digital Illustration", "2D Animation", "Visual Communication"],
        year_3: ["Branding & Identity Design", "UI/UX Design Basics", "3D Fundamentals", "Art History II"],
        year_4: ["Advanced 3D Modelling & Motion Design", "Portfolio Development", "Degree Show Thesis"],
        completed: ["Complete BFA / Graphic Design"],
      },
      coreSkillNames: ["Visual Design", "3D Modelling", "Creative Writing"],
      advancedSkillNames: ["User Research"],
      recommendedInterestNames: ["Arts and Expression", "Design and Creativity"],
    },
    {
      name: "Environmental Science",
      domain: "science",
      stages: [
        { id: "year_1", label: "1st Year (Semester 1-2)", isEarlyStage: true },
        { id: "year_2", label: "2nd Year (Semester 3-4)" },
        { id: "year_3", label: "3rd Year (Semester 5-6)" },
        { id: "year_4", label: "4th Year / Final Year (Semester 7-8)" },
        { id: "completed", label: "Completed Bachelor's Degree" },
      ],
      subjectsByStage: {
        year_1: ["Intro to Environmental Science", "Biology", "Chemistry for Environmental Sciences", "Earth Sciences"],
        year_2: ["Environmental Pollution", "Ecology & Biodiversity", "Environmental Chemistry", "GIS Basics"],
        year_3: ["Environmental Impact Assessment (EIA)", "Climate Change Dynamics", "Waste Management", "Environmental Policy"],
        year_4: ["Renewable Energy", "Environmental Economics", "Conservation Biology", "Senior Research Thesis"],
        completed: ["Complete BS Environmental Science"],
      },
      coreSkillNames: ["Biology", "Chemistry", "Physics", "Research Methods", "Problem Solving"],
      advancedSkillNames: ["Lab Work", "Statistics"],
      recommendedInterestNames: ["Nature and Environment", "Data and Research"],
    },
    {
      name: "Other",
      domain: "general",
      stages: [
        { id: "year_1", label: "Early Stage / Year 1", isEarlyStage: true },
        { id: "year_2", label: "Mid Stage / Year 2-3" },
        { id: "year_3", label: "Final Year / Graduating" },
        { id: "completed", label: "Completed Degree" },
      ],
      subjectsByStage: {
        year_1: ["Core Introductory Courses"],
        year_2: ["Major Foundation Courses"],
        year_3: ["Advanced Major Electives"],
        completed: ["Completed Degree Studies"],
      },
      coreSkillNames: ["Problem Solving", "Communication", "Writing", "Project Planning"],
      advancedSkillNames: ["Research Methods", "Public Speaking"],
      recommendedInterestNames: ["Data and Research", "Business and Organisation"],
    },
  ],
  master: [
    {
      name: "Computer Science (MS/MCS)",
      domain: "computer_science",
      stages: [
        { id: "year_1", label: "1st Year (Semester 1-2)", isEarlyStage: true },
        { id: "year_2", label: "2nd Year / Thesis (Semester 3-4)" },
        { id: "completed", label: "Completed Master's Degree" },
      ],
      subjectsByStage: {
        year_1: ["Advanced Algorithms", "Advanced Operating Systems", "Machine Learning", "Research Methodology"],
        year_2: ["Distributed Systems", "Cloud Computing", "MS Thesis / Capstone"],
        completed: ["Complete MSCS Degree"],
      },
      coreSkillNames: ["Python", "SQL", "Mathematics", "Linux", "Git", "Problem Solving"],
      advancedSkillNames: ["Statistics", "Power BI"],
      recommendedInterestNames: ["Building Software", "Data and Research"],
    },
    {
      name: "Data Science / AI",
      domain: "computer_science",
      stages: [
        { id: "year_1", label: "1st Year (Semester 1-2)", isEarlyStage: true },
        { id: "year_2", label: "2nd Year / Thesis (Semester 3-4)" },
        { id: "completed", label: "Completed Master's Degree" },
      ],
      subjectsByStage: {
        year_1: ["Statistical Machine Learning", "Big Data Analytics", "Deep Learning", "Data Mining"],
        year_2: ["Natural Language Processing", "Computer Vision", "MS Thesis"],
        completed: ["Complete MS Data Science / AI"],
      },
      coreSkillNames: ["Python", "SQL", "Statistics", "Mathematics", "Problem Solving"],
      advancedSkillNames: ["Power BI", "Git", "Linux"],
      recommendedInterestNames: ["Data and Research", "Building Software"],
    },
    {
      name: "Business Administration (MBA)",
      domain: "business",
      stages: [
        { id: "year_1", label: "1st Year (Semester 1-2)", isEarlyStage: true },
        { id: "year_2", label: "2nd Year / Final Year (Semester 3-4)" },
        { id: "completed", label: "Completed MBA" },
      ],
      subjectsByStage: {
        year_1: ["Strategic Financial Management", "Advanced Marketing Management", "Managerial Economics", "Organisational Behaviour"],
        year_2: ["Corporate Strategy", "Supply Chain Management", "Business Analytics", "MBA Capstone Project"],
        completed: ["Complete MBA Degree"],
      },
      coreSkillNames: ["Financial Analysis", "Marketing", "Accounting", "Supply Chain", "Entrepreneurship", "Excel"],
      advancedSkillNames: ["Power BI", "Project Planning"],
      recommendedInterestNames: ["Business and Organisation", "Finance and Economics"],
    },
    {
      name: "Economics",
      domain: "business",
      stages: [
        { id: "year_1", label: "1st Year (Semester 1-2)", isEarlyStage: true },
        { id: "year_2", label: "2nd Year / Thesis (Semester 3-4)" },
        { id: "completed", label: "Completed MS Economics" },
      ],
      subjectsByStage: {
        year_1: ["Advanced Microeconomic Theory", "Advanced Macroeconomic Theory", "Advanced Econometrics", "Mathematical Economics"],
        year_2: ["Development Economics", "International Finance", "Public Policy Analysis", "MS Thesis"],
        completed: ["Complete MS Economics"],
      },
      coreSkillNames: ["Financial Analysis", "Statistics", "Mathematics", "Research Methods", "Excel"],
      advancedSkillNames: ["Power BI"],
      recommendedInterestNames: ["Finance and Economics", "Data and Research"],
    },
    {
      name: "Psychology (MS)",
      domain: "psychology",
      stages: [
        { id: "year_1", label: "1st Year (Semester 1-2)", isEarlyStage: true },
        { id: "year_2", label: "2nd Year / Clinical Thesis (Semester 3-4)" },
        { id: "completed", label: "Completed MS Psychology" },
      ],
      subjectsByStage: {
        year_1: ["Advanced Psychological Assessment", "Psychopathology", "Advanced Research Methods", "Psychometrics"],
        year_2: ["Psychotherapy Techniques", "Clinical Internship", "Clinical Thesis"],
        completed: ["Complete MS Psychology"],
      },
      coreSkillNames: ["Research Methods", "Counselling Skills", "Statistics", "Communication"],
      advancedSkillNames: ["User Research"],
      recommendedInterestNames: ["Helping People", "Data and Research"],
    },
    {
      name: "Education (M.Ed)",
      domain: "education",
      stages: [
        { id: "year_1", label: "1st Year (Semester 1-2)", isEarlyStage: true },
        { id: "year_2", label: "2nd Year / Final Year (Semester 3-4)" },
        { id: "completed", label: "Completed M.Ed" },
      ],
      subjectsByStage: {
        year_1: ["Advanced Educational Psychology", "Curriculum Studies", "Educational Policy & Planning", "Quantitative Methods"],
        year_2: ["Educational Leadership & Administration", "Teacher Education", "Thesis"],
        completed: ["Complete M.Ed"],
      },
      coreSkillNames: ["Curriculum Design", "Teaching", "Communication", "Public Speaking", "Research Methods"],
      advancedSkillNames: ["Project Planning"],
      recommendedInterestNames: ["Teaching and Mentoring", "Social Impact and Policy"],
    },
    {
      name: "Law (LLM)",
      domain: "law",
      stages: [
        { id: "year_1", label: "1st Year", isEarlyStage: true },
        { id: "year_2", label: "2nd Year / Dissertation" },
        { id: "completed", label: "Completed LLM" },
      ],
      subjectsByStage: {
        year_1: ["Comparative Constitutional Law", "International Commercial Arbitration", "Corporate Governance", "Research Methods"],
        year_2: ["Advanced Human Rights Law", "Intellectual Property Law", "LLM Dissertation"],
        completed: ["Complete LLM Degree"],
      },
      coreSkillNames: ["Legal Research", "Contract Drafting", "Public Speaking", "Writing", "Research Methods"],
      advancedSkillNames: ["Communication"],
      recommendedInterestNames: ["Law and Justice", "Social Impact and Policy"],
    },
    {
      name: "Engineering (MS)",
      domain: "engineering",
      stages: [
        { id: "year_1", label: "1st Year (Semester 1-2)", isEarlyStage: true },
        { id: "year_2", label: "2nd Year / Thesis (Semester 3-4)" },
        { id: "completed", label: "Completed MS Engineering" },
      ],
      subjectsByStage: {
        year_1: ["Advanced Engineering Mathematics", "Advanced Finite Element Analysis / Systems", "Research Methods", "Elective I"],
        year_2: ["Specialized Engineering Electives", "MS Research Thesis"],
        completed: ["Complete MS Engineering"],
      },
      coreSkillNames: ["Mathematics", "Physics", "CAD (Drawing/Design)", "Problem Solving"],
      advancedSkillNames: ["Structural Analysis", "Circuit Analysis", "Python"],
      recommendedInterestNames: ["Engineering and Making", "Data and Research"],
    },
    {
      name: "Public Administration",
      domain: "business",
      stages: [
        { id: "year_1", label: "1st Year (Semester 1-2)", isEarlyStage: true },
        { id: "year_2", label: "2nd Year / Final Year (Semester 3-4)" },
        { id: "completed", label: "Completed MPA" },
      ],
      subjectsByStage: {
        year_1: ["Public Policy Analysis", "Governance & Public Management", "Administrative Law", "Human Resource Management"],
        year_2: ["Public Financial Management", "E-Governance", "Project Management", "Policy Thesis"],
        completed: ["Complete MPA"],
      },
      coreSkillNames: ["Project Planning", "Public Speaking", "Financial Analysis", "Communication", "Writing"],
      advancedSkillNames: ["Research Methods"],
      recommendedInterestNames: ["Social Impact and Policy", "Business and Organisation"],
    },
    {
      name: "Other",
      domain: "general",
      stages: [
        { id: "year_1", label: "1st Year", isEarlyStage: true },
        { id: "year_2", label: "Final Year" },
        { id: "completed", label: "Completed Master's" },
      ],
      subjectsByStage: {
        year_1: ["Advanced Graduate Core Courses"],
        year_2: ["Advanced Electives & Research Thesis"],
        completed: ["Completed Master's Studies"],
      },
      coreSkillNames: ["Problem Solving", "Communication", "Writing", "Research Methods"],
      advancedSkillNames: ["Project Planning", "Public Speaking"],
      recommendedInterestNames: ["Data and Research"],
    },
  ],
  other: [
    {
      name: "Vocational / Technical",
      domain: "engineering",
      stages: [
        { id: "in_training", label: "Currently in Training / Certificate Course", isEarlyStage: true },
        { id: "completed", label: "Completed Training / Certified" },
      ],
      subjectsByStage: {
        in_training: ["Technical Fundamentals", "Workshop Practice", "Tool Handling", "Safety Regulations"],
        completed: ["Full Technical Certification Completed"],
      },
      coreSkillNames: ["Problem Solving", "Communication", "Project Planning"],
      advancedSkillNames: ["CAD (Drawing/Design)", "3D Modelling"],
      recommendedInterestNames: ["Engineering and Making"],
    },
    {
      name: "Self-taught / Informal",
      domain: "general",
      stages: [
        { id: "learning", label: "Actively Learning & Building Projects", isEarlyStage: true },
        { id: "ready", label: "Job-Ready / Portfolio Prepared" },
      ],
      subjectsByStage: {
        learning: ["Online Courses", "Documentation Reading", "Personal Projects", "Hands-on Practice"],
        ready: ["Complete Portfolio Built"],
      },
      coreSkillNames: ["Problem Solving", "Communication", "Writing", "Project Planning"],
      advancedSkillNames: ["Public Speaking", "Excel"],
      recommendedInterestNames: ["Building Software", "Arts and Expression"],
    },
    {
      name: "Not yet decided",
      domain: "general",
      stages: [
        { id: "exploring", label: "Exploring Options", isEarlyStage: true },
      ],
      subjectsByStage: {
        exploring: ["Career Exploration & Skill Discovery"],
      },
      coreSkillNames: ["Communication", "Problem Solving", "Writing", "Project Planning"],
      advancedSkillNames: ["Public Speaking", "Excel"],
      recommendedInterestNames: ["Data and Research", "Helping People"],
    },
  ],
};

export function getProgrammesForLevel(level: string): ProgrammeConfig[] {
  return ACADEMIC_PROGRAMMES[level] || ACADEMIC_PROGRAMMES.other;
}

export function getProgramme(level: string, fieldOfStudy: string): ProgrammeConfig | undefined {
  const list = getProgrammesForLevel(level);
  const norm = (fieldOfStudy || "").trim().toLowerCase();
  if (!norm) return undefined;
  return list.find((p) => {
    const pn = p.name.toLowerCase();
    return pn === norm || norm.includes(pn) || pn.includes(norm);
  });
}

export function getStagesForProgramme(level: string, fieldOfStudy: string): StageInfo[] {
  const p = getProgramme(level, fieldOfStudy);
  if (p && p.stages.length) return p.stages;
  return [
    { id: "year_1", label: "Early Stage / Year 1", isEarlyStage: true },
    { id: "year_2", label: "Mid Stage / Year 2-3" },
    { id: "year_3", label: "Final Year / Graduating" },
    { id: "completed", label: "Completed" },
  ];
}

export function getSubjectsForProgramme(level: string, fieldOfStudy: string, stageId?: string): string[] {
  const p = getProgramme(level, fieldOfStudy);
  if (!p) return [];
  if (stageId && stageId !== "completed" && p.subjectsByStage[stageId]) {
    return p.subjectsByStage[stageId];
  }
  // When stage is completed or unspecified, return all key subjects across the programme
  const set = new Set<string>();
  for (const [stId, list] of Object.entries(p.subjectsByStage)) {
    if (stId === "completed") continue;
    for (const s of list) set.add(s);
  }
  return Array.from(set);
}

export function getAllowedSkillNamesForProgramme(
  level: string,
  fieldOfStudy: string,
  stage?: string,
): { core: string[]; advanced: string[]; universal: string[]; allAllowed: string[] } {
  const programme = getProgramme(level, fieldOfStudy);
  const core = programme ? programme.coreSkillNames : [];
  const advanced = programme ? programme.advancedSkillNames : [];
  const universal = UNIVERSAL_SKILL_NAMES;
  const allAllowed = Array.from(new Set([...core, ...advanced, ...universal]));
  return { core, advanced, universal, allAllowed };
}
