const axios = require('axios');

const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
const GEMINI_API_URL = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent';

class SmartTutor {
  /**
   * Analyze user query and determine intent
   */
  analyzeIntent(question) {
    const lowerQuestion = question.toLowerCase();
    
    // Check for specific intents
    if (this.isPracticeRequest(lowerQuestion)) {
      return 'practice';
    }
    if (this.isExplainRequest(lowerQuestion)) {
      return 'explain';
    }
    if (this.isSolveRequest(lowerQuestion)) {
      return 'solve';
    }
    if (this.isConceptRequest(lowerQuestion)) {
      return 'concept';
    }
    
    return 'general';
  }

  isPracticeRequest(question) {
    const practiceKeywords = [
      'practice', 'problem', 'exercise', 'try', 'attempt',
      'give me', 'create', 'generate', 'make', 'write',
      'code', 'example problem', 'practice problem'
    ];
    return practiceKeywords.some(keyword => question.includes(keyword));
  }

  isExplainRequest(question) {
    const explainKeywords = [
      'explain', 'what is', 'how does', 'describe', 'tell me',
      'understand', 'clarify', 'definition', 'meaning',
      'concept', 'how it works', 'why'
    ];
    return explainKeywords.some(keyword => question.includes(keyword));
  }

  isSolveRequest(question) {
    const solveKeywords = [
      'solve', 'solution', 'how to', 'step by step',
      'steps', 'process', 'algorithm', 'implement',
      'code this', 'write code', 'show me how'
    ];
    return solveKeywords.some(keyword => question.includes(keyword));
  }

  isConceptRequest(question) {
    const conceptKeywords = [
      'difference', 'vs', 'compare', 'pros and cons',
      'advantages', 'disadvantages', 'when to use',
      'best practice', 'pattern'
    ];
    return conceptKeywords.some(keyword => question.includes(keyword));
  }

  /**
   * Get smart tutoring response based on intent
   */
  async getSmartResponse(question, context = {}) {
    try {
      const intent = this.analyzeIntent(question);
      const { topicName = 'General', difficulty = 'medium' } = context;

      let response;

      switch (intent) {
        case 'practice':
          response = await this.generatePracticeProblems(question, topicName, difficulty);
          break;
        case 'explain':
          response = await this.generateExplanation(question, topicName, difficulty);
          break;
        case 'solve':
          response = await this.generateStepBySolution(question, topicName, difficulty);
          break;
        case 'concept':
          response = await this.generateConceptComparison(question, topicName);
          break;
        default:
          response = await this.generateGeneralResponse(question, topicName);
      }

      return response;
    } catch (error) {
      console.error('Error getting smart response:', error);
      return this.getMockResponse(question);
    }
  }

  /**
   * Generate practice problems
   */
  async generatePracticeProblems(question, topicName, difficulty) {
    try {
      const prompt = `Generate 3 practice problems for "${topicName}" based on: "${question}"
Difficulty: ${difficulty}

Format as JSON:
{
  "type": "practice",
  "title": "Practice Problems",
  "problems": [
    {
      "id": 1,
      "problem": "Problem statement",
      "difficulty": "easy/medium/hard",
      "hint": "Helpful hint",
      "expectedOutput": "What the solution should produce"
    }
  ],
  "instructions": "How to approach these problems"
}

Return ONLY valid JSON, no other text.`;

      const response = await this.callGeminiAPI(prompt);
      return response;
    } catch (error) {
      console.warn('Error generating practice problems:', error.message);
      return this.getMockPracticeProblems(question, topicName);
    }
  }

  /**
   * Generate explanation with examples
   */
  async generateExplanation(question, topicName, difficulty) {
    try {
      const prompt = `Explain "${question}" in the context of "${topicName}"
Difficulty level: ${difficulty}

Format as JSON:
{
  "type": "explanation",
  "title": "Explanation",
  "explanation": "Clear, detailed explanation",
  "keyPoints": [
    "Point 1",
    "Point 2",
    "Point 3"
  ],
  "examples": [
    {
      "title": "Example 1",
      "description": "What this shows",
      "code": "code snippet"
    },
    {
      "title": "Example 2",
      "description": "What this shows",
      "code": "code snippet"
    }
  ],
  "visualDescription": "How to visualize this concept"
}

Return ONLY valid JSON, no other text.`;

      const response = await this.callGeminiAPI(prompt);
      return response;
    } catch (error) {
      console.warn('Error generating explanation:', error.message);
      return this.getMockExplanation(question, topicName);
    }
  }

