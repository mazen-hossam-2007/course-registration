/**
 * js/data.js
 * Centralized sample data for the CAMPUS Student Course Registration System.
 *
 * NOTE: This front-end-only implementation stores D1 (Users), D2 (Courses),
 * and D3 (Registrations) in browser localStorage as a prototype substitute.
 * It is NOT a secure production database or authentication server.
 */

(function (global) {
  'use strict';

  var SEED_DEPARTMENTS = [
    {
      deptId: 'DEPT-CS',
      name: 'Computer Science',
      location: 'Turing Hall, Floor 2'
    },
    {
      deptId: 'DEPT-MATH',
      name: 'Mathematics & Statistics',
      location: 'Euler Science Center, Floor 1'
    },
    {
      deptId: 'DEPT-EE',
      name: 'Electrical Engineering',
      location: 'Maxwell Engineering Wing, Floor 3'
    },
    {
      deptId: 'DEPT-BUS',
      name: 'Business Administration',
      location: 'Commerce Pavilion, Floor 1'
    },
    {
      deptId: 'DEPT-HUM',
      name: 'Humanities & Communication',
      location: 'Founders Arts Building, Floor 2'
    }
  ];

  var SEED_LECTURERS = [
    {
      lecturerId: 'LEC-101',
      personID: 'PER-L101',
      name: 'Mazen Hossam',
      phone: '+1 (555) 310-4401',
      subject: 'Algorithms & Data Structures',
      rate: 95,
      deptId: 'DEPT-CS'
    },
    {
      lecturerId: 'LEC-102',
      personID: 'PER-L102',
      name: 'Mohamed Mahmoud',
      phone: '+1 (555) 310-4402',
      subject: 'Database & Distributed Systems',
      rate: 98,
      deptId: 'DEPT-CS'
    },
    {
      lecturerId: 'LEC-103',
      personID: 'PER-L103',
      name: 'Mohamed Sameh',
      phone: '+1 (555) 310-4403',
      subject: 'Linear Algebra & Stochastic Calculus',
      rate: 92,
      deptId: 'DEPT-MATH'
    },
    {
      lecturerId: 'LEC-104',
      personID: 'PER-L104',
      name: 'Mohamed Shemar',
      phone: '+1 (555) 310-4404',
      subject: 'Digital Systems & Logic Design',
      rate: 90,
      deptId: 'DEPT-EE'
    },
    {
      lecturerId: 'LEC-105',
      personID: 'PER-L105',
      name: 'Mohamed Moatmed',
      phone: '+1 (555) 310-4405',
      subject: 'Organizational Strategy & Ethics',
      rate: 89,
      deptId: 'DEPT-BUS'
    },
    {
      lecturerId: 'LEC-106',
      personID: 'PER-L106',
      name: 'Marwan Walid',
      phone: '+1 (555) 310-4406',
      subject: 'Academic Rhetoric & Technical Writing',
      rate: 94,
      deptId: 'DEPT-HUM'
    },
    {
      lecturerId: 'LEC-107',
      personID: 'PER-L107',
      name: 'Mazen Abd el Gawad',
      phone: '+1 (555) 310-4407',
      subject: 'Operating Systems & Software Engineering',
      rate: 96,
      deptId: 'DEPT-CS'
    }
  ];

  // D1 Users (Person -> Student / Admin)
  // Demo credentials only; never store real passwords in client code.
  var SEED_USERS = [
    {
      personID: 'PER-S2026001',
      role: 'student',
      studentId: 'STU2026001',
      password: 'student123',
      name: 'Layla Al-Mansoor',
      phone: '+1 (555) 234-8910',
      level: 'Year 3',
      gpa: 3.74,
      completedCourses: ['CS101', 'CS102', 'MATH101', 'ENG101']
    },
    {
      personID: 'PER-A1001',
      role: 'admin',
      adminId: 'ADM1001',
      password: 'admin123',
      name: 'Mostafa Mohamed',
      phone: '+1 (555) 234-0100',
      adminRole: 'University Registrar'
    }
  ];

  // D2 Courses (Course -> Section)
  var SEED_COURSES = [
    {
      courseCode: 'CS201',
      title: 'Data Structures & Algorithms',
      creditHours: 4,
      description:
        'Design and analysis of fundamental data structures including trees, heaps, hash tables, graphs, and asymptotic complexity.',
      deptId: 'DEPT-CS',
      lecturerId: 'LEC-101',
      prerequisites: ['CS102'],
      sections: [
        {
          sectionId: 'SEC-CS201-01',
          sectionNo: '01',
          room: 'Turing B-204',
          schedule: { days: ['Sat', 'Mon'], start: '09:00', end: '10:30' },
          capacity: 35,
          enrolled: 31
        }
      ]
    },
    {
      courseCode: 'CS205',
      title: 'Database Management Systems',
      creditHours: 3,
      description:
        'Relational modeling, SQL query optimization, normalization, transaction isolation, indexing, and storage engine architecture.',
      deptId: 'DEPT-CS',
      lecturerId: 'LEC-102',
      prerequisites: ['CS102'],
      sections: [
        {
          sectionId: 'SEC-CS205-01',
          sectionNo: '01',
          room: 'Turing L-105',
          schedule: { days: ['Sat', 'Mon'], start: '09:00', end: '10:30' },
          capacity: 30,
          enrolled: 18
        }
      ]
    },
    {
      courseCode: 'CS215',
      title: 'Computer Networks',
      creditHours: 3,
      description:
        'Layered network architecture, TCP/IP protocol suite, routing algorithms, congestion control, and socket programming.',
      deptId: 'DEPT-CS',
      lecturerId: 'LEC-101',
      prerequisites: ['CS102'],
      sections: [
        {
          sectionId: 'SEC-CS215-01',
          sectionNo: '01',
          room: 'Turing N-210',
          schedule: { days: ['Sun'], start: '13:00', end: '15:30' },
          capacity: 32,
          enrolled: 29
        }
      ]
    },
    {
      courseCode: 'CS301',
      title: 'Operating Systems',
      creditHours: 4,
      description:
        'Process scheduling, concurrency and synchronization primitives, virtual memory management, file systems, and kernel architecture.',
      deptId: 'DEPT-CS',
      lecturerId: 'LEC-107',
      prerequisites: ['CS201'],
      sections: [
        {
          sectionId: 'SEC-CS301-01',
          sectionNo: '01',
          room: 'Turing B-301',
          schedule: { days: ['Tue', 'Thu'], start: '15:30', end: '17:00' },
          capacity: 30,
          enrolled: 19
        }
      ]
    },
    {
      courseCode: 'CS310',
      title: 'Software Engineering',
      creditHours: 3,
      description:
        'Requirements specification, UML modeling, modular architecture, automated testing strategies, and iterative software delivery.',
      deptId: 'DEPT-CS',
      lecturerId: 'LEC-107',
      prerequisites: ['CS102'],
      sections: [
        {
          sectionId: 'SEC-CS310-01',
          sectionNo: '01',
          room: 'Turing B-102',
          schedule: { days: ['Sun', 'Wed'], start: '11:00', end: '12:15' },
          capacity: 25,
          enrolled: 25
        }
      ]
    },
    {
      courseCode: 'MATH202',
      title: 'Linear Algebra & Matrices',
      creditHours: 3,
      description:
        'Vector spaces, linear transformations, eigenvalues, orthogonality, singular value decomposition, and computational applications.',
      deptId: 'DEPT-MATH',
      lecturerId: 'LEC-103',
      prerequisites: ['MATH101'],
      sections: [
        {
          sectionId: 'SEC-MATH202-01',
          sectionNo: '01',
          room: 'Euler S-112',
          schedule: { days: ['Sun', 'Tue'], start: '10:00', end: '11:30' },
          capacity: 40,
          enrolled: 37
        }
      ]
    },
    {
      courseCode: 'MATH215',
      title: 'Discrete Mathematics',
      creditHours: 3,
      description:
        'Propositional logic, mathematical induction, combinatorics, recurrence relations, graph theory, and modular arithmetic.',
      deptId: 'DEPT-MATH',
      lecturerId: 'LEC-103',
      prerequisites: ['MATH101'],
      sections: [
        {
          sectionId: 'SEC-MATH215-01',
          sectionNo: '01',
          room: 'Euler S-108',
          schedule: { days: ['Sat', 'Wed'], start: '11:00', end: '12:30' },
          capacity: 35,
          enrolled: 21
        }
      ]
    },
    {
      courseCode: 'MATH304',
      title: 'Probability & Stochastic Models',
      creditHours: 3,
      description:
        'Probability spaces, random variables, Markov chains, Poisson processes, and statistical inference for engineering applications.',
      deptId: 'DEPT-MATH',
      lecturerId: 'LEC-103',
      prerequisites: ['MATH101', 'MATH202'],
      sections: [
        {
          sectionId: 'SEC-MATH304-01',
          sectionNo: '01',
          room: 'Euler S-204',
          schedule: { days: ['Mon', 'Wed'], start: '14:30', end: '15:45' },
          capacity: 30,
          enrolled: 14
        }
      ]
    },
    {
      courseCode: 'EE210',
      title: 'Digital Logic Design',
      creditHours: 4,
      description:
        'Boolean algebra, combinational and sequential logic circuits, finite state machines, and hardware description fundamentals.',
      deptId: 'DEPT-EE',
      lecturerId: 'LEC-104',
      prerequisites: ['CS101'],
      sections: [
        {
          sectionId: 'SEC-EE210-01',
          sectionNo: '01',
          room: 'Maxwell M-302',
          schedule: { days: ['Tue', 'Thu'], start: '08:30', end: '10:15' },
          capacity: 28,
          enrolled: 20
        }
      ]
    },
    {
      courseCode: 'EE230',
      title: 'Signals & Systems',
      creditHours: 3,
      description:
        'Continuous and discrete-time linear systems, Fourier series and transforms, Laplace analysis, and frequency response.',
      deptId: 'DEPT-EE',
      lecturerId: 'LEC-104',
      prerequisites: ['MATH101'],
      sections: [
        {
          sectionId: 'SEC-EE230-01',
          sectionNo: '01',
          room: 'Maxwell M-210',
          schedule: { days: ['Thu'], start: '09:00', end: '11:30' },
          capacity: 30,
          enrolled: 17
        }
      ]
    },
    {
      courseCode: 'BUS201',
      title: 'Principles of Management',
      creditHours: 3,
      description:
        'Organizational planning, decision-making frameworks, team leadership, resource allocation, and operational performance metrics.',
      deptId: 'DEPT-BUS',
      lecturerId: 'LEC-105',
      prerequisites: [],
      sections: [
        {
          sectionId: 'SEC-BUS201-01',
          sectionNo: '01',
          room: 'Commerce C-110',
          schedule: { days: ['Tue', 'Thu'], start: '11:45', end: '13:00' },
          capacity: 45,
          enrolled: 30
        }
      ]
    },
    {
      courseCode: 'BUS240',
      title: 'Financial Accounting Fundamentals',
      creditHours: 3,
      description:
        'Double-entry bookkeeping, income statements, balance sheets, cash flow analysis, and financial reporting principles.',
      deptId: 'DEPT-BUS',
      lecturerId: 'LEC-102',
      prerequisites: [],
      sections: [
        {
          sectionId: 'SEC-BUS240-01',
          sectionNo: '01',
          room: 'Commerce C-115',
          schedule: { days: ['Wed'], start: '15:00', end: '17:30' },
          capacity: 40,
          enrolled: 24
        }
      ]
    },
    {
      courseCode: 'BUS305',
      title: 'Organizational Ethics & Governance',
      creditHours: 2,
      description:
        'Ethical decision-making in technology and enterprise governance, regulatory compliance, and stakeholder accountability.',
      deptId: 'DEPT-BUS',
      lecturerId: 'LEC-105',
      prerequisites: ['HUM105'],
      sections: [
        {
          sectionId: 'SEC-BUS305-01',
          sectionNo: '01',
          room: 'Commerce C-204',
          schedule: { days: ['Sat'], start: '15:00', end: '16:40' },
          capacity: 35,
          enrolled: 12
        }
      ]
    },
    {
      courseCode: 'HUM105',
      title: 'Academic Writing & Rhetoric',
      creditHours: 3,
      description:
        'Structured argumentation, scholarly synthesis, technical documentation standards, and critical peer review.',
      deptId: 'DEPT-HUM',
      lecturerId: 'LEC-106',
      prerequisites: [],
      sections: [
        {
          sectionId: 'SEC-HUM105-01',
          sectionNo: '01',
          room: 'Founders A-108',
          schedule: { days: ['Mon', 'Wed'], start: '13:00', end: '14:15' },
          capacity: 30,
          enrolled: 22
        }
      ]
    },
    {
      courseCode: 'HUM210',
      title: 'Critical Thinking & Logic',
      creditHours: 2,
      description:
        'Informal fallacies, deductive reasoning, argument mapping, and evidence evaluation across academic disciplines.',
      deptId: 'DEPT-HUM',
      lecturerId: 'LEC-106',
      prerequisites: ['ENG101'],
      sections: [
        {
          sectionId: 'SEC-HUM210-01',
          sectionNo: '01',
          room: 'Founders A-202',
          schedule: { days: ['Thu'], start: '13:30', end: '15:15' },
          capacity: 30,
          enrolled: 26
        }
      ]
    }
  ];

  // D3 Registrations (Initial enrollments for demo student STU2026001)
  var SEED_REGISTRATIONS = [
    {
      registrationId: 'REG-2026-1001',
      studentId: 'STU2026001',
      courseCode: 'CS201',
      sectionId: 'SEC-CS201-01',
      registrationDate: '2026-08-24',
      status: 'Confirmed'
    },
    {
      registrationId: 'REG-2026-1002',
      studentId: 'STU2026001',
      courseCode: 'MATH202',
      sectionId: 'SEC-MATH202-01',
      registrationDate: '2026-08-24',
      status: 'Confirmed'
    },
    {
      registrationId: 'REG-2026-1003',
      studentId: 'STU2026001',
      courseCode: 'HUM105',
      sectionId: 'SEC-HUM105-01',
      registrationDate: '2026-08-25',
      status: 'Confirmed'
    }
  ];

  global.CampusApp = global.CampusApp || {};
  global.CampusApp.SEED_DATA = {
    departments: SEED_DEPARTMENTS,
    lecturers: SEED_LECTURERS,
    users: SEED_USERS,
    courses: SEED_COURSES,
    registrations: SEED_REGISTRATIONS
  };
})(window);
