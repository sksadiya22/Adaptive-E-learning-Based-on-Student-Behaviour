const axios = require('axios');

const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
const GEMINI_API_URL = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent';

class GeminiQuizService {
  async generateQuizQuestions(topicName, difficulty = 'medium', count = 5) {
    try {
      // Check if API key is available
      if (!GEMINI_API_KEY) {
        console.warn('Gemini API key not configured, using fallback questions');
        return this.getFallbackQuestions(topicName, difficulty, count);
      }

      const prompt = `Generate exactly ${count} DIFFERENT multiple choice quiz questions about "${topicName}" at ${difficulty} difficulty level.

IMPORTANT: 
- Return ONLY valid JSON array, no other text
- Each question must be UNIQUE and DIFFERENT
- Vary the question types and topics within "${topicName}"
- Make questions educational and practical

Format:
[
  {
    "question": "Question text?",
    "options": ["Option A", "Option B", "Option C", "Option D"],
    "correctAnswer": 0,
    "explanation": "Explanation"
  }
]`;

      const response = await axios.post(
        `${GEMINI_API_URL}?key=${GEMINI_API_KEY}`,
        {
          contents: [
            {
              parts: [
                {
                  text: prompt
                }
              ]
            }
          ]
        },
        {
          headers: {
            'Content-Type': 'application/json'
          },
          timeout: 10000
        }
      );

      if (!response.data.candidates || !response.data.candidates[0]) {
        console.warn('Invalid Gemini response, using fallback');
        return this.getFallbackQuestions(topicName, difficulty, count);
      }

      const content = response.data.candidates[0].content.parts[0].text;
      
      // Extract JSON from response
      const jsonMatch = content.match(/\[[\s\S]*\]/);
      if (!jsonMatch) {
        console.warn('Could not parse JSON from Gemini response, using fallback');
        return this.getFallbackQuestions(topicName, difficulty, count);
      }

      const questions = JSON.parse(jsonMatch[0]);
      return questions;
    } catch (error) {
      console.warn('Gemini API error, using fallback questions:', error.message);
      // Return fallback questions
      return this.getFallbackQuestions(topicName, difficulty, count);
    }
  }

