import { PrismaClient } from '@prisma/client';

export async function seedQuestions(prisma: PrismaClient, courseId: string, createdById: string) {
  const questions = [
    {
      type: 'MCQ' as const,
      text: 'Which of the following is NOT a primitive data type in JavaScript?',
      options: [
        { id: 'a', text: 'String' },
        { id: 'b', text: 'Number' },
        { id: 'c', text: 'Array' },
        { id: 'd', text: 'Boolean' },
      ],
      correctAnswer: 'c',
      explanation: 'Array is an object in JavaScript, not a primitive type.',
      marks: 2,
      difficulty: 'EASY' as const,
      tags: ['javascript', 'data-types'],
    },
    {
      type: 'MCQ' as const,
      text: 'What is the time complexity of binary search?',
      options: [
        { id: 'a', text: 'O(n)' },
        { id: 'b', text: 'O(log n)' },
        { id: 'c', text: 'O(n²)' },
        { id: 'd', text: 'O(1)' },
      ],
      correctAnswer: 'b',
      explanation: 'Binary search halves the search space each iteration, giving O(log n).',
      marks: 2,
      difficulty: 'MEDIUM' as const,
      tags: ['algorithms', 'searching'],
    },
    {
      type: 'TRUE_FALSE' as const,
      text: 'SQL stands for Structured Query Language.',
      options: [
        { id: 'true', text: 'True' },
        { id: 'false', text: 'False' },
      ],
      correctAnswer: 'true',
      explanation: 'SQL (Structured Query Language) is a standard language for managing relational databases.',
      marks: 1,
      difficulty: 'EASY' as const,
      tags: ['database', 'sql'],
    },
    {
      type: 'TRUE_FALSE' as const,
      text: 'React is a full-stack framework.',
      options: [
        { id: 'true', text: 'True' },
        { id: 'false', text: 'False' },
      ],
      correctAnswer: 'false',
      explanation: 'React is a frontend JavaScript library for building user interfaces, not a full-stack framework.',
      marks: 1,
      difficulty: 'EASY' as const,
      tags: ['react', 'frontend'],
    },
    {
      type: 'SHORT_ANSWER' as const,
      text: 'What does the acronym "API" stand for?',
      options: null,
      correctAnswer: 'Application Programming Interface',
      explanation: null,
      marks: 2,
      difficulty: 'EASY' as const,
      tags: ['api', 'web'],
    },
    {
      type: 'MCQ' as const,
      text: 'Which HTTP method is typically used to update an existing resource?',
      options: [
        { id: 'a', text: 'GET' },
        { id: 'b', text: 'POST' },
        { id: 'c', text: 'PUT' },
        { id: 'd', text: 'DELETE' },
      ],
      correctAnswer: 'c',
      explanation: 'PUT is used to update/replace an existing resource. PATCH is used for partial updates.',
      marks: 2,
      difficulty: 'MEDIUM' as const,
      tags: ['http', 'rest', 'api'],
    },
    {
      type: 'MCQ' as const,
      text: 'In a relational database, what is a primary key?',
      options: [
        { id: 'a', text: 'A key that links two tables together' },
        { id: 'b', text: 'A unique identifier for each record in a table' },
        { id: 'c', text: 'The first column in a table' },
        { id: 'd', text: 'An encrypted field' },
      ],
      correctAnswer: 'b',
      explanation: 'A primary key uniquely identifies each row in a database table.',
      marks: 2,
      difficulty: 'EASY' as const,
      tags: ['database', 'primary-key'],
    },
    {
      type: 'SHORT_ANSWER' as const,
      text: 'Name one advantage of using TypeScript over JavaScript.',
      options: null,
      correctAnswer: null, // Essay-style, manual grading
      explanation: 'Possible answers: Static typing, better IDE support, early error detection, improved maintainability.',
      marks: 3,
      difficulty: 'MEDIUM' as const,
      tags: ['typescript', 'javascript'],
    },
    {
      type: 'MCQ' as const,
      text: 'What is the purpose of the "async/await" syntax in JavaScript?',
      options: [
        { id: 'a', text: 'To make code run faster' },
        { id: 'b', text: 'To handle asynchronous operations more readably' },
        { id: 'c', text: 'To create multiple threads' },
        { id: 'd', text: 'To prevent memory leaks' },
      ],
      correctAnswer: 'b',
      explanation: 'async/await is syntactic sugar over Promises that makes asynchronous code read like synchronous code.',
      marks: 2,
      difficulty: 'MEDIUM' as const,
      tags: ['javascript', 'async', 'promises'],
    },
    {
      type: 'ESSAY' as const,
      text: 'Explain the differences between SQL and NoSQL databases, and describe a scenario where you would choose one over the other.',
      options: null,
      correctAnswer: null,
      explanation: null,
      marks: 10,
      difficulty: 'HARD' as const,
      tags: ['database', 'sql', 'nosql'],
    },
  ];

  for (const q of questions) {
    await prisma.question.create({
      data: {
        ...q,
        options: q.options ? q.options : undefined,
        courseId,
        createdById,
      },
    });
  }

  console.log(`   Created ${questions.length} sample questions`);
}

