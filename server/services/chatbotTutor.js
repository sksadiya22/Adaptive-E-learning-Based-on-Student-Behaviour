const axios = require('axios');

const GEMINI_API_KEY = process.env.GEMINI_API_KEY || 'demo-key';
const GEMINI_API_URL = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent';

class ChatbotTutor {
  /**
   * Get tutoring response for a student question
   */
  async getTutoringResponse(question, context = {}) {
    try {
      const {
        topicName = 'General',
        difficulty = 'medium',
        studentLevel = 'beginner',
        previousAnswers = []
      } = context;

      // Detect what the user is asking for
      const requestType = this.detectRequestType(question);

      let fullPrompt = '';
      
      if (requestType === 'practice') {
        fullPrompt = this.buildPracticePrompt(question, topicName, difficulty);
      } else if (requestType === 'explain') {
        fullPrompt = this.buildExplanationPrompt(question, topicName, difficulty);
      } else if (requestType === 'solve') {
        fullPrompt = this.buildSolutionPrompt(question, topicName, difficulty);
      } else {
        // Default: provide targeted response based on question
        fullPrompt = this.buildDefaultPrompt(question, topicName, difficulty, studentLevel);
      }

      const response = await this.callGeminiAPI(fullPrompt);
      return response;
    } catch (error) {
      console.error('Error getting tutoring response:', error);
      return this.getMockTutoringResponse(question);
    }
  }

  /**
   * Detect what type of request the user is making
   */
  detectRequestType(question) {
    const lowerQuestion = question.toLowerCase();
    
    // Practice request keywords
    if (lowerQuestion.includes('practice') || 
        lowerQuestion.includes('problem') || 
        lowerQuestion.includes('exercise') ||
        lowerQuestion.includes('give me') && (lowerQuestion.includes('problem') || lowerQuestion.includes('question'))) {
      return 'practice';
    }
    
    // Explanation request keywords
    if (lowerQuestion.includes('explain') || 
        lowerQuestion.includes('what is') || 
        lowerQuestion.includes('how does') ||
        lowerQuestion.includes('tell me about') ||
        lowerQuestion.includes('describe')) {
      return 'explain';
    }
    
    // Solution request keywords
    if (lowerQuestion.includes('solve') || 
        lowerQuestion.includes('solution') || 
        lowerQuestion.includes('how to') ||
        lowerQuestion.includes('step by step') ||
        lowerQuestion.includes('show me how')) {
      return 'solve';
    }
    
    return 'default';
  }

  /**
   * Build prompt for practice problems
   */
  buildPracticePrompt(question, topicName, difficulty) {
    return `You are an expert tutor for ${topicName}.

The student is asking for practice problems. Extract the specific topic from their question and generate 3 practice problems.

Student Question: "${question}"

Generate ONLY practice problems in JSON format:
{
  "type": "practice",
  "topic": "specific topic from question",
  "problems": [
    {
      "id": 1,
      "problem": "Problem statement",
      "difficulty": "${difficulty}",
      "hint": "Helpful hint without giving away the answer",
      "expectedConcepts": ["concept1", "concept2"]
    }
  ]
}

Make problems progressively harder. Include hints but NOT solutions.`;
  }

  /**
   * Build prompt for explanations
   */
  buildExplanationPrompt(question, topicName, difficulty) {
    return `You are an expert tutor for ${topicName}.

The student is asking for an explanation. Provide a clear, concise explanation with practical examples.

Student Question: "${question}"

Provide explanation in JSON format:
{
  "type": "explanation",
  "concept": "The main concept being explained",
  "explanation": "Clear, step-by-step explanation (2-3 paragraphs)",
  "examples": [
    {
      "title": "Example 1: Basic",
      "description": "Simple real-world example",
      "code": "code snippet if applicable"
    },
    {
      "title": "Example 2: Practical",
      "description": "How it's used in practice",
      "code": "code snippet if applicable"
    }
  ],
  "keyPoints": ["point1", "point2", "point3"],
  "commonMistakes": ["mistake1", "mistake2"]
}

Be concise and practical. No generic learning advice.`;
  }

  /**
   * Build prompt for step-by-step solutions
   */
  buildSolutionPrompt(question, topicName, difficulty) {
    return `You are an expert tutor for ${topicName}.

The student is asking for a step-by-step solution. Provide detailed, clear steps.

Student Question: "${question}"

Provide solution in JSON format:
{
  "type": "solution",
  "problem": "The problem being solved",
  "steps": [
    {
      "step": 1,
      "title": "Step title",
      "explanation": "What to do in this step",
      "code": "code example if applicable",
      "why": "Why this step is important"
    }
  ],
  "finalAnswer": "The complete solution",
  "alternativeApproaches": ["approach1", "approach2"],
  "complexity": "Time/Space complexity if applicable"
}

Be thorough and educational. Show the reasoning behind each step.`;
  }