  getFallbackQuestions(topicName, difficulty, count) {
    const topicQuestions = {
      'Arrays and Linked Lists': [
        {
          question: 'What is the time complexity of accessing an element in an array by index?',
          options: ['O(1)', 'O(n)', 'O(log n)', 'O(n²)'],
          correctAnswer: 0,
          explanation: 'Array access by index is O(1) because arrays store elements in contiguous memory.'
        },
        {
          question: 'Which data structure is best for frequent insertions and deletions?',
          options: ['Array', 'Linked List', 'Hash Table', 'Stack'],
          correctAnswer: 1,
          explanation: 'Linked lists are efficient for insertions and deletions as they only require pointer updates.'
        },
        {
          question: 'What is the main disadvantage of a linked list?',
          options: ['Slow insertion', 'Slow deletion', 'Slow access', 'High memory usage'],
          correctAnswer: 2,
          explanation: 'Linked lists have O(n) access time because you must traverse from the head.'
        },
        {
          question: 'How much extra memory does a doubly linked list node require compared to a singly linked list node?',
          options: ['Same', 'One pointer', 'Two pointers', 'Double'],
          correctAnswer: 1,
          explanation: 'A doubly linked list node has an extra pointer for the previous node.'
        },
        {
          question: 'What is the space complexity of an array of size n?',
          options: ['O(1)', 'O(log n)', 'O(n)', 'O(n²)'],
          correctAnswer: 2,
          explanation: 'An array of size n requires O(n) space to store all elements.'
        },
        {
          question: 'In a circular linked list, what does the last node point to?',
          options: ['NULL', 'First node', 'Itself', 'Previous node'],
          correctAnswer: 1,
          explanation: 'In a circular linked list, the last node points back to the first node.'
        },
        {
          question: 'What is the time complexity of searching in an unsorted linked list?',
          options: ['O(1)', 'O(log n)', 'O(n)', 'O(n log n)'],
          correctAnswer: 2,
          explanation: 'Searching in an unsorted linked list requires traversing all nodes in worst case.'
        },
        {
          question: 'Which operation is most efficient in a linked list?',
          options: ['Accessing middle element', 'Inserting at beginning', 'Searching', 'Sorting'],
          correctAnswer: 1,
          explanation: 'Inserting at the beginning of a linked list is O(1) if you have the head pointer.'
        }
      ],
      'Stacks and Queues': [
        {
          question: 'What is the principle of a Stack?',
          options: ['FIFO', 'LIFO', 'Random', 'Priority'],
          correctAnswer: 1,
          explanation: 'Stack follows Last In First Out (LIFO) principle.'
        },
        {
          question: 'What is the principle of a Queue?',
          options: ['LIFO', 'FIFO', 'Random', 'Priority'],
          correctAnswer: 1,
          explanation: 'Queue follows First In First Out (FIFO) principle.'
        },
        {
          question: 'Which operation is used to add an element to a stack?',
          options: ['Enqueue', 'Push', 'Insert', 'Add'],
          correctAnswer: 1,
          explanation: 'Push is the operation to add an element to the top of a stack.'
        },
        {
          question: 'What is the time complexity of push and pop operations in a stack?',
          options: ['O(n)', 'O(log n)', 'O(1)', 'O(n²)'],
          correctAnswer: 2,
          explanation: 'Both push and pop operations are O(1) as they operate on the top element.'
        },
        {
          question: 'Which of the following is a real-world application of stacks?',
          options: ['Browser history', 'Printer queue', 'Traffic management', 'Scheduling'],
          correctAnswer: 0,
          explanation: 'Browser back button uses a stack to store visited pages.'
        },
        {
          question: 'What is the operation to remove an element from a queue called?',
          options: ['Pop', 'Dequeue', 'Remove', 'Delete'],
          correctAnswer: 1,
          explanation: 'Dequeue is the operation to remove an element from the front of a queue.'
        },
        {
          question: 'Which data structure is used in BFS (Breadth First Search)?',
          options: ['Stack', 'Queue', 'Heap', 'Tree'],
          correctAnswer: 1,
          explanation: 'Queue is used in BFS to explore nodes level by level.'
        },
        {
          question: 'What is a priority queue?',
          options: ['FIFO queue', 'LIFO queue', 'Queue where elements have priorities', 'Random queue'],
          correctAnswer: 2,
          explanation: 'Priority queue removes elements based on their priority, not insertion order.'
        }
      ],
      'Trees and Graphs': [
        {
          question: 'What is the maximum number of children a binary tree node can have?',
          options: ['1', '2', '3', 'Unlimited'],
          correctAnswer: 1,
          explanation: 'A binary tree node can have at most 2 children (left and right).'
        },
        {
          question: 'What is the height of a tree with only one node?',
          options: ['0', '1', '2', 'Undefined'],
          correctAnswer: 0,
          explanation: 'A single node tree has height 0.'
        },
        {
          question: 'Which traversal visits nodes in the order: Left, Root, Right?',
          options: ['Preorder', 'Inorder', 'Postorder', 'Level order'],
          correctAnswer: 1,
          explanation: 'Inorder traversal visits Left subtree, then Root, then Right subtree.'
        },
        {
          question: 'What is a graph with no cycles called?',
          options: ['Cyclic graph', 'Acyclic graph', 'Complete graph', 'Bipartite graph'],
          correctAnswer: 1,
          explanation: 'An acyclic graph has no cycles.'
        },
        {
          question: 'Which algorithm is used to find the shortest path in an unweighted graph?',
          options: ['DFS', 'BFS', 'Dijkstra', 'Floyd-Warshall'],
          correctAnswer: 1,
          explanation: 'BFS (Breadth First Search) finds the shortest path in unweighted graphs.'
        },
        {
          question: 'What is a balanced binary search tree?',
          options: ['Any BST', 'BST where height difference is at most 1', 'BST with all nodes at same level', 'BST with no duplicates'],
          correctAnswer: 1,
          explanation: 'A balanced BST maintains height difference of at most 1 between subtrees.'
        },
        {
          question: 'Which traversal is used for DFS?',
          options: ['Queue', 'Stack', 'Heap', 'Array'],
          correctAnswer: 1,
          explanation: 'Stack is used for DFS (Depth First Search) traversal.'
        },
        {
          question: 'What is the time complexity of searching in a balanced BST?',
          options: ['O(1)', 'O(log n)', 'O(n)', 'O(n²)'],
          correctAnswer: 1,
          explanation: 'Searching in a balanced BST is O(log n) due to binary search property.'
        }
      ],
      'Classes and Objects': [
        {
          question: 'What is a class in OOP?',
          options: ['An instance', 'A blueprint for objects', 'A method', 'A variable'],
          correctAnswer: 1,
          explanation: 'A class is a blueprint or template for creating objects.'
        },
        {
          question: 'What is an object?',
          options: ['A class', 'An instance of a class', 'A method', 'A property'],
          correctAnswer: 1,
          explanation: 'An object is an instance of a class with specific values.'
        },
        {
          question: 'What is encapsulation?',
          options: ['Hiding data', 'Bundling data and methods', 'Inheriting properties', 'Overriding methods'],
          correctAnswer: 1,
          explanation: 'Encapsulation is bundling data and methods together and hiding internal details.'
        },
        {
          question: 'What is a constructor?',
          options: ['A method that destroys objects', 'A method that initializes objects', 'A class property', 'A static method'],
          correctAnswer: 1,
          explanation: 'A constructor is a special method that initializes objects when they are created.'
        },
        {
          question: 'What is the purpose of the "this" keyword?',
          options: ['Reference parent class', 'Reference current object', 'Reference static members', 'Reference methods'],
          correctAnswer: 1,
          explanation: 'The "this" keyword refers to the current object instance.'
        },
        {
          question: 'What is a static member?',
          options: ['Member of an object', 'Member of a class', 'Member of a method', 'Member of a variable'],
          correctAnswer: 1,
          explanation: 'A static member belongs to the class, not to individual objects.'
        },
        {
          question: 'What is method overloading?',
          options: ['Multiple methods with same name but different parameters', 'Multiple classes', 'Multiple objects', 'Multiple inheritance'],
          correctAnswer: 0,
          explanation: 'Method overloading allows multiple methods with the same name but different parameters.'
        },
        {
          question: 'What is the difference between a class and an object?',
          options: ['No difference', 'Class is template, object is instance', 'Object is template, class is instance', 'They are the same'],
          correctAnswer: 1,
          explanation: 'A class is a template/blueprint, while an object is a specific instance of that class.'
        }
      ],
      'SQL Basics': [
        {
          question: 'What does SQL stand for?',
          options: ['Structured Query Language', 'Simple Query Language', 'Standard Query Language', 'Structured Question Language'],
          correctAnswer: 0,
          explanation: 'SQL stands for Structured Query Language.'
        },
        {
          question: 'Which SQL keyword is used to retrieve data?',
          options: ['GET', 'RETRIEVE', 'SELECT', 'FETCH'],
          correctAnswer: 2,
          explanation: 'SELECT is used to retrieve data from a database.'
        },
        {
          question: 'What does the WHERE clause do?',
          options: ['Sorts data', 'Filters data', 'Groups data', 'Joins tables'],
          correctAnswer: 1,
          explanation: 'WHERE clause filters data based on specified conditions.'
        },
        {
          question: 'Which keyword is used to sort results?',
          options: ['SORT', 'ORDER BY', 'GROUP BY', 'ARRANGE'],
          correctAnswer: 1,
          explanation: 'ORDER BY is used to sort query results.'
        },
        {
          question: 'What is a primary key?',
          options: ['Any key', 'Unique identifier for a record', 'Foreign key', 'Composite key'],
          correctAnswer: 1,
          explanation: 'A primary key uniquely identifies each record in a table.'
        },
        {
          question: 'What is a foreign key?',
          options: ['Key from another country', 'Key that references primary key in another table', 'Unique key', 'Composite key'],
          correctAnswer: 1,
          explanation: 'A foreign key references the primary key of another table.'
        },
        {
          question: 'Which SQL keyword is used to insert data?',
          options: ['ADD', 'INSERT', 'PUT', 'APPEND'],
          correctAnswer: 1,
          explanation: 'INSERT is used to add new records to a table.'
        },
        {
          question: 'What does JOIN do?',
          options: ['Combines rows from multiple tables', 'Combines columns', 'Sorts data', 'Filters data'],
          correctAnswer: 0,
          explanation: 'JOIN combines rows from multiple tables based on related columns.'
        }
      ]
    };

    // Get topic-specific questions or use generic ones
    let questions = topicQuestions[topicName] || this.getGenericQuestions(topicName);
    
    // Shuffle and return requested count
    questions = this.shuffleArray(questions);
    return questions.slice(0, count);
  }