  /**
   * Generate step-by-step solution
   */
  async generateStepBySolution(question, topicName, difficulty) {
    try {
      const prompt = `Provide a step-by-step solution for: "${question}"
Topic: "${topicName}"
Difficulty: ${difficulty}

Format as JSON:
{
  "type": "solution",
  "title": "Step-by-Step Solution",
  "overview": "Brief overview of the approach",
  "steps": [
    {
      "stepNumber": 1,
      "title": "Step title",
      "description": "What to do",
      "code": "code for this step",
      "explanation": "Why this step"
    }
  ],
  "completeCode": "Full working code",
  "timeComplexity": "O(...)",
  "spaceComplexity": "O(...)",
  "commonMistakes": ["Mistake 1", "Mistake 2"]
}

Return ONLY valid JSON, no other text.`;

      const response = await this.callGeminiAPI(prompt);
      return response;
    } catch (error) {
      console.warn('Error generating solution:', error.message);
      return this.getMockSolution(question, topicName);
    }
  }

  /**
   * Generate concept comparison
   */
  async generateConceptComparison(question, topicName) {
    try {
      const prompt = `Compare/contrast concepts in: "${question}"
Topic: "${topicName}"

Format as JSON:
{
  "type": "comparison",
  "title": "Concept Comparison",
  "concepts": [
    {
      "name": "Concept 1",
      "description": "What it is",
      "characteristics": ["Char 1", "Char 2"],
      "useCase": "When to use",
      "example": "code example"
    },
    {
      "name": "Concept 2",
      "description": "What it is",
      "characteristics": ["Char 1", "Char 2"],
      "useCase": "When to use",
      "example": "code example"
    }
  ],
  "comparison": {
    "similarities": ["Similarity 1", "Similarity 2"],
    "differences": ["Difference 1", "Difference 2"],
    "whenToUseEach": "Guidance on choosing"
  }
}

Return ONLY valid JSON, no other text.`;

      const response = await this.callGeminiAPI(prompt);
      return response;
    } catch (error) {
      console.warn('Error generating comparison:', error.message);
      return this.getMockComparison(question, topicName);
    }
  }

  /**
   * Generate general response
   */
  async generateGeneralResponse(question, topicName) {
    try {
      const prompt = `Answer this question about "${topicName}": "${question}"

Format as JSON:
{
  "type": "general",
  "title": "Answer",
  "answer": "Detailed answer",
  "relatedConcepts": ["Concept 1", "Concept 2"],
  "furtherReading": "What to study next"
}

Return ONLY valid JSON, no other text.`;

      const response = await this.callGeminiAPI(prompt);
      return response;
    } catch (error) {
      console.warn('Error generating general response:', error.message);
      return this.getMockGeneralResponse(question);
    }
  }

