/**
 * Quiz service — returns 5 MCQs for a skill.
 * Uses a local bank by default.
 * If OPENAI_API_KEY is set, generates questions via GPT.
 */

const QUIZ_BANK = {
  'react': [
    { q: 'What hook manages local component state?', opts: ['useEffect', 'useState', 'useContext', 'useRef'], correct: 1 },
    { q: 'Which hook runs side effects after render?', opts: ['useState', 'useCallback', 'useEffect', 'useMemo'], correct: 2 },
    { q: 'What does the dependency array in useEffect control?', opts: ['Initial state', 'When the effect re-runs', 'Component lifecycle', 'Prop types'], correct: 1 },
    { q: 'What is the virtual DOM?', opts: ['A browser API', 'A lightweight copy of the real DOM', 'A CSS rendering engine', 'A Node.js module'], correct: 1 },
    { q: 'Which function creates a context in React?', opts: ['React.makeContext', 'React.createContext', 'React.newContext', 'React.buildContext'], correct: 1 },
  ],
  'node': [
    { q: 'What is the event loop in Node.js?', opts: ['A for loop', 'A mechanism for async I/O', 'A type of callback', 'A build tool'], correct: 1 },
    { q: 'Which module is used for file system operations?', opts: ['path', 'os', 'fs', 'http'], correct: 2 },
    { q: 'What does npm stand for?', opts: ['Node Package Manager', 'New Program Module', 'Node Process Module', 'None of the above'], correct: 0 },
    { q: 'How do you export a function in ES modules?', opts: ['module.exports', 'export default', 'exports.fn', 'module.fn'], correct: 1 },
    { q: 'What does process.env hold?', opts: ['Browser globals', 'Environment variables', 'System memory', 'HTTP headers'], correct: 1 },
  ],
  'mongodb': [
    { q: 'What is a MongoDB document?', opts: ['A row in SQL', 'A JSON-like key-value record', 'A table', 'A schema'], correct: 1 },
    { q: 'Which method inserts a new document?', opts: ['db.find()', 'db.insert()', 'db.create()', 'db.collection.insertOne()'], correct: 3 },
    { q: 'What is an aggregation pipeline?', opts: ['A query shortcut', 'A sequence of data transformation stages', 'An index type', 'A replication method'], correct: 1 },
    { q: 'What does the $match stage do?', opts: ['Filters documents', 'Groups documents', 'Sorts documents', 'Projects fields'], correct: 0 },
    { q: 'What is a MongoDB index used for?', opts: ['Encryption', 'Faster query performance', 'Schema enforcement', 'Backups'], correct: 1 },
  ],
  'python': [
    { q: 'What is a Python decorator?', opts: ['A class method', 'A function that wraps another function', 'A variable type', 'An import statement'], correct: 1 },
    { q: 'Which keyword is used for a generator function?', opts: ['async', 'yield', 'return', 'next'], correct: 1 },
    { q: 'What does list comprehension do?', opts: ['Sorts a list', 'Creates a list from an iterable in one line', 'Removes duplicates', 'Filters None values'], correct: 1 },
    { q: 'What is the GIL in CPython?', opts: ['Global Import Lock', 'Global Interpreter Lock', 'General I/O Layer', 'Generator Iteration Loop'], correct: 1 },
    { q: 'Which library is used for data manipulation in Python?', opts: ['NumPy', 'Pandas', 'Matplotlib', 'SciPy'], correct: 1 },
  ],
  'dsa': [
    { q: 'What is the time complexity of binary search?', opts: ['O(n)', 'O(n²)', 'O(log n)', 'O(1)'], correct: 2 },
    { q: 'Which data structure uses LIFO order?', opts: ['Queue', 'Linked List', 'Stack', 'Heap'], correct: 2 },
    { q: 'What is the worst-case complexity of quicksort?', opts: ['O(n log n)', 'O(n²)', 'O(log n)', 'O(n)'], correct: 1 },
    { q: 'What traversal visits nodes level by level?', opts: ['DFS', 'In-order', 'BFS', 'Post-order'], correct: 2 },
    { q: 'A hash map lookup is typically:', opts: ['O(n)', 'O(log n)', 'O(n²)', 'O(1) average'], correct: 3 },
  ],
  'default': [
    { q: 'What does DRY stand for in programming?', opts: ["Don't Repeat Yourself", 'Dynamic Runtime Yield', 'Data Relay Yield', 'Defined Runtime Yield'], correct: 0 },
    { q: 'What is a REST API?', opts: ['A type of database', 'An architectural style for APIs using HTTP', 'A JavaScript framework', 'A testing tool'], correct: 1 },
    { q: 'What does SOLID stand for?', opts: ['A design methodology', 'Five OOP principles', 'A testing strategy', 'A deployment model'], correct: 1 },
    { q: 'What is version control used for?', opts: ['Database backups', 'Tracking code changes over time', 'Server monitoring', 'API documentation'], correct: 1 },
    { q: 'What is a linter?', opts: ['A build tool', 'A code formatter only', 'A tool that analyzes code for errors/style issues', 'A package manager'], correct: 2 },
  ],
}

function pickBank(skillName) {
  const lower = skillName.toLowerCase()
  for (const key of Object.keys(QUIZ_BANK)) {
    if (lower.includes(key)) return QUIZ_BANK[key]
  }
  return QUIZ_BANK.default
}

export async function generateQuiz(skillName) {
  // If OpenAI key is available, generate dynamically
  if (process.env.OPENAI_API_KEY) {
    try {
      return await generateWithAI(skillName)
    } catch (err) {
      console.warn('AI quiz generation failed, falling back to bank:', err.message)
    }
  }
  return pickBank(skillName)
}

async function generateWithAI(skillName) {
  const res = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
    },
    body: JSON.stringify({
      model: 'gpt-4o-mini',
      temperature: 0.7,
      messages: [{
        role: 'user',
        content: `Generate exactly 5 multiple-choice questions to verify intermediate knowledge of "${skillName}".
Return ONLY a JSON array (no markdown, no extra text) with this schema:
[{"q":"question","opts":["A","B","C","D"],"correct":0}]
where "correct" is the 0-based index of the right answer.`,
      }],
    }),
  })
  const data = await res.json()
  const text = data.choices[0].message.content.trim()
  return JSON.parse(text)
}

export function gradeQuiz(questions, answers) {
  let correct = 0
  questions.forEach((q, i) => {
    if (answers[i] === q.correct) correct++
  })
  return { correct, total: questions.length, passed: correct >= 3 }
}
