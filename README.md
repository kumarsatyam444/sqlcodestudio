# CipherSQLStudio

A production-ready browser-based SQL learning platform that helps students master SQL through interactive challenges.

## 🎯 Features

- **Interactive SQL Editor** - Monaco Editor with SQL syntax highlighting
- **Safe Query Execution** - Only SELECT queries allowed, with validation & sanitization
- **Smart Hint System** - AI-powered hints via OpenAI API (no full solutions!)
- **Sample Data Viewer** - View table schemas and sample data before writing queries
- **Results Visualization** - Render query results as sortable tables
- **Mobile-First Design** - Responsive layout optimized for all screen sizes
- **Attempt History** - Track all query attempts per assignment

## 🏗️ Architecture

### Frontend (React + Vite)
- **React 18** - Component-based UI
- **Monaco Editor** - Industry-standard code editor
- **Vanilla SCSS** - BEM naming convention, mobile-first responsive design
- **Axios** - HTTP client for API calls

### Backend (Node.js + Express)
- **Express.js** - REST API server
- **PostgreSQL** - SQL query execution environment
- **MongoDB Atlas** - User data, assignments, attempt history
- **OpenAI API** - LLM-powered hint generation

### Security
- SQL injection prevention via query validation
- Only SELECT queries allowed (INSERT/UPDATE/DELETE/DROP blocked)
- Query execution timeout (10 seconds)
- Safe error handling (no database leakage)
- Environment variables for secrets

## 📁 Project Structure

```
ciphersqlstudio/
├── frontend/
│   ├── src/
│   │   ├── pages/
│   │   │   ├── AssignmentList.jsx
│   │   │   └── AssignmentAttempt.jsx
│   │   ├── components/
│   │   │   ├── SQLEditor.jsx
│   │   │   ├── QueryResults.jsx
│   │   │   ├── SampleDataViewer.jsx
│   │   │   ├── AssignmentCard.jsx
│   │   │   └── HintPanel.jsx
│   │   ├── api/
│   │   │   └── client.js
│   │   ├── styles/
│   │   │   ├── _variables.scss
│   │   │   ├── _mixins.scss
│   │   │   ├── _base.scss
│   │   │   ├── _buttons.scss
│   │   │   ├── _components.scss
│   │   │   ├── _assignment-list.scss
│   │   │   ├── _assignment-card.scss
│   │   │   ├── _assignment-attempt.scss
│   │   │   └── index.scss
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── vite.config.js
│   ├── package.json
│   └── index.html
│
├── server/
│   ├── db/
│   │   ├── mongodb.js
│   │   └── postgres.js
│   ├── routes/
│   │   ├── assignments.js
│   │   ├── queries.js
│   │   └── hints.js
│   ├── utils/
│   │   ├── queryValidator.js
│   │   └── hintValidator.js
│   ├── scripts/
│   │   └── seed.js
│   ├── index.js
│   └── package.json
│
├── .env
├── .env.example
├── .gitignore
├── package.json
└── README.md
```

## 🚀 Quick Start

### Prerequisites
- Node.js 16+ and npm
- PostgreSQL database
- MongoDB Atlas account
- OpenAI API key

### Installation

1. **Clone and Install Dependencies**
```bash
cd ciphersqlstudio
npm install
cd frontend && npm install && cd ..
```

2. **Configure Environment Variables**

Copy `.env.example` to `.env` and update:
```bash
# PostgreSQL (Neon example provided)
POSTGRES_URL=postgresql://user:password@host:port/database

# MongoDB Atlas
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/?appName=Cluster0

# OpenAI API
OPENAI_API_KEY=sk-proj-xxxxx

# Server
PORT=5000
NODE_ENV=development

# Frontend
VITE_API_URL=http://localhost:5000
```

3. **Seed Sample Data**
```bash
npm run seed
```

This creates 6 sample assignments:
- Easy: Find All Employees, Filter by Department
- Medium: Count by Department, Highest Paid Employee, Average Salary
- Hard: Join Multiple Tables

4. **Start Development Servers**

Terminal 1 - Backend:
```bash
npm run dev:server
# Server runs on http://localhost:5000
```

Terminal 2 - Frontend:
```bash
npm run dev:frontend
# Frontend runs on http://localhost:5173
```

Visit http://localhost:5173 in your browser.

## 📚 API Endpoints

### Assignments
- `GET /api/assignments` - List all assignments
- `GET /api/assignments/:id` - Get specific assignment
- `POST /api/assignments` - Create new assignment

### Query Execution
- `POST /api/queries/execute` - Execute SQL query
  - Request: `{ query: string, assignmentId: string }`
  - Validates: Only SELECT allowed, max 5000 chars, 10s timeout
- `GET /api/queries/attempts/:assignmentId` - Get attempt history

### Hints (LLM)
- `POST /api/hints/generate` - Generate hint for assignment
  - Request: `{ assignmentDescription: string, currentQuery: string }`
  - Response validation: Ensures no SQL keywords in hint
  - Retry logic: Auto-regenerates if SQL detected