  getGenericQuestions(topicName) {
    return [
      {
        question: `What is the primary purpose of ${topicName}?`,
        options: [
          'To improve efficiency and performance',
          'To complicate the learning process',
          'To reduce functionality',
          'To increase costs'
        ],
        correctAnswer: 0,
        explanation: `${topicName} is designed to improve efficiency and performance in software development.`
      },
      {
        question: `Which of the following is a key benefit of ${topicName}?`,
        options: [
          'Better code organization',
          'Slower execution',
          'More memory usage',
          'Reduced functionality'
        ],
        correctAnswer: 0,
        explanation: `${topicName} provides better code organization and maintainability.`
      },
      {
        question: `How is ${topicName} typically implemented?`,
        options: [
          'Following best practices and standards',
          'Without any planning',
          'Randomly',
          'By trial and error only'
        ],
        correctAnswer: 0,
        explanation: `${topicName} should be implemented following established best practices and standards.`
      },
      {
        question: `What is an important consideration when using ${topicName}?`,
        options: [
          'Understanding the underlying principles',
          'Ignoring documentation',
          'Avoiding testing',
          'Skipping code reviews'
        ],
        correctAnswer: 0,
        explanation: `Understanding the underlying principles of ${topicName} is crucial for proper implementation.`
      },
      {
        question: `Which scenario best demonstrates the use of ${topicName}?`,
        options: [
          'When building scalable and maintainable systems',
          'When speed is the only concern',
          'When avoiding best practices',
          'When working alone without documentation'
        ],
        correctAnswer: 0,
        explanation: `${topicName} is best used when building scalable and maintainable systems.`
      }
    ];
  }

  shuffleArray(array) {
    const shuffled = [...array];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
  }
}

module.exports = new GeminiQuizService();
