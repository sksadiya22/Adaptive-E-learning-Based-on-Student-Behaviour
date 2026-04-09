const axios = require('axios');

const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
const GEMINI_API_URL = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent';

/**
 * Detect user intent from question
 */
const detectIntent = (question) => {
  const lowerQuestion = question.toLowerCase();
  
  // Practice intent
  if (/practice|problem|exercise|solve.*problem|give.*problem/.test(lowerQuestion)) {
    return 'practice';
  }
  
  // Explain intent
  if (/explain|what.*is|how.*work|understand|clarify|describe/.test(lowerQuestion)) {
    return 'explain';
  }
  
  // Solve intent
  if (/solve|solution|step.*step|how.*do|implement|code|write/.test(lowerQuestion)) {
    return 'solve';
  }
  
  return 'general';
};

/**
 * Get AI response from Gemini for student questions
 */
const getAIResponse = async (question, context = {}) => {
  try {
    const { topicName, difficulty, studentLevel, courseTitle } = context;
    const intent = detectIntent(question);

    let systemPrompt = '';
    
    if (intent === 'practice') {
      systemPrompt = `You are an expert educational tutor. Generate practice problems for the student.
      ${topicName ? `Topic: ${topicName}` : ''}
      ${difficulty ? `Difficulty: ${difficulty}` : 'Difficulty: medium'}
      
      IMPORTANT: Generate 3-5 practice problems with:
      - Clear problem statement
      - Difficulty level
      - Hints (but not solutions)
      
      Format each problem clearly and number them.
      Do NOT provide solutions, only problems and hints.`;
    } 
    else if (intent === 'explain') {
      systemPrompt = `You are an expert educational tutor. Explain concepts clearly.
      ${topicName ? `Topic: ${topicName}` : ''}
      ${difficulty ? `Difficulty: ${difficulty}` : 'Difficulty: medium'}
      
      IMPORTANT: 
      - Start with a clear definition
      - Provide 2-3 concrete examples
      - Use simple language
      - Include key points
      
      Do NOT give generic learning advice. Focus on explaining the concept.`;
    }
    else if (intent === 'solve') {
      systemPrompt = `You are an expert educational tutor. Provide step-by-step solutions.
      ${topicName ? `Topic: ${topicName}` : ''}
      ${difficulty ? `Difficulty: ${difficulty}` : 'Difficulty: medium'}
      
      IMPORTANT:
      - Break down the solution into clear steps
      - Explain the reasoning for each step
      - Show code/implementation if applicable
      - Provide the final answer
      
      Do NOT just give the answer. Show the complete step-by-step process.`;
    }
    else {
      systemPrompt = `You are an expert educational tutor helping B.Tech students learn computer science concepts.
      ${topicName ? `Current topic: ${topicName}` : ''}
      ${courseTitle ? `Course: ${courseTitle}` : ''}
      ${difficulty ? `Difficulty level: ${difficulty}` : ''}
      
      Provide clear, concise responses.
      Keep responses educational and encouraging.
      If the question is not related to academics, politely redirect to learning.`;
    }

    const response = await axios.post(
      `${GEMINI_API_URL}?key=${GEMINI_API_KEY}`,
      {
        contents: [
          {
            parts: [
              {
                text: `${systemPrompt}\n\nStudent Question: ${question}`
              }
            ]
          }
        ]
      },
      {
        headers: {
          'Content-Type': 'application/json'
        }
      }
    );

    if (response.data?.candidates?.[0]?.content?.parts?.[0]?.text) {
      return {
        success: true,
        response: response.data.candidates[0].content.parts[0].text,
        source: 'gemini',
        intent
      };
    }

    return getFallbackResponse(question, intent);
  } catch (error) {
    console.error('Error getting Gemini response:', error.message);
    return getFallbackResponse(question, detectIntent(question));
  }
};

/**
 * Generate practice problems for a topic
 */
const generatePracticeProblems = async (topic, difficulty = 'medium', count = 3) => {
  try {
    const prompt = `Generate ${count} practice problems for learning "${topic}" at ${difficulty} level.
    Format as JSON array with this structure:
    [
      {
        "problem": "problem statement",
        "hint": "helpful hint",
        "difficulty": "${difficulty}"
      }
    ]
    
    Make problems practical and educational.`;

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
        }
      }
    );

    if (response.data?.candidates?.[0]?.content?.parts?.[0]?.text) {
      const text = response.data.candidates[0].content.parts[0].text;
      const jsonMatch = text.match(/\[[\s\S]*\]/);
      
      if (jsonMatch) {
        return JSON.parse(jsonMatch[0]);
      }
    }

    return getFallbackProblems(topic, difficulty, count);
  } catch (error) {
    console.error('Error generating problems:', error.message);
    return getFallbackProblems(topic, difficulty, count);
  }
};

/**
 * Generate quiz questions for a topic
 */