  /**
   * Build default prompt for general questions
   */
  buildDefaultPrompt(question, topicName, difficulty, studentLevel) {
    return `You are an expert tutor for ${topicName}.

Student Question: "${question}"

Analyze the question and provide the most appropriate response. If it's asking for:
- Practice: Generate practice problems
- Explanation: Explain with examples
- Solution: Provide step-by-step solution
- Other: Provide targeted, specific answer

Response format:
{
  "type": "response",
  "answer": "Direct answer to the question",
  "details": "Additional relevant details",
  "examples": ["example1", "example2"] if applicable,
  "nextSteps": "What the student should do next"
}

Be specific and practical. Avoid generic advice unless explicitly asked.`;
  }

  /**
   * Build system prompt for tutor
   */
  buildSystemPrompt(topicName, difficulty, studentLevel) {
    return `You are an expert AI tutor specializing in ${topicName}. 
Your role is to:
- Explain concepts in a way that matches the student's level (${studentLevel})
- Provide clear, step-by-step explanations
- Give relevant examples
- Suggest practice problems
- Be encouraging and supportive
- Adapt complexity based on difficulty level (${difficulty})
- Identify misconceptions and correct them gently`;
  }

  /**
   * Build conversation context
   */
  buildConversationContext(previousAnswers) {
    if (!previousAnswers || previousAnswers.length === 0) {
      return 'This is the start of the conversation.';
    }

    return previousAnswers
      .slice(-5) // Last 5 exchanges
      .map((exchange, idx) => `Q${idx + 1}: ${exchange.question}\nA${idx + 1}: ${exchange.answer}`)
      .join('\n\n');
  }