## 🔒 Security Details

### Query Validation (`server/utils/queryValidator.js`)
```javascript
// ✅ Allowed
SELECT * FROM employees;
SELECT name, salary FROM employees WHERE department = 'Engineering';
SELECT department, COUNT(*) FROM employees GROUP BY department;

// ❌ Blocked
INSERT INTO employees VALUES (...);
UPDATE employees SET salary = 100000;
DELETE FROM employees WHERE id = 1;
DROP TABLE employees;
ALTER TABLE employees ADD COLUMN age INT;
```

### LLM Hint Validation (`server/utils/hintValidator.js`)
- Detects SQL keywords in LLM response
- Auto-sanitizes if needed
- Regenerates hint if validation fails
- Ensures students get conceptual guidance, not solutions

### System Prompt for OpenAI
```
You are an expert SQL tutor helping students LEARN, not solve for them.

CRITICAL RULES:
- DO NOT write SQL queries
- DO NOT show SELECT, FROM, WHERE, JOIN, GROUP BY, HAVING, ORDER BY
- DO NOT mention exact table/column names
- DO NOT provide step-by-step solutions

ALLOWED:
- Conceptual guidance
- Logical direction
- Hints about SQL concepts
- High-level strategy advice

Tone: Friendly, encouraging, short (3-6 lines max)
```

## 🎨 Design System

### Colors
- **Primary**: Red (#dc2626) + Dark Grey (#1f2933)
- **Difficulty Badges**: Green (Easy), Amber (Medium), Red (Hard)
- **Gradients**: `linear-gradient(135deg, #dc2626 0%, #1f2933 100%)`

### Responsive Breakpoints
- **xs**: 320px (mobile)
- **sm**: 641px (tablet)
- **md**: 1024px (laptop)
- **lg**: 1281px (desktop)

### BEM Naming Convention
```scss
.assignment-list { } // Block
.assignment-list__header { } // Element
.assignment-list--loading { } // Modifier
```

## 📊 Data Flow Diagram

```
User Interface (React)
    ↓
Axios HTTP Client
    ↓
Express Backend
    ├→ Query Validator (block INSERT/UPDATE/DELETE/DROP)
    ├→ PostgreSQL (execute safe SELECT)
    ├→ MongoDB (log attempts)
    ├→ OpenAI API (generate hints with validation)
    └→ Error Handler (safe error messages)
    ↓
Response to UI
    ├→ Query Results (sortable table)
    ├→ Error Messages (user-friendly)
    └→ Hints (validated, no SQL)
```

## 🧪 Testing the LLM Hint System

The hint system has multiple safeguards:

1. **System Prompt** - Instructs OpenAI not to provide SQL
2. **Response Validation** - Checks for SQL keywords
3. **Auto-Sanitization** - Removes SQL if detected
4. **Regeneration** - Asks for a new hint if validation fails

Example hint responses:
```
✅ "You might need to group your data first. Think about which column represents the grouping."
✅ "Consider using an aggregate function to count records."
✅ "This requires combining data from two sources. Think about what connects them."

❌ "Use SELECT name FROM employees WHERE salary > 100000"
   (Would be caught and regenerated)
```

## 📦 Build for Production

```bash
# Build frontend
npm run build

# This creates:
# - frontend/dist/ - Optimized React build
# - Ready to serve via Express static middleware

# Deploy
npm run start
```

## 📝 Environment Variables

See `.env.example` for complete reference:

```env
# Required for PostgreSQL
POSTGRES_URL=postgresql://...

# Required for MongoDB
MONGODB_URI=mongodb+srv://...

# Required for LLM hints
OPENAI_API_KEY=sk-proj-...

# Optional
PORT=5000 (default)
NODE_ENV=development (default)
VITE_API_URL=http://localhost:5000 (default)
```

## 🐛 Troubleshooting

**Backend won't connect to PostgreSQL**
- Check `POSTGRES_URL` format and credentials
- Ensure database is running
- Verify network access to Neon (whitelist IP if needed)

**MongoDB connection fails**
- Check `MONGODB_URI` format
- Ensure IP whitelist includes your IP in MongoDB Atlas
- Verify network connectivity

**OpenAI hints not working**
- Check `OPENAI_API_KEY` is valid
- Verify API has available credits
- Check rate limiting (max 3 hint requests per minute)

**Monaco Editor not loading**
- Clear browser cache
- Check browser console for errors
- Verify CDN access to Monaco workers

## 🔄 Development Workflow

1. Frontend changes auto-reload via Vite HMR
2. Backend changes require manual restart (`npm run dev:server`)
3. MongoDB/PostgreSQL changes persist automatically
4. Environment variables require server restart

## 📄 License

MIT - See LICENSE file

## 👥 Contributing

This is a production-ready application. All contributions should maintain:
- Security standards (especially query validation)
- BEM CSS naming
- Mobile-first responsive design
- LLM hint safety validation
- Error handling

---

**Built with React, Express, PostgreSQL, MongoDB, and OpenAI API**