  /**
   * Call Gemini API
   */
  async callGeminiAPI(prompt) {
    try {
      if (!GEMINI_API_KEY) {
        console.warn('Gemini API key not configured');
        return null;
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
        return null;
      }

      try {
        const jsonMatch = content.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
          return JSON.parse(jsonMatch[0]);
        }
      } catch (parseError) {
        console.warn('Could not parse JSON from Gemini response');
      }

      return null;
    } catch (error) {
      console.warn('Gemini API error:', error.message);
      return null;
    }
  }

  /**
   * Mock responses
   */
  getMockResponse(question) {
    const intent = this.analyzeIntent(question);
    
    switch (intent) {
      case 'practice':
        return this.getMockPracticeProblems(question, 'General');
      case 'explain':
        return this.getMockExplanation(question, 'General');
      case 'solve':
        return this.getMockSolution(question, 'General');
      case 'concept':
        return this.getMockComparison(question, 'General');
      default:
        return this.getMockGeneralResponse(question);
    }
  }

  getMockPracticeProblems(question, topicName) {
    return {
      type: 'practice',
      title: 'Practice Problems',
      problems: [
        {
          id: 1,
          problem: `Problem 1: Basic ${topicName} problem based on "${question}"`,
          difficulty: 'easy',
          hint: 'Start with the simplest case',
          expectedOutput: 'The result should demonstrate the concept'
        },
        {
          id: 2,
          problem: `Problem 2: Intermediate ${topicName} problem`,
          difficulty: 'medium',
          hint: 'Combine multiple concepts',
          expectedOutput: 'A more complex result'
        },
        {
          id: 3,
          problem: `Problem 3: Advanced ${topicName} problem`,
          difficulty: 'hard',
          hint: 'Think about edge cases',
          expectedOutput: 'Handle all scenarios'
        }
      ],
      instructions: 'Try to solve each problem step by step. Start with the easy one and work your way up.'
    };
  }

  getMockExplanation(question, topicName) {
    return {
      type: 'explanation',
      title: 'Explanation',
      explanation: `Here's a clear explanation of "${question}" in ${topicName}:\n\n1. **Core Concept**: Understand the fundamental idea\n2. **How It Works**: The mechanism behind it\n3. **Why It Matters**: Its importance and applications`,
      keyPoints: [
        'This is a fundamental concept in ' + topicName,
        'It helps solve specific types of problems',
        'Understanding this opens doors to advanced topics'
      ],
      examples: [
        {
          title: 'Basic Example',
          description: 'Shows the fundamental concept',
          code: `// Basic example of ${question}
const example = "demonstration";
console.log(example);`
        },
        {
          title: 'Practical Example',
          description: 'Real-world application',
          code: `// Practical use case
function apply${question.replace(/\s+/g, '')}() {
  // Implementation here
  return result;
}`
        }
      ],
      visualDescription: 'Imagine this concept as a building block that connects to other concepts in ' + topicName
    };
  }

  getMockSolution(question, topicName) {
    return {
      type: 'solution',
      title: 'Step-by-Step Solution',
      overview: `To solve "${question}", we need to follow these steps systematically.`,
      steps: [
        {
          stepNumber: 1,
          title: 'Understand the Problem',
          description: 'Break down what is being asked',
          code: '// Step 1: Analyze the problem',
          explanation: 'This helps us identify the approach'
        },
        {
          stepNumber: 2,
          title: 'Plan the Approach',
          description: 'Decide on the algorithm or method',
          code: '// Step 2: Choose the right approach',
          explanation: 'Different approaches have different trade-offs'
        },
        {
          stepNumber: 3,
          title: 'Implement the Solution',
          description: 'Write the code',
          code: `// Step 3: Implement
function solve() {
  // Your implementation
}`,
          explanation: 'Follow the planned approach'
        },
        {
          stepNumber: 4,
          title: 'Test and Verify',
          description: 'Check if the solution works',
          code: '// Step 4: Test with examples',
          explanation: 'Verify with different test cases'
        }
      ],
      completeCode: `// Complete solution for "${question}"
function completeSolution() {
  // Step 1: Setup
  // Step 2: Process
  // Step 3: Return result
  return result;
}`,
      timeComplexity: 'Depends on the specific problem',
      spaceComplexity: 'Depends on the specific problem',
      commonMistakes: [
        'Not handling edge cases',
        'Inefficient approach',
        'Not testing thoroughly'
      ]
    };
  }

  getMockComparison(question, topicName) {
    return {
      type: 'comparison',
      title: 'Concept Comparison',
      concepts: [
        {
          name: 'Concept A',
          description: 'First concept in the comparison',
          characteristics: ['Characteristic 1', 'Characteristic 2'],
          useCase: 'Use when you need...',
          example: 'const a = "example";'
        },
        {
          name: 'Concept B',
          description: 'Second concept in the comparison',
          characteristics: ['Characteristic 1', 'Characteristic 2'],
          useCase: 'Use when you need...',
          example: 'const b = "example";'
        }
      ],
      comparison: {
        similarities: [
          'Both are used in ' + topicName,
          'Both solve similar problems'
        ],
        differences: [
          'Different implementation approaches',
          'Different performance characteristics'
        ],
        whenToUseEach: 'Choose based on your specific requirements and constraints'
      }
    };
  }

  getMockGeneralResponse(question) {
    return {
      type: 'general',
      title: 'Answer',
      answer: `Regarding your question about "${question}":\n\nThis is an important concept that requires understanding the fundamentals first. The key is to break it down into smaller parts and understand each component.`,
      relatedConcepts: ['Related Concept 1', 'Related Concept 2', 'Related Concept 3'],
      furtherReading: 'After understanding this, explore more advanced topics in this area'
    };
  }
}

module.exports = new SmartTutor();
