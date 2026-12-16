window.MASTER_CHECKLIST_DATA = (function () {
  function makeSteps(items) {
    return items.map((text, idx) => ({
      id: 'step_' + idx + '_' + Math.random().toString(36).slice(2, 7),
      text: text,
      done: false
    }));
  }

  const now = Date.now();

  const rawTasks = [
    // 1–16: Placement Preparation 2027
    {
      id: 'pp_01_python',
      track: 'placement',
      title: '1. Python Programming',
      category: 'Core CS & Coding',
      priority: 'high',
      notes: 'Core Python syntax, data structures, OOP, NumPy & Pandas basics.',
      subtasks: makeSteps([
        'Introduction to Python',
        'Variables and Data Types',
        'Operators',
        'Conditional Statements',
        'Loops',
        'Functions',
        'Recursion',
        'Lists',
        'Tuples',
        'Sets',
        'Dictionaries',
        'Strings',
        'List Comprehension',
        'Lambda Functions',
        'Exception Handling',
        'File Handling',
        'Object-Oriented Programming',
        'Modules and Packages',
        'NumPy Basics',
        'Pandas Basics'
      ])
    },
    {
      id: 'pp_02_dsa',
      track: 'placement',
      title: '2. Data Structures & Algorithms (DSA)',
      category: 'Core CS & Coding',
      priority: 'high',
      notes: 'Foundational data structures, sorting/searching, and problem patterns.',
      subtasks: makeSteps([
        'Introduction to DSA',
        'Time and Space Complexity',
        'Arrays',
        'Strings',
        'Linear Search',
        'Binary Search',
        'Bubble Sort',
        'Selection Sort',
        'Insertion Sort',
        'Two Pointers',
        'Hashing',
        'Stack',
        'Queue',
        'Linked Lists',
        'Recursion',
        'Trees (Basics)',
        'Sorting and Searching Problems',
        'Array Manipulation Problems',
        'String Manipulation Problems'
      ])
    },
    {
      id: 'pp_03_sql',
      track: 'placement',
      title: '3. SQL',
      category: 'Core CS & Coding',
      priority: 'high',
      notes: 'Queries, joins, subqueries, CTEs, window functions, and indexing.',
      subtasks: makeSteps([
        'Introduction to SQL',
        'Database Fundamentals',
        'DDL, DML, DQL, DCL, TCL',
        'CREATE, ALTER, DROP',
        'INSERT, UPDATE, DELETE',
        'SELECT',
        'WHERE',
        'ORDER BY',
        'GROUP BY',
        'HAVING',
        'DISTINCT',
        'Aggregate Functions',
        'Primary Key and Foreign Key',
        'Constraints',
        'Joins',
        'Subqueries',
        'Nested Queries',
        'CTE',
        'Window Functions',
        'CASE Statements',
        'Indexing',
        'SQL Practice Problems'
      ])
    },
    {
      id: 'pp_04_dbms',
      track: 'placement',
      title: '4. Database Management System (DBMS)',
      category: 'Core CS & Coding',
      priority: 'medium',
      notes: 'ER modeling, normalization, ACID, transactions, concurrency & indexing.',
      subtasks: makeSteps([
        'Introduction to DBMS',
        'DBMS Architecture',
        'RDBMS',
        'ER Diagrams',
        'Relational Model',
        'Keys',
        'Functional Dependencies',
        'Normalization (1NF–BCNF)',
        'ACID Properties',
        'Transactions',
        'Concurrency Control',
        'Deadlocks',
        'Indexing',
        'SQL vs NoSQL'
      ])
    },
    {
      id: 'pp_05_oop',
      track: 'placement',
      title: '5. Object-Oriented Programming (OOP)',
      category: 'Core CS & Coding',
      priority: 'medium',
      notes: 'Four pillars, overloading vs overriding, access modifiers & real-world examples.',
      subtasks: makeSteps([
        'Classes and Objects',
        'Constructors',
        'Inheritance',
        'Polymorphism',
        'Encapsulation',
        'Abstraction',
        'Method Overloading',
        'Method Overriding',
        'Access Modifiers',
        'Real-world OOP Examples'
      ])
    },
    {
      id: 'pp_06_os',
      track: 'placement',
      title: '6. Operating Systems',
      category: 'Core CS & Coding',
      priority: 'medium',
      notes: 'Processes, threads, scheduling, deadlocks, memory management & synchronization.',
      subtasks: makeSteps([
        'Introduction to OS',
        'Process Management',
        'Thread Management',
        'Process vs Thread',
        'CPU Scheduling',
        'Scheduling Algorithms',
        'Deadlocks',
        'Memory Management',
        'Paging',
        'Segmentation',
        'Virtual Memory',
        'Synchronization',
        'Semaphores'
      ])
    },
    {
      id: 'pp_07_cn',
      track: 'placement',
      title: '7. Computer Networks',
      category: 'Core CS & Coding',
      priority: 'medium',
      notes: 'OSI & TCP/IP models, IP addressing, protocols, DNS, DHCP & routing.',
      subtasks: makeSteps([
        'Introduction to Computer Networks',
        'OSI Model',
        'TCP/IP Model',
        'IP Addressing',
        'TCP vs UDP',
        'HTTP vs HTTPS',
        'DNS',
        'DHCP',
        'Routing',
        'Switching',
        'Network Protocols',
        'Client-Server Architecture'
      ])
    },
    {
      id: 'pp_08_aptitude',
      track: 'placement',
      title: '8. Aptitude & Logical Reasoning',
      category: 'Aptitude & Soft Skills',
      priority: 'high',
      notes: 'Quantitative aptitude, logical puzzles, and data interpretation for online tests.',
      subtasks: makeSteps([
        'Number Systems',
        'Percentages',
        'Profit and Loss',
        'Simple and Compound Interest',
        'Ratio and Proportion',
        'Averages',
        'Time and Work',
        'Pipes and Cisterns',
        'Speed, Distance and Time',
        'Problems on Trains',
        'Probability',
        'Permutations and Combinations',
        'Mixtures and Allegations',
        'Problems on Ages',
        'Number Series',
        'Coding and Decoding',
        'Blood Relations',
        'Direction Sense',
        'Syllogisms',
        'Seating Arrangements',
        'Data Interpretation'
      ])
    },
    {
      id: 'pp_09_coding',
      track: 'placement',
      title: '9. Coding Interview Practice',
      category: 'Core CS & Coding',
      priority: 'high',
      notes: 'Classic interview coding questions and 50+ hands-on problems.',
      subtasks: makeSteps([
        'Pattern Programs',
        'Prime Numbers',
        'Palindrome',
        'Armstrong Numbers',
        'Fibonacci Series',
        'Factorial',
        'Anagrams',
        'Frequency Counting',
        'Duplicate Elements',
        'Array Problems',
        'String Problems',
        'Matrix Operations',
        'Basic Recursion Problems',
        '50+ Coding Problems'
      ])
    },
    {
      id: 'pp_10_ds_ml',
      track: 'placement',
      title: '10. Data Science & Machine Learning',
      category: 'Data Science & Backend',
      priority: 'high',
      notes: 'EDA, preprocessing, classical ML algorithms, evaluation & cross-validation.',
      subtasks: makeSteps([
        'NumPy',
        'Pandas',
        'Matplotlib',
        'Data Cleaning',
        'Data Preprocessing',
        'Exploratory Data Analysis',
        'Supervised Learning',
        'Unsupervised Learning',
        'Linear Regression',
        'Logistic Regression',
        'Decision Trees',
        'Random Forest',
        'KNN',
        'SVM',
        'K-Means Clustering',
        'Overfitting and Underfitting',
        'Model Evaluation',
        'Cross-Validation'
      ])
    },
    {
      id: 'pp_11_backend',
      track: 'placement',
      title: '11. Backend Development',
      category: 'Data Science & Backend',
      priority: 'medium',
      notes: 'REST APIs, FastAPI/Flask, auth, CRUD, PostgreSQL & Git/GitHub.',
      subtasks: makeSteps([
        'REST API',
        'FastAPI',
        'Flask Basics',
        'HTTP Methods',
        'API Requests and Responses',
        'JSON',
        'Authentication',
        'CRUD Operations',
        'PostgreSQL',
        'Database Integration',
        'API Testing',
        'Git',
        'GitHub'
      ])
    },
    {
      id: 'pp_12a_existing_projects',
      track: 'placement',
      title: '12A. Project Prep — Existing Projects ⭐',
      category: 'Projects & Career',
      priority: 'high',
      notes: 'VERY important: strengthen your existing projects first before adding new ones.',
      subtasks: makeSteps([
        'IEEE Vehicle Safety Project',
        'Final-Year EEG Screening Project',
        'Internship Projects'
      ])
    },
    {
      id: 'pp_12b_project_knowledge',
      track: 'placement',
      title: '12B. Project Prep — Project Knowledge & Demo ⭐',
      category: 'Projects & Career',
      priority: 'high',
      notes: 'Be ready to explain every angle clearly in interviews and upload clean repos.',
      subtasks: makeSteps([
        'Explain the problem statement',
        'Explain project objectives',
        'Explain the architecture',
        'Explain technologies used',
        'Explain your individual contribution',
        'Explain algorithms used',
        'Explain database design',
        'Explain implementation',
        'Explain results',
        'Explain challenges faced',
        'Explain limitations',
        'Explain future improvements',
        'Prepare project demonstration',
        'Upload projects to GitHub',
        'Prepare a 2-minute project explanation'
      ])
    },
    {
      id: 'pp_12c_additional_project',
      track: 'placement',
      title: '12C. Project Prep — Additional Project (Optional)',
      category: 'Projects & Career',
      priority: 'low',
      notes: 'Optional: strengthening existing projects is more valuable than unfinished ones.',
      subtasks: makeSteps([
        'Build one Python-based project',
        'Integrate SQL database',
        'Develop REST API',
        'Upload source code to GitHub',
        'Prepare documentation'
      ])
    },
    {
      id: 'pp_13_comm',
      track: 'placement',
      title: '13. Communication Skills',
      category: 'Aptitude & Soft Skills',
      priority: 'medium',
      notes: 'Fluency, technical explanations, JAM, GD & interview confidence.',
      subtasks: makeSteps([
        'Basic English Grammar',
        'Sentence Formation',
        'Vocabulary Building',
        'Spoken English Practice',
        'Reading Practice',
        'Listening Practice',
        'Self-Introduction',
        'Explaining Technical Concepts',
        'Explaining Projects',
        'JAM Practice',
        'Group Discussion',
        'Public Speaking',
        'Mock Interviews',
        'Confidence Building'
      ])
    },
    {
      id: 'pp_14_hr',
      track: 'placement',
      title: '14. HR Interview Preparation',
      category: 'Aptitude & Soft Skills',
      priority: 'medium',
      notes: 'Prepare crisp, authentic answers to common HR & behavioral questions.',
      subtasks: makeSteps([
        'Tell me about yourself',
        'Why should we hire you?',
        'What are your strengths?',
        'What are your weaknesses?',
        'Where do you see yourself in five years?',
        'Why did you choose AI & DS?',
        'Why do you want to join our company?',
        'Explain your internship.',
        'Explain your projects.',
        'Are you willing to relocate?',
        'How do you handle pressure?',
        'Describe a challenging situation.',
        'What are your career goals?',
        'Do you have any questions for us?'
      ])
    },
    {
      id: 'pp_15_resume',
      track: 'placement',
      title: '15. Resume & Professional Profiles',
      category: 'Projects & Career',
      priority: 'high',
      notes: 'ATS-friendly 1-page resume, LinkedIn, GitHub & professional email format.',
      subtasks: makeSteps([
        'Create ATS-friendly resume',
        'Keep resume to one page',
        'Update CGPA',
        'Add internship experience',
        'Add projects',
        'Add technical skills',
        'Add certifications',
        'Update LinkedIn profile',
        'Update GitHub profile',
        'Add project repositories',
        'Write professional LinkedIn headline',
        'Prepare a professional email format'
      ])
    },
    {
      id: 'pp_16_applications',
      track: 'placement',
      title: '16. Placement Applications',
      category: 'Projects & Career',
      priority: 'high',
      notes: 'Campus & off-campus drives, target roles, tracker & online assessments.',
      subtasks: makeSteps([
        'Register for campus drives',
        'Track company eligibility criteria',
        'Apply for off-campus jobs',
        'Apply for internships',
        'Explore Graduate Engineer Trainee roles',
        'Explore Python Developer roles',
        'Explore Data Analyst roles',
        'Explore Junior Data Engineer roles',
        'Explore Backend Developer roles',
        'Explore AI/ML Intern roles',
        'Research companies before interviews',
        'Build a job application tracker',
        'Practise online assessment tests'
      ])
    },

    // 17: GATE DA 2027 – Separate Preparation Tracker
    {
      id: 'gate_01_prob_stats',
      track: 'gate',
      title: 'GATE DA — Probability & Statistics',
      category: 'GATE DA 2027',
      priority: 'high',
      notes: 'GATE DA 2027 separate tracker: core probability, distributions & inference.',
      subtasks: makeSteps([
        'Probability',
        'Random Variables',
        'Distributions',
        'Expectation and Variance',
        'Conditional Probability',
        "Bayes' Theorem",
        'Descriptive Statistics',
        'Sampling',
        'Hypothesis Testing'
      ])
    },
    {
      id: 'gate_02_linalg',
      track: 'gate',
      title: 'GATE DA — Linear Algebra',
      category: 'GATE DA 2027',
      priority: 'high',
      notes: 'GATE DA 2027 separate tracker: matrices, eigenvalues & decompositions.',
      subtasks: makeSteps([
        'Matrices',
        'Determinants',
        'Rank',
        'Systems of Linear Equations',
        'Eigenvalues and Eigenvectors',
        'Matrix Decomposition'
      ])
    },
    {
      id: 'gate_03_calculus',
      track: 'gate',
      title: 'GATE DA — Calculus & Optimization',
      category: 'GATE DA 2027',
      priority: 'medium',
      notes: 'GATE DA 2027 separate tracker: limits, derivatives, maxima/minima & optimization.',
      subtasks: makeSteps([
        'Limits',
        'Continuity',
        'Differentiation',
        'Partial Derivatives',
        'Maxima and Minima',
        'Optimization'
      ])
    },
    {
      id: 'gate_04_prog_dsa',
      track: 'gate',
      title: 'GATE DA — Programming & DSA',
      category: 'GATE DA 2027',
      priority: 'high',
      notes: 'GATE DA 2027 separate tracker: Python, data structures & graph algorithms.',
      subtasks: makeSteps([
        'Python Programming',
        'Basic Data Structures',
        'Algorithms',
        'Searching',
        'Sorting',
        'Graph Algorithms'
      ])
    },
    {
      id: 'gate_05_dbms_dw',
      track: 'gate',
      title: 'GATE DA — Database Management & Warehousing',
      category: 'GATE DA 2027',
      priority: 'medium',
      notes: 'GATE DA 2027 separate tracker: relational algebra, SQL, normalization & warehousing.',
      subtasks: makeSteps([
        'Relational Model',
        'SQL',
        'ER Model',
        'Relational Algebra',
        'Normalization',
        'Data Warehousing'
      ])
    },
    {
      id: 'gate_06_ml',
      track: 'gate',
      title: 'GATE DA — Machine Learning',
      category: 'GATE DA 2027',
      priority: 'high',
      notes: 'GATE DA 2027 separate tracker: regression, classification, clustering & PCA.',
      subtasks: makeSteps([
        'Linear Regression',
        'Logistic Regression',
        'Classification',
        'Decision Trees',
        'SVM',
        'KNN',
        'Clustering',
        'PCA',
        'Model Evaluation'
      ])
    },
    {
      id: 'gate_07_ai',
      track: 'gate',
      title: 'GATE DA — Artificial Intelligence',
      category: 'GATE DA 2027',
      priority: 'medium',
      notes: 'GATE DA 2027 separate tracker: search, logic, reasoning & Bayesian networks.',
      subtasks: makeSteps([
        'Search Algorithms',
        'Logic',
        'Reasoning',
        'Bayesian Networks',
        'Knowledge Representation'
      ])
    },
    {
      id: 'gate_08_practice',
      track: 'gate',
      title: 'GATE DA — GATE Practice & Revision',
      category: 'GATE DA 2027',
      priority: 'high',
      notes: 'GATE DA 2027 separate tracker: PYQs, subject tests, full mocks & error logs.',
      subtasks: makeSteps([
        'Previous Year Questions',
        'Subject-wise Tests',
        'Full-length Mock Tests',
        'Formula Revision',
        'Error Analysis'
      ])
    },

    // Final Recommendations: Routine Targets
    {
      id: 'rec_mock_interviews',
      track: 'habits',
      title: 'Mock Interviews (Target: 2 per week)',
      category: 'Routine Targets',
      priority: 'high',
      notes: 'Recommended weekly habit — complete 2 mock interviews every week (reset steps weekly).',
      subtasks: makeSteps([
        'Mock Interview #1 this week',
        'Mock Interview #2 this week'
      ])
    },
    {
      id: 'rec_coding_practice',
      track: 'habits',
      title: 'Daily Coding Practice (Target: 1–2 problems/day)',
      category: 'Routine Targets',
      priority: 'high',
      notes: 'Recommended daily habit — solve 1–2 coding problems daily (7-day weekly tracker).',
      subtasks: makeSteps([
        'Monday (1–2 problems)',
        'Tuesday (1–2 problems)',
        'Wednesday (1–2 problems)',
        'Thursday (1–2 problems)',
        'Friday (1–2 problems)',
        'Saturday (1–2 problems)',
        'Sunday (1–2 problems)'
      ])
    },
    {
      id: 'rec_job_apps',
      track: 'habits',
      title: 'Job Applications (Target: 5–10 per week)',
      category: 'Routine Targets',
      priority: 'high',
      notes: 'Recommended weekly habit — submit 5–10 relevant applications each week.',
      subtasks: makeSteps([
        'Application #1',
        'Application #2',
        'Application #3',
        'Application #4',
        'Application #5',
        'Application #6',
        'Application #7',
        'Application #8',
        'Application #9',
        'Application #10'
      ])
    }
  ];

  return rawTasks.map((t, index) => ({
    id: t.id,
    track: t.track,
    title: t.title,
    category: t.category,
    priority: t.priority,
    dueDate: '',
    notes: t.notes,
    status: 'todo',
    progress: 0,
    subtasks: t.subtasks,
    createdAt: now - (rawTasks.length - index) * 1000,
    updatedAt: now - (rawTasks.length - index) * 1000
  }));
})();