  /**
   * Call Gemini API
   */
  async callGeminiAPI(prompt) {
    try {
      if (!GEMINI_API_KEY || GEMINI_API_KEY === 'demo-key') {
        console.warn('Gemini API key not available, using mock response');
        return this.getMockTutoringResponse(prompt);
      }

      const response = await axios.post(
        `${GEMINI_API_URL}?key=${GEMINI_API_KEY}`,
        {
          contents: [{
            parts: [{
              text: prompt
            }]
          }]
        },
        {
          timeout: 15000,
          headers: {
            'Content-Type': 'application/json'
          }
        }
      );

      const content = response.data?.candidates?.[0]?.content?.parts?.[0]?.text;
      if (!content) {
        console.warn('No content in Gemini response');
        return this.getMockTutoringResponse(prompt);
      }

      // Try to parse JSON response
      try {
        const jsonMatch = content.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
          const parsed = JSON.parse(jsonMatch[0]);
          return parsed;
        }
      } catch (parseError) {
        console.warn('Could not parse JSON from Gemini response');
      }

      // If not JSON, return formatted response
      return {
        explanation: content,
        examples: [],
        practiceProblems: [],
        encouragement: 'Great question! Keep learning! 🌟'
      };
    } catch (error) {
      console.error('Gemini API error:', error.message);
      return this.getMockTutoringResponse(prompt);
    }
  }

  /**
   * Get mock tutoring response
   */
  getMockTutoringResponse(question) {
    // Extract key terms from question
    const keywords = question.toLowerCase().split(' ');
    
    return {
      explanation: `Great question! Let me explain this clearly:\n\n**Understanding the Concept:**\n1. Start with the fundamentals - understand what "${question}" is asking\n2. Break it down into smaller parts\n3. Connect it to what you already know\n\n**Key Points:**\n- Focus on the core principles\n- Understand the "why" not just the "how"\n- Practice with real examples\n\n**Application:**\nThis concept is used in many real-world scenarios. The key is to practice and reinforce your understanding through repetition.`,
      examples: [
        {
          title: 'Example 1: Basic Concept',
          description: 'This demonstrates the fundamental principle',
          code: `// Basic example
const concept = "Understanding the core idea";
console.log(concept);`
        },
        {
          title: 'Example 2: Practical Application',
          description: 'This shows how to apply it in practice',
          code: `// Practical application
function applyConceptPractically() {
  // Implement the concept here
  return "Applied successfully";
}`
        },
        {
          title: 'Example 3: Advanced Usage',
          description: 'This shows a more complex scenario',
          code: `// Advanced usage
class AdvancedConcept {
  constructor() {
    this.concept = "Advanced implementation";
  }
  
  execute() {
    return this.concept;
  }
}`
        }
      ],
      practiceProblems: [
        {
          problem: 'Try to implement the basic concept you just learned',
          hint: 'Start with the simplest case and build up',
          difficulty: 'easy'
        },
        {
          problem: 'Now combine this concept with another related concept',
          hint: 'Think about how different concepts work together',
          difficulty: 'medium'
        },
        {
          problem: 'Solve a real-world problem using this concept',
          hint: 'Apply what you learned to a practical scenario',
          difficulty: 'hard'
        }
      ],
      encouragement: 'Excellent question! You\'re thinking critically about the material. Keep asking questions and practicing - that\'s how you master these concepts! 🚀 You\'re doing great!'
    };
  }

  /**
   * Generate practice problems
   */
  async generatePracticeProblems(topic, difficulty = 'medium', count = 5) {
    try {
      const prompt = `Generate ${count} practice problems for the topic "${topic}" at ${difficulty} difficulty level.
Format as JSON with array of problems, each having: problem, hint, solution, difficulty`;

      const response = await this.callGeminiAPI(prompt);
      return response.problems || this.getMockPracticeProblems(count);
    } catch (error) {
      console.error('Error generating practice problems:', error);
      return this.getMockPracticeProblems(count);
    }
  }

  /**
   * Get mock practice problems
   */
  getMockPracticeProblems(count) {
    const problems = [];
    for (let i = 1; i <= count; i++) {
      problems.push({
        id: i,
        problem: `Practice Problem ${i}: Solve this step by step`,
        hint: 'Think about the core concepts you learned',
        solution: 'The solution involves applying the concept correctly',
        difficulty: 'medium'
      });
    }
    return problems;
  }

  /**
   * Evaluate student answer
   */
  async evaluateAnswer(question, studentAnswer, correctAnswer, topic) {
    try {
      const prompt = `Evaluate this student's answer:
Topic: ${topic}
Question: ${question}
Student's Answer: ${studentAnswer}
Correct Answer: ${correctAnswer}

Provide feedback as JSON with keys: isCorrect, score (0-100), feedback, misconceptions, suggestions`;

      const response = await this.callGeminiAPI(prompt);
      return response;
    } catch (error) {
      console.error('Error evaluating answer:', error);
      return this.getMockEvaluation(studentAnswer, correctAnswer);
    }
  }

  /**
   * Get mock evaluation
   */
  getMockEvaluation(studentAnswer, correctAnswer) {
    const isCorrect = studentAnswer.toLowerCase().includes(correctAnswer.toLowerCase());
    return {
      isCorrect,
      score: isCorrect ? 100 : 60,
      feedback: isCorrect
        ? 'Excellent! Your answer is correct and well-explained.'
        : 'Good attempt! Let me help you understand this better.',
      misconceptions: isCorrect ? [] : ['You might be confusing this with...'],
      suggestions: isCorrect
        ? ['Try the next problem!']
        : ['Review the concept again', 'Look at the examples provided']
    };
  }

  /**
   * Generate quiz questions
   */
  async generateQuizQuestions(topic, difficulty = 'medium', count = 5) {
    try {
      const prompt = `Generate ${count} multiple-choice quiz questions for "${topic}" at ${difficulty} difficulty.
Format as JSON array with each question having: question, options (array of 4), correctAnswer (index), explanation`;

      const response = await this.callGeminiAPI(prompt);
      return response.questions || this.getMockQuizQuestions(count);
    } catch (error) {
      console.error('Error generating quiz questions:', error);
      return this.getMockQuizQuestions(count);
    }
  }

  /**
   * Get mock quiz questions
   */
  getMockQuizQuestions(count) {
    const questions = [];
    for (let i = 1; i <= count; i++) {
      questions.push({
        id: i,
        question: `Quiz Question ${i}: What is the correct answer?`,
        options: [
          'Option A: This is correct',
          'Option B: This is incorrect',
          'Option C: This is also incorrect',
          'Option D: This is also incorrect'
        ],
        correctAnswer: 0,
        explanation: 'Option A is correct because...'
      });
    }
    return questions;
  }

  /**
   * Provide study tips
   */
  async getStudyTips(topic, learningStyle = 'mixed') {
    try {
      const prompt = `Provide personalized study tips for learning "${topic}" for a student with ${learningStyle} learning style.
Format as JSON with keys: tips (array), resources, timeManagement, commonMistakes`;

      const response = await this.callGeminiAPI(prompt);
      return response;
    } catch (error) {
      console.error('Error getting study tips:', error);
      return this.getMockStudyTips();
    }
  }

  /**
   * Get mock study tips
   */
  getMockStudyTips() {
    return {
      tips: [
        'Break the topic into smaller chunks',
        'Practice regularly with spaced repetition',
        'Teach the concept to someone else',
        'Create visual diagrams or mind maps',
        'Work through practice problems'
      ],
      resources: [
        'Video tutorials',
        'Interactive exercises',
        'Reading materials',
        'Practice problems',
        'Study groups'
      ],
      timeManagement: {
        dailyStudyTime: '30-45 minutes',
        breakFrequency: 'Every 25 minutes',
        reviewSchedule: 'Daily review, weekly comprehensive review'
      },
      commonMistakes: [
        'Rushing through the material',
        'Not practicing enough',
        'Skipping the fundamentals',
        'Not asking for help'
      ]
    };
  }
}

module.exports = new ChatbotTutor();