const generateQuizQuestions = async (topic, difficulty = 'medium', count = 3) => {
  try {
    const prompt = `Generate ${count} multiple choice quiz questions for "${topic}" at ${difficulty} level.
    Format as JSON array:
    [
      {
        "question": "question text",
        "options": ["option1", "option2", "option3", "option4"],
        "correctAnswer": 0,
        "explanation": "why this is correct"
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
        }
      }
    );

    if (response.data?.candidates?.[0]?.content?.parts?.[0]?.text) {
      const text = response.data.candidates[0].content.parts[0].text;
      const jsonMatch = text.match(/\[[\s\S]*\]/);
      
      if (jsonMatch) {
        return JSON.parse(jsonMatch[0]);
      }
    }

    return getFallbackQuestions(topic, difficulty, count);
  } catch (error) {
    console.error('Error generating questions:', error.message);
    return getFallbackQuestions(topic, difficulty, count);
  }
};

/**
 * Get study tips for a topic
 */
const getStudyTips = async (topic, learningStyle = 'mixed') => {
  try {
    const prompt = `Provide 5 effective study tips for learning "${topic}" for a ${learningStyle} learner.
    Format as JSON:
    {
      "tips": ["tip1", "tip2", "tip3", "tip4", "tip5"],
      "resources": ["resource1", "resource2"],
      "practiceIdeas": ["idea1", "idea2"]
    }`;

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
        }
      }
    );

    if (response.data?.candidates?.[0]?.content?.parts?.[0]?.text) {
      const text = response.data.candidates[0].content.parts[0].text;
      const jsonMatch = text.match(/\{[\s\S]*\}/);
      
      if (jsonMatch) {
        return JSON.parse(jsonMatch[0]);
      }
    }

    return getFallbackTips(topic);
  } catch (error) {
    console.error('Error getting tips:', error.message);
    return getFallbackTips(topic);
  }
};

/**
 * Fallback responses based on intent
 */
const getFallbackResponse = (question, intent = 'general') => {
  const fallbacks = {
    practice: {
      success: true,
      response: `Here are some practice problems for you:

1. **Problem 1**: Create a solution based on the core concepts
   - Hint: Think about the fundamental principles
   
2. **Problem 2**: Apply the concept to a real-world scenario
   - Hint: Consider edge cases
   
3. **Problem 3**: Optimize your approach
   - Hint: Look for patterns and efficiency improvements

Try solving these problems and let me know if you need hints!`,
      source: 'fallback',
      intent: 'practice'
    },
    explain: {
      success: true,
      response: `Let me explain this concept:

**Definition**: This is a fundamental concept in computer science that involves...

**Key Points**:
- Point 1: The core principle
- Point 2: How it works in practice
- Point 3: Why it matters

**Example**:
- Real-world application
- Code example or scenario
- How it applies to your learning

Feel free to ask for more details or examples!`,
      source: 'fallback',
      intent: 'explain'
    },
    solve: {
      success: true,
      response: `Here's the step-by-step solution:

**Step 1**: Understand the problem
- Identify what's being asked
- Note the constraints

**Step 2**: Plan your approach
- Break down the problem
- Identify the algorithm or method

**Step 3**: Implement the solution
- Write the code or work through the logic
- Handle edge cases

**Step 4**: Verify
- Test with examples
- Check for correctness

Let me know if you need clarification on any step!`,
      source: 'fallback',
      intent: 'solve'
    },
    general: {
      success: true,
      response: `Great question! I'm here to help you learn. 

To get the best response, try asking me to:
- **Explain** a concept (e.g., "Explain how arrays work")
- **Solve** a problem (e.g., "Solve this step by step")
- **Practice** with problems (e.g., "Give me practice problems")

What would you like to do?`,
      source: 'fallback',
      intent: 'general'
    }
  };

  return fallbacks[intent] || fallbacks.general;
};

const getFallbackProblems = (topic, difficulty, count) => {
  return Array(count).fill(null).map((_, i) => ({
    problem: `Practice Problem ${i + 1}: Implement a solution for ${topic} at ${difficulty} level`,
    hint: `Think about the key concepts of ${topic}`,
    difficulty
  }));
};

const getFallbackQuestions = (topic, difficulty, count) => {
  return Array(count).fill(null).map((_, i) => ({
    question: `What is an important aspect of ${topic}?`,
    options: [
      `Concept A of ${topic}`,
      `Concept B of ${topic}`,
      `Concept C of ${topic}`,
      `Concept D of ${topic}`
    ],
    correctAnswer: 0,
    explanation: `This is a key concept in ${topic}`
  }));
};

const getFallbackTips = (topic) => {
  return {
    tips: [
      `Start with the fundamentals of ${topic}`,
      `Practice coding examples regularly`,
      `Review and understand the theory`,
      `Solve real-world problems`,
      `Teach others what you learn`
    ],
    resources: [
      'Official documentation',
      'Tutorial videos',
      'Practice platforms',
      'Study groups'
    ],
    practiceIdeas: [
      'Build small projects',
      'Solve coding challenges',
      'Participate in discussions'
    ]
  };
};

module.exports = {
  getAIResponse,
  generatePracticeProblems,
  generateQuizQuestions,
  getStudyTips
};
