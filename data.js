// ============================================================
// KURA DATA STORE — All app data, state management
// Sematech Developers
// ============================================================

window.KuraDB = {
  // ---- AUTH ----
  currentUser: null,

  users: [
    {
      id: 'u1', name: 'Amara Nakato', username: 'amara_n', university: 'Makerere University',
      course: 'Computer Science', year: 3, avatar: 'AN', avatarColor: '#00c896',
      bio: 'CS student. Building things. Loves chess and East African tech scene.',
      followers: 142, following: 89, points: 1240, verified: true,
      location: 'Kampala, Uganda', joined: '2022-09-01'
    },
    {
      id: 'u2', name: 'Jabari Omondi', username: 'jabari_o', university: 'University of Nairobi',
      course: 'Engineering', year: 2, avatar: 'JO', avatarColor: '#ff6b35',
      bio: 'Engineering student. Football. Nairobi born.',
      followers: 98, following: 120, points: 870, verified: true,
      location: 'Nairobi, Kenya', joined: '2023-01-15'
    },
    {
      id: 'u3', name: 'Zawadi Mwangi', username: 'zawadi_m', university: 'University of Dar es Salaam',
      course: 'Medicine', year: 4, avatar: 'ZM', avatarColor: '#a855f7',
      bio: 'Future doctor. Research. Community health advocate.',
      followers: 210, following: 67, points: 2100, verified: true,
      location: 'Dar es Salaam, Tanzania', joined: '2021-08-20'
    },
    {
      id: 'u4', name: 'Kofi Mensah', username: 'kofi_m', university: 'Kyambogo University',
      course: 'Business Administration', year: 1, avatar: 'KM', avatarColor: '#f59e0b',
      bio: 'First year. Entrepreneur at heart. Music producer.',
      followers: 45, following: 200, points: 320, verified: false,
      location: 'Kampala, Uganda', joined: '2024-02-01'
    },
    {
      id: 'u5', name: 'Nia Asante', username: 'nia_a', university: 'Makerere University',
      course: 'Law', year: 3, avatar: 'NA', avatarColor: '#ec4899',
      bio: 'Law student. Human rights. Writing and advocacy.',
      followers: 188, following: 94, points: 1560, verified: true,
      location: 'Kampala, Uganda', joined: '2022-09-01'
    }
  ],

  // ---- POSTS / FEED ----
  posts: [
    {
      id: 'p1', userId: 'u3', type: 'post',
      content: 'Just finished my final year research paper on malaria prevention in rural communities. 47 pages of pure dedication 🔥 The journey was tough but worth it. Big thanks to my Study Tribe for keeping me accountable!',
      likes: 89, comments: 24, shares: 12, timestamp: Date.now() - 3600000,
      tags: ['research', 'medicine', 'milestone'], university: 'University of Dar es Salaam'
    },
    {
      id: 'p2', userId: 'u1', type: 'post',
      content: 'The CS department at Makerere just announced a new AI lab opening next semester. Finally some real infrastructure for us! Who else is excited? This could change things for the tech scene here.',
      likes: 134, comments: 41, shares: 28, timestamp: Date.now() - 7200000,
      tags: ['tech', 'AI', 'Makerere'], university: 'Makerere University'
    },
    {
      id: 'p3', userId: 'u2', type: 'post',
      content: 'Engineering students — reminder that the inter-university bridge building competition deadline is this Friday! Team from UoN already submitted preliminary designs. Let\'s go 💪',
      likes: 56, comments: 18, shares: 9, timestamp: Date.now() - 10800000,
      tags: ['engineering', 'competition', 'deadline'], university: 'University of Nairobi'
    },
    {
      id: 'p4', userId: 'u5', type: 'post',
      content: 'Honest question: how do you manage law school readings AND maintain a social life? Currently drowning in case studies and I miss sunlight. Any advice from seniors? 😭',
      likes: 203, comments: 67, shares: 5, timestamp: Date.now() - 14400000,
      tags: ['lawschool', 'balance', 'help'], university: 'Makerere University'
    },
    {
      id: 'p5', userId: 'u4', type: 'post',
      content: 'Successfully sold my Year 1 Economics textbooks on KURA Marketplace — got 45,000 UGX within 2 hours! Someone else bought my Statistics notes too. This marketplace is literally paying my transport money 😂',
      likes: 78, comments: 31, shares: 15, timestamp: Date.now() - 18000000,
      tags: ['marketplace', 'win', 'money'], university: 'Kyambogo University'
    }
  ],

  // ---- STUDY TRIBES ----
  tribes: [
    {
      id: 't1', name: 'Code Warriors', subject: 'Computer Science',
      members: ['u1', 'u4'], maxMembers: 8, currentMembers: 6,
      description: 'A tribe for CS students across East Africa. Daily coding challenges, exam prep, and project collaboration.',
      university: 'Cross-University', meetingDays: 'Mon, Wed, Fri',
      progress: 72, goalsCompleted: 18, totalGoals: 25,
      level: 'Advanced', avatar: '💻', points: 4200
    },
    {
      id: 't2', name: 'MedSquad', subject: 'Medicine',
      members: ['u3'], maxMembers: 6, currentMembers: 4,
      description: 'Medical students supporting each other through the hardest years. Anatomy, pathology, clinical skills.',
      university: 'Cross-University', meetingDays: 'Tue, Thu, Sat',
      progress: 85, goalsCompleted: 34, totalGoals: 40,
      level: 'Expert', avatar: '🏥', points: 7800
    },
    {
      id: 't3', name: 'Legal Eagles', subject: 'Law',
      members: ['u5'], maxMembers: 8, currentMembers: 5,
      description: 'Law students grinding through case studies and moots together. All years welcome.',
      university: 'Makerere University', meetingDays: 'Mon, Thu',
      progress: 60, goalsCompleted: 12, totalGoals: 20,
      level: 'Intermediate', avatar: '⚖️', points: 2900
    },
    {
      id: 't4', name: 'Business Builders', subject: 'Business',
      members: ['u4'], maxMembers: 8, currentMembers: 3,
      description: 'Future entrepreneurs. Business case studies, startup ideas, and finance basics.',
      university: 'Cross-University', meetingDays: 'Wed, Sat',
      progress: 40, goalsCompleted: 6, totalGoals: 15,
      level: 'Beginner', avatar: '📊', points: 980
    }
  ],

  // ---- ASKURA QUESTIONS ----
  questions: [
    {
      id: 'q1', userId: 'u4', subject: 'Mathematics',
      title: 'How do you solve differential equations using the integrating factor method?',
      body: 'I have an exam tomorrow and I keep getting confused after setting up the integrating factor. Can someone walk me through a clear example?',
      answers: 8, views: 234, votes: 45, solved: true,
      timestamp: Date.now() - 3600000, tags: ['calculus', 'differential-equations', 'exam-prep'],
      university: 'Kyambogo University', year: 1
    },
    {
      id: 'q2', userId: 'u1', subject: 'Computer Science',
      title: 'Best resources for learning data structures and algorithms for interviews?',
      body: 'Preparing for internship applications. What resources have actually worked for you? Books, online platforms, anything.',
      answers: 15, views: 891, votes: 112, solved: false,
      timestamp: Date.now() - 86400000, tags: ['DSA', 'internships', 'career'],
      university: 'Makerere University', year: 3
    },
    {
      id: 'q3', userId: 'u5', subject: 'Law',
      title: 'Understanding the doctrine of promissory estoppel in Ugandan contract law',
      body: 'Our lecturer barely covered this. I\'ve read the textbook but I\'m confused about how it differs from consideration. Anyone who\'s done Contract II recently?',
      answers: 6, views: 178, votes: 34, solved: false,
      timestamp: Date.now() - 172800000, tags: ['contract-law', 'Uganda', 'year3'],
      university: 'Makerere University', year: 3
    },
    {
      id: 'q4', userId: 'u2', subject: 'Engineering',
      title: 'Structural analysis — method of sections vs method of joints?',
      body: 'When do you use each method for truss analysis? I get confused about which one is more efficient for different scenarios.',
      answers: 11, views: 445, votes: 67, solved: true,
      timestamp: Date.now() - 259200000, tags: ['structures', 'engineering', 'year2'],
      university: 'University of Nairobi', year: 2
    },
    {
      id: 'q5', userId: 'u3', subject: 'Medicine',
      title: 'Pharmacology mnemonics for beta blockers — what works for you?',
      body: 'We have pharmacology finals in 3 weeks. I need good mnemonics for beta blocker side effects and contraindications. Share what helped you!',
      answers: 22, views: 1240, votes: 189, solved: false,
      timestamp: Date.now() - 345600000, tags: ['pharmacology', 'mnemonics', 'finals'],
      university: 'University of Dar es Salaam', year: 4
    }
  ],

  // ---- MARKETPLACE ----
  listings: [
    {
      id: 'l1', userId: 'u1', title: 'Data Structures & Algorithms - Cormen 4th Ed',
      category: 'textbooks', price: 45000, currency: 'UGX',
      condition: 'Good', description: 'Used for 1 semester. Some highlights but all text intact. Great book.',
      university: 'Makerere University', timestamp: Date.now() - 7200000, sold: false,
      image: '📚', views: 23
    },
    {
      id: 'l2', userId: 'u5', title: 'Law Year 1 & 2 Notes Bundle — Complete',
      category: 'notes', price: 30000, currency: 'UGX',
      condition: 'New', description: 'Handwritten and typed notes for Constitutional, Contract, Tort, and Criminal Law. Very organized.',
      university: 'Makerere University', timestamp: Date.now() - 14400000, sold: false,
      image: '📝', views: 67
    },
    {
      id: 'l3', userId: 'u4', title: 'Scientific Calculator — Casio fx-991ES',
      category: 'equipment', price: 25000, currency: 'UGX',
      condition: 'Good', description: 'Works perfectly. Selling because I graduated to a graphing calculator.',
      university: 'Kyambogo University', timestamp: Date.now() - 21600000, sold: false,
      image: '🧮', views: 34
    },
    {
      id: 'l4', userId: 'u2', title: 'Tutoring — Engineering Mathematics (Year 1-2)',
      category: 'tutoring', price: 15000, currency: 'UGX/hr',
      condition: null, description: 'I scored A in Eng Maths 1 & 2. Happy to tutor online or in person. Flexible schedule.',
      university: 'University of Nairobi', timestamp: Date.now() - 28800000, sold: false,
      image: '🎓', views: 89
    },
    {
      id: 'l5', userId: 'u3', title: 'Anatomy Atlas — Netter\'s 7th Edition',
      category: 'textbooks', price: 120000, currency: 'UGX',
      condition: 'Very Good', description: 'Minimal notes. All plates intact. This book is gold for med students.',
      university: 'University of Dar es Salaam', timestamp: Date.now() - 36000000, sold: false,
      image: '📖', views: 156
    }
  ],

  // ---- OPPORTUNITIES ----
  opportunities: [
    {
      id: 'o1', title: 'Google Generation Scholarship 2025',
      type: 'scholarship', provider: 'Google',
      description: 'Full scholarship for CS students in Africa. Includes mentorship, networking events, and career development.',
      deadline: '2025-03-31', amount: 'Full Tuition + Stipend',
      eligibility: ['CS', 'IT', 'Engineering'], year: [2, 3, 4],
      link: '#', country: 'All Africa', tags: ['google', 'CS', 'tech'],
      urgent: true, applicants: 2400
    },
    {
      id: 'o2', title: 'KPMG East Africa Graduate Program',
      type: 'internship', provider: 'KPMG',
      description: 'Paid internship at KPMG offices in Kampala, Nairobi, or Dar. 3-month program with possible employment.',
      deadline: '2025-04-15', amount: 'Paid',
      eligibility: ['Business', 'Accounting', 'Finance', 'Economics'], year: [3, 4],
      link: '#', country: 'Uganda, Kenya, Tanzania', tags: ['finance', 'accounting', 'graduate'],
      urgent: false, applicants: 1200
    },
    {
      id: 'o3', title: 'African Leadership University Research Grant',
      type: 'grant', provider: 'ALU',
      description: 'Research grant for undergraduate students working on Africa-focused development research.',
      deadline: '2025-05-01', amount: '$2,000 USD',
      eligibility: ['All courses'], year: [2, 3, 4],
      link: '#', country: 'All Africa', tags: ['research', 'development', 'grant'],
      urgent: false, applicants: 380
    },
    {
      id: 'o4', title: 'MTN MoMo Fintech Challenge 2025',
      type: 'competition', provider: 'MTN Uganda',
      description: 'Build innovative fintech solutions using MTN Mobile Money APIs. Cash prizes and incubation support.',
      deadline: '2025-02-28', amount: 'UGX 50,000,000 prize pool',
      eligibility: ['CS', 'IT', 'Business', 'Engineering'], year: [1, 2, 3, 4],
      link: '#', country: 'Uganda', tags: ['fintech', 'mobile-money', 'startup'],
      urgent: true, applicants: 670
    },
    {
      id: 'o5', title: 'Equity Afia Medical Internship Program',
      type: 'internship', provider: 'Equity Group Foundation',
      description: 'Clinical internship placements across East Africa for medical and nursing students.',
      deadline: '2025-06-30', amount: 'Stipend provided',
      eligibility: ['Medicine', 'Nursing', 'Public Health'], year: [4, 5, 6],
      link: '#', country: 'Kenya, Uganda, Tanzania, Rwanda', tags: ['medicine', 'clinical', 'health'],
      urgent: false, applicants: 890
    }
  ],

  // ---- EVENTS ----
  events: [
    {
      id: 'ev1', userId: 'u1', title: 'Hackathon: Build for Uganda 2025',
      description: 'A 48-hour hackathon for students to build tech solutions for local challenges. Teams of 3-5. Food and prizes provided!',
      date: '2025-03-15', time: '08:00 AM', location: 'Makerere Innovation Hub',
      university: 'Makerere University', category: 'Tech',
      attending: 87, interested: 234, free: true, image: '💻'
    },
    {
      id: 'ev2', userId: 'u5', title: 'Legal Aid Clinic — Know Your Rights',
      description: 'Free legal advice session for students. Moot court demonstrations and Q&A with practicing advocates.',
      date: '2025-02-28', time: '02:00 PM', location: 'Law Faculty, Room 104',
      university: 'Makerere University', category: 'Academic',
      attending: 45, interested: 120, free: true, image: '⚖️'
    },
    {
      id: 'ev3', userId: 'u2', title: 'East Africa Tech Summit — Student Edition',
      description: 'Annual cross-university tech conference. Speakers from Google, Andela, Flutterwave. Networking and workshops.',
      date: '2025-03-22', time: '09:00 AM', location: 'University of Nairobi, Taifa Hall',
      university: 'Cross-University', category: 'Career',
      attending: 340, interested: 890, free: false, price: 500, currency: 'KES', image: '🌍'
    },
    {
      id: 'ev4', userId: 'u3', title: 'Medical Research Symposium',
      description: 'Undergraduate research presentations. Submit your paper to present. Great for CV and networking with professors.',
      date: '2025-04-05', time: '10:00 AM', location: 'Medical School Auditorium',
      university: 'University of Dar es Salaam', category: 'Academic',
      attending: 120, interested: 280, free: true, image: '🔬'
    }
  ],

  // ---- ARENA COMPETITIONS ----
  arenaCompetitions: [
    {
      id: 'a1', title: 'Weekly General Knowledge Battle',
      type: 'quiz', status: 'live',
      participants: 1240, universities: 12,
      leaderboard: [
        { university: 'Makerere University', score: 8920, rank: 1 },
        { university: 'University of Nairobi', score: 8450, rank: 2 },
        { university: 'University of Dar es Salaam', score: 7890, rank: 3 },
        { university: 'Kyambogo University', score: 6720, rank: 4 },
        { university: 'Nkumba University', score: 5430, rank: 5 }
      ],
      endsIn: Date.now() + 86400000 * 2
    },
    {
      id: 'a2', title: 'CS Coding Challenge — Week 8',
      type: 'coding', status: 'live',
      participants: 340, universities: 8,
      leaderboard: [
        { university: 'Makerere University', score: 4200, rank: 1 },
        { university: 'UEAB', score: 3900, rank: 2 },
        { university: 'Strathmore University', score: 3400, rank: 3 }
      ],
      endsIn: Date.now() + 86400000 * 4
    }
  ],

  // ---- DEALS ----
  deals: [
    {
      id: 'd1', name: 'Cafe Javas', discount: '15% off for students',
      category: 'Food', location: 'Garden City, Kampala',
      university: 'All Kampala', verified: true, icon: '☕'
    },
    {
      id: 'd2', name: 'Ubernet Cyber Cafe', discount: '30% off printing',
      category: 'Services', location: 'Makerere Hill Road',
      university: 'Makerere University', verified: true, icon: '🖨️'
    },
    {
      id: 'd3', name: 'Chicken Tonight', discount: 'Free drink with meal',
      category: 'Food', location: 'Wandegeya, Kampala',
      university: 'All Kampala', verified: true, icon: '🍗'
    },
    {
      id: 'd4', name: 'Riders Boda App', discount: '500 UGX off first 5 rides',
      category: 'Transport', location: 'Kampala',
      university: 'All Kampala', verified: true, icon: '🛵'
    }
  ],

  // ---- NOTIFICATIONS ----
  notifications: [
    {
      id: 'n1', type: 'tribe', message: 'Code Warriors study session starts in 30 minutes',
      timestamp: Date.now() - 1800000, read: false, icon: '💻'
    },
    {
      id: 'n2', type: 'answer', message: 'Zawadi Mwangi answered your question about differential equations',
      timestamp: Date.now() - 3600000, read: false, icon: '✅'
    },
    {
      id: 'n3', type: 'opportunity', message: 'New: Google Generation Scholarship matches your profile',
      timestamp: Date.now() - 7200000, read: true, icon: '🎯'
    },
    {
      id: 'n4', type: 'like', message: 'Jabari Omondi and 12 others liked your post',
      timestamp: Date.now() - 10800000, read: true, icon: '❤️'
    },
    {
      id: 'n5', type: 'marketplace', message: 'Someone is interested in your Data Structures textbook',
      timestamp: Date.now() - 14400000, read: true, icon: '🛒'
    }
  ],

  // ---- MESSAGES ----
  messages: {
    'u2': [
      { from: 'u2', text: 'Hey! Saw your post about the CS lab. That\'s huge!', time: Date.now() - 3600000 },
      { from: 'me', text: 'Right?! Long overdue. Are you attending the Tech Summit?', time: Date.now() - 3500000 },
      { from: 'u2', text: 'Definitely. Already registered. We should link up there!', time: Date.now() - 3400000 }
    ],
    'u3': [
      { from: 'u3', text: 'Congrats on getting into Code Warriors tribe!', time: Date.now() - 86400000 },
      { from: 'me', text: 'Thank you! Looking forward to studying with you guys.', time: Date.now() - 86300000 }
    ]
  },

  // ---- WALL (ANONYMOUS) ----
  wallPosts: [
    {
      id: 'w1', anonymous: true,
      content: 'Struggling with imposter syndrome in third year. Everyone around me seems to understand the material so well and I feel like I\'m pretending. Is this normal?',
      support: 234, comments: 45, timestamp: Date.now() - 7200000,
      university: 'Makerere University', tag: 'mental-health'
    },
    {
      id: 'w2', anonymous: true,
      content: 'My campus accommodation has no running water for the 3rd week. The university isn\'t responding. Anyone else dealing with this? What are our rights?',
      support: 189, comments: 67, timestamp: Date.now() - 14400000,
      university: 'Makerere University', tag: 'campus-life'
    },
    {
      id: 'w3', anonymous: false, userId: 'u5',
      content: 'Honest reminder: your degree does not define your worth. I almost dropped out in second year. Now in third year and things are different. Hold on.',
      support: 456, comments: 89, timestamp: Date.now() - 21600000,
      university: 'All Universities', tag: 'encouragement'
    }
  ],

  // ---- PAST PAPERS ----
  papers: [
    {
      id: 'pp1', subject: 'Data Structures & Algorithms', university: 'Makerere University',
      year: 2023, semester: 'Semester 2', course: 'Computer Science',
      uploadedBy: 'u1', downloads: 234, rating: 4.8, fileSize: '2.3 MB'
    },
    {
      id: 'pp2', subject: 'Contract Law', university: 'Makerere University',
      year: 2023, semester: 'Semester 1', course: 'Law',
      uploadedBy: 'u5', downloads: 178, rating: 4.6, fileSize: '1.8 MB'
    },
    {
      id: 'pp3', subject: 'Human Anatomy — Year 2', university: 'University of Dar es Salaam',
      year: 2022, semester: 'Semester 2', course: 'Medicine',
      uploadedBy: 'u3', downloads: 445, rating: 4.9, fileSize: '4.1 MB'
    },
    {
      id: 'pp4', subject: 'Engineering Mathematics II', university: 'University of Nairobi',
      year: 2023, semester: 'Semester 1', course: 'Engineering',
      uploadedBy: 'u2', downloads: 312, rating: 4.7, fileSize: '3.2 MB'
    }
  ],

  // ---- CITY GUIDE ----
  cityGuide: [
    {
      id: 'cg1', category: 'Food', name: 'Wandegeya Market',
      description: 'Cheapest food near Makerere. Rolex, chips, everything. 2,000-5,000 UGX meals.',
      location: 'Wandegeya', rating: 4.7, reviews: 234,
      university: 'Makerere University', verified: true, icon: '🍽️'
    },
    {
      id: 'cg2', category: 'Study', name: 'National Library of Uganda',
      description: 'Best quiet study space in Kampala. Free wifi. Open till 10pm on weekdays.',
      location: 'Buganda Road, Kampala', rating: 4.5, reviews: 178,
      university: 'All Kampala', verified: true, icon: '📚'
    },
    {
      id: 'cg3', category: 'Transport', name: 'Makerere to Town Taxi Route',
      description: 'Board at the main gate. Should be 700-1000 UGX. Don\'t pay more. Takes 20 mins off-peak.',
      location: 'Makerere Gate', rating: 4.2, reviews: 445,
      university: 'Makerere University', verified: true, icon: '🚕'
    },
    {
      id: 'cg4', category: 'Health', name: 'Mulago Student Clinic',
      description: 'Free consultations for students with valid ID. Malaria tests, basic meds. Usually fast.',
      location: 'Mulago Hill', rating: 3.9, reviews: 89,
      university: 'Makerere University', verified: true, icon: '🏥'
    }
  ],

  // ---- HELPERS ----
  getUser(id) { return this.users.find(u => u.id === id); },
  getUserPosts(id) { return this.posts.filter(p => p.userId === id); },
  getUnreadNotifications() { return this.notifications.filter(n => !n.read).length; },

  timeAgo(ts) {
    const diff = Date.now() - ts;
    if (diff < 60000) return 'just now';
    if (diff < 3600000) return Math.floor(diff / 60000) + 'm ago';
    if (diff < 86400000) return Math.floor(diff / 3600000) + 'h ago';
    return Math.floor(diff / 86400000) + 'd ago';
  },

  formatCurrency(amount, currency = 'UGX') {
    return currency + ' ' + amount.toLocaleString();
  }
};

// Set logged in user
window.KuraDB.currentUser = window.KuraDB.users[0];
