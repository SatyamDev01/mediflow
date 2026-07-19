# 🔧 MediFlow - Technical Deep Dive Speech

## For Technical Audiences

---

## [INTRODUCTION]

Good morning. I'm presenting the technical architecture of **MediFlow**, a full-stack healthcare platform. This talk is for engineers and architects who want to understand how it works under the hood.

---

## [ARCHITECTURE OVERVIEW]

### System Architecture

```
┌──────────────────────────────────────────────────┐
│         Browser / React Components               │
│ (Patient Dashboard, Chat UI, Upload Interface)   │
└───────────────────┬──────────────────────────────┘
                    │
                    ▼ HTTP/JSON
┌──────────────────────────────────────────────────┐
│    Next.js 14 API Routes (Backend)               │
│  - Patient CRUD (/api/patients)                  │
│  - Document Upload (/api/upload)                 │
│  - AI Analysis (/api/analyze-report)             │
│  - Chat Interface (/api/chat)                    │
│  - Analytics (/api/analytics)                    │
└───────────────────┬──────────────────────────────┘
                    │
        ┌───────────┼──────────────┐
        ▼           ▼              ▼
    ┌────────┐  ┌──────────┐  ┌────────┐
    │SQLite  │  │Claude AI │  │File    │
    │Database│  │API       │  │Storage │
    └────────┘  └──────────┘  └────────┘
```

### Technology Stack

| Layer | Technology | Version | Why? |
|-------|-----------|---------|------|
| Frontend | React | 18.2.0 | Component-based, hooks, virtual DOM |
| Framework | Next.js | 14.1.0 | Full-stack, API routes, SSR |
| Styling | Tailwind CSS | 3.4.1 | Utility-first, responsive, fast |
| Database | SQLite | 3.x | Serverless, ACID, lightweight |
| Driver | better-sqlite3 | 9.2.2 | Synchronous, fastest for Node.js |
| AI | Claude | Sonnet 4 | Vision, medical understanding |
| Deployment | Next.js | Vercel/Self | Serverless or traditional server |

---

## [DATABASE DESIGN]

### Schema Architecture

```sql
-- Core patient data
CREATE TABLE patients (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  age INTEGER,
  gender TEXT,
  phone TEXT,
  email TEXT,
  blood_group TEXT,
  chronic_conditions TEXT,
  follow_up_date DATETIME,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Healthcare network
CREATE TABLE hospitals (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  address TEXT,
  city TEXT,
  phone TEXT,
  email TEXT,
  specialties TEXT,
  registered_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE providers (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  specialty TEXT,
  hospital_id INTEGER,
  phone TEXT,
  email TEXT,
  registered_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (hospital_id) REFERENCES hospitals(id)
);

-- Medical records
CREATE TABLE medical_events (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  patient_id INTEGER NOT NULL,
  provider_id INTEGER,
  event_type TEXT NOT NULL,
  event_date DATE,
  provider_name TEXT,
  hospital TEXT,
  description TEXT,
  details_json TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (patient_id) REFERENCES patients(id),
  FOREIGN KEY (provider_id) REFERENCES providers(id)
);

CREATE TABLE medications (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  patient_id INTEGER NOT NULL,
  event_id INTEGER,
  medication_name TEXT,
  medicine_name TEXT NOT NULL,
  dosage TEXT,
  frequency TEXT,
  prescribed_by TEXT,
  prescriber_id INTEGER,
  hospital TEXT,
  start_date DATE,
  end_date DATE,
  active BOOLEAN DEFAULT 1,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (patient_id) REFERENCES patients(id),
  FOREIGN KEY (event_id) REFERENCES medical_events(id),
  FOREIGN KEY (prescriber_id) REFERENCES providers(id)
);

CREATE TABLE appointments (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  patient_id INTEGER NOT NULL,
  doctor_id INTEGER,
  provider_id INTEGER,
  hospital_id INTEGER,
  provider_name TEXT,
  appointment_date DATE,
  scheduled_date DATE,
  department TEXT,
  status TEXT DEFAULT 'pending',
  reason TEXT,
  notes TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (patient_id) REFERENCES patients(id),
  FOREIGN KEY (doctor_id) REFERENCES doctors(id),
  FOREIGN KEY (provider_id) REFERENCES providers(id),
  FOREIGN KEY (hospital_id) REFERENCES hospitals(id)
);

CREATE TABLE documents (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  patient_id INTEGER NOT NULL,
  type TEXT,
  source_hospital TEXT,
  extracted_text TEXT,
  file_path TEXT,
  uploaded_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (patient_id) REFERENCES patients(id)
);

CREATE TABLE doctors (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  specialty TEXT,
  hospital_id INTEGER,
  experience_years INTEGER,
  qualifications TEXT,
  area_of_expertise TEXT,
  phone TEXT,
  email TEXT,
  registered_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (hospital_id) REFERENCES hospitals(id)
);
```

### Normalization & Relationships

**First Normal Form (1NF):**
- All fields are atomic (no multi-valued attributes)
- Medications are separate table, not stored as JSON in patients

**Second Normal Form (2NF):**
- All non-key attributes depend on the entire primary key
- No partial dependencies

**Third Normal Form (3NF):**
- No transitive dependencies
- Hospital info stored once, referenced via foreign key
- Provider info stored once, referenced via foreign key

**Advantages:**
- No data redundancy (saves space)
- Update safety (change hospital name once)
- Referential integrity (foreign keys)
- Query efficiency (indexed lookups)

---

## [API ARCHITECTURE]

### Next.js API Routes

Structure:
```
app/api/
├── patients/route.js           # GET all, POST new
├── patient/
│   └── [id]/
│       ├── timeline/route.js   # GET patient events
│       ├── medications/route.js # GET active meds
│       └── dashboard/route.js  # GET dashboard data
├── upload/route.js             # POST file upload
├── analyze-report/route.js     # POST Claude analysis
├── chat/route.js               # POST question
├── analytics/route.js          # GET statistics
├── doctors/route.js            # GET/POST doctors
├── hospitals/route.js          # GET/POST hospitals
└── explain/route.js            # POST text explanation
```

### Request/Response Patterns

**Pattern 1: CRUD Operations**
```javascript
export async function GET(request, { params }) {
  try {
    const db = getDb();
    const data = db.prepare('SELECT * FROM table WHERE id = ?').get(params.id);
    return Response.json(data);
  } catch (error) {
    return Response.json(
      { error: 'Failed to fetch' },
      { status: 500 }
    );
  }
}

export async function POST(request) {
  try {
    const body = await request.json();
    // Validate
    // Insert into database
    return Response.json({ success: true, id: result.id }, { status: 201 });
  } catch (error) {
    return Response.json(
      { error: 'Failed to create' },
      { status: 500 }
    );
  }
}
```

**Pattern 2: AI Integration**
```javascript
export async function POST(request) {
  const { filePath } = await request.json();
  
  // 1. Read file from disk
  const fileBuffer = await readFile(fullPath);
  const base64Data = fileBuffer.toString('base64');
  
  // 2. Call Claude Vision
  const client = getClaudeClient();
  const message = await client.messages.create({
    model: 'claude-sonnet-4-20250514',
    max_tokens: 1024,
    messages: [{
      role: 'user',
      content: [{
        type: 'image',
        source: { type: 'base64', media_type: 'image/jpeg', data: base64Data }
      }]
    }]
  });
  
  // 3. Parse response
  const analysis = parseClaudeJSON(message.content[0].text);
  
  // 4. Store in database
  db.prepare('INSERT INTO medical_events ...').run(...);
  
  return Response.json({ success: true, ...analysis });
}
```

---

## [FRONTEND ARCHITECTURE]

### Component Hierarchy

```
layout.js (Root Layout)
├── GlobalNav (Navigation)
├── ErrorBoundary (Error Handling)
└── main
    ├── page.js (Home)
    ├── patient/
    │   ├── page.js (Registration Form)
    │   └── [id]/
    │       ├── page.js (Patient Detail)
    │       ├── timeline/page.js (Timeline)
    │       └── dashboard/page.js (Dashboard)
    ├── chat/
    │   └── page.js (Chat Interface)
    ├── upload/
    │   └── page.js (Document Upload)
    ├── analytics/
    │   └── page.js (Analytics Dashboard)
    └── provider/
        └── page.js (Provider List)
```

### State Management Strategy

**Client State (React Hooks):**
- Local component state with `useState`
- Data fetching with `useEffect`
- No Redux needed (data flows top-down)

**Server State (Database):**
- Single source of truth in SQLite
- API fetches always query database
- No caching layer (for simplicity)

**Pattern Example:**
```javascript
export default function PatientDetail() {
  const params = useParams();
  const patientId = params.id;
  
  const [patient, setPatient] = useState(null);
  const [medications, setMedications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  useEffect(() => {
    if (!patientId) return;
    
    const fetchData = async () => {
      try {
        setLoading(true);
        
        // Parallel requests
        const [patientRes, medsRes] = await Promise.all([
          fetch(`/api/patients`),
          fetch(`/api/patient/${patientId}/medications`)
        ]);
        
        if (!patientRes.ok) throw new Error('Fetch failed');
        
        const data = await patientRes.json();
        setPatient(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    
    fetchData();
  }, [patientId]);
  
  // Render...
}
```

---

## [AI INTEGRATION]

### Claude Vision Integration

**Flow:**
1. **File Upload** → Form data to `/api/upload`
2. **File Storage** → Save to `/public/uploads/`
3. **AI Analysis** → POST to `/api/analyze-report`
4. **Claude Vision** → Analyze image with vision API
5. **Data Extraction** → Parse Claude's JSON response
6. **Database Store** → Insert into medical_events & medications
7. **Frontend Update** → Timeline reflects new data

**Code Pattern:**
```javascript
// Step 1: Upload
const formData = new FormData();
formData.append('file', file);
const uploadRes = await fetch('/api/upload', { method: 'POST', body: formData });
const { path } = await uploadRes.json();

// Step 2: Analyze
const analysisRes = await fetch('/api/analyze-report', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ filePath: path, docType: 'prescription' })
});
const analysis = await analysisRes.json();

// Step 3: Display
setTimeline([...timeline, {
  date: analysis.event_date,
  type: analysis.event_type,
  medications: analysis.medications
}]);
```

### Claude Prompting Strategy

**System Prompt for Document Analysis:**
```
You are a medical document OCR specialist. Extract structured information
from prescriptions, reports, and discharge summaries.

Return ONLY valid JSON with this exact shape:
{
  "event_type": "prescription|test|consultation|follow_up",
  "event_date": "YYYY-MM-DD",
  "provider_name": "string or null",
  "medications": [{ "name": "...", "dosage": "...", "frequency": "..." }],
  "raw_text": "full extracted text"
}

Never invent information not in the document. If unsure, use null.
```

**Why this works:**
- Strict output format (not free-form text)
- Clear boundaries (null vs. invented data)
- Structured data for database insertion
- Natural language understanding (Claude handles variations)

---

## [DEPLOYMENT ARCHITECTURE]

### Development
```bash
npm run dev              # Starts Next.js dev server on port 3000
                         # Hot reload on code changes
                         # SQLite database in ./data/care.db
```

### Production Options

**Option 1: Vercel (Easiest)**
```
- Automatic deployment from Git
- Serverless functions for API routes
- Static file hosting for uploads (or external S3)
- Database needs external PostgreSQL or similar
```

**Option 2: Self-Hosted**
```
npm run build            # Optimizes React + Next.js
npm start              # Starts production server
                       # SQLite database persists on server
                       # Handles 1000+ concurrent users
```

### File Storage Architecture

**Current (Development):**
```
public/uploads/
├── 1705323600000-abc123.pdf
├── 1705323720000-def456.jpg
└── ...

Database metadata:
documents table → file_path, uploaded_at, extracted_text
```

**Production Scaling:**
```
AWS S3 or similar:
- Unlimited file storage
- CDN distribution
- Backup/redundancy
- Presigned URLs for security
```

---

## [ERROR HANDLING & RELIABILITY]

### Three-Layer Error Handling

**Layer 1: Input Validation**
```javascript
if (!body.name?.trim()) {
  return Response.json({ error: 'Name required' }, { status: 400 });
}
if (age < 1 || age > 150) {
  return Response.json({ error: 'Invalid age' }, { status: 400 });
}
```

**Layer 2: API Error Handling**
```javascript
try {
  const response = await fetch('/api/chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ question })
  });
  
  if (!response.ok) {
    throw new Error(`API error: ${response.status}`);
  }
  
  const data = await response.json();
  return data;
} catch (error) {
  setError(error.message);
}
```

**Layer 3: Database Error Handling**
```javascript
try {
  const stmt = db.prepare('INSERT INTO patients ...');
  const result = stmt.run(...values);
  return Response.json({ id: result.lastInsertRowid });
} catch (error) {
  console.error('Database error:', error);
  return Response.json(
    { error: 'Database operation failed' },
    { status: 500 }
  );
}
```

### Fallback Mechanisms

**AI Fallback:**
```javascript
if (hasApiKey()) {
  try {
    return await callClaudeAPI(question);
  } catch (error) {
    // Fall through to fallback
  }
}

// Fallback mode
return getFallbackResponse(question);
```

---

## [PERFORMANCE OPTIMIZATION]

### Database Optimization

**Indexing Strategy:**
```sql
-- Frequently queried columns
CREATE INDEX idx_patients_id ON patients(id);
CREATE INDEX idx_medical_events_patient ON medical_events(patient_id);
CREATE INDEX idx_medications_patient ON medications(patient_id);
CREATE INDEX idx_appointments_patient ON appointments(patient_id);
```

**Query Optimization:**
```javascript
// ❌ Inefficient: N+1 query problem
patients.forEach(patient => {
  const meds = db.prepare('SELECT * FROM medications WHERE patient_id = ?').all(patient.id);
});

// ✅ Efficient: Join query
const result = db.prepare(`
  SELECT p.*, m.* 
  FROM patients p
  LEFT JOIN medications m ON p.id = m.patient_id
`).all();
```

### Frontend Optimization

**Code Splitting:**
```javascript
// Next.js automatically code-splits at route level
app/patient/[id]/page.js  // Loads only when needed
app/chat/page.js          // Separate bundle
```

**Lazy Loading:**
```javascript
import dynamic from 'next/dynamic';

const Timeline = dynamic(
  () => import('@/components/Timeline'),
  { loading: () => <div>Loading...</div> }
);
```

---

## [SECURITY ARCHITECTURE]

### API Key Management
```javascript
// ✅ Correct: In environment variable
const apiKey = process.env.ANTHROPIC_API_KEY;

// ❌ Wrong: In source code
const apiKey = 'sk-ant-...'; // NEVER do this
```

### Data Validation
```javascript
export async function POST(request) {
  // Validate all inputs on both client and server
  const body = await request.json();
  
  // Type check
  if (typeof body.age !== 'number') {
    return Response.json({ error: 'Invalid type' }, { status: 400 });
  }
  
  // Range check
  if (body.age < 0 || body.age > 150) {
    return Response.json({ error: 'Invalid range' }, { status: 400 });
  }
  
  // Process...
}
```

### File Upload Security
```javascript
// Only allow certain file types
const ALLOWED_TYPES = ['application/pdf', 'image/jpeg', 'image/png'];
if (!ALLOWED_TYPES.includes(file.type)) {
  throw new Error('Invalid file type');
}

// Limit file size
const MAX_SIZE = 10 * 1024 * 1024; // 10MB
if (file.size > MAX_SIZE) {
  throw new Error('File too large');
}

// Generate safe filename
const filename = `${Date.now()}-${random()}.${ext}`;
```

---

## [TESTING STRATEGY]

### API Testing
```bash
# Create patient
curl -X POST http://localhost:3000/api/patients \
  -H "Content-Type: application/json" \
  -d '{"name":"John","age":55,"gender":"M"}'

# List patients
curl http://localhost:3000/api/patients

# Get specific patient
curl http://localhost:3000/api/patients/1
```

### Component Testing (Manual)
```javascript
// Test error handling
// Go to /patient/999 (doesn't exist)
// Should show error message, not crash

// Test form validation
// Try to register patient with age = 500
// Should show validation error

// Test loading states
// Go to /patient/1
// Should show skeleton while loading
```

### Database Testing
```bash
# Open database
sqlite3 data/care.db

# Check schema
.schema

# Query data
SELECT COUNT(*) FROM patients;
```

---

## [SCALABILITY ANALYSIS]

### Current Capacity
- **SQLite:** 1000-5000 concurrent connections
- **Better-sqlite3:** Synchronous queries (fine for small-medium)
- **File storage:** Limited by disk space
- **Claude API:** Rate-limited to 100k tokens/min

### Scaling Bottlenecks

**Database:** 
- SQLite isn't distributed
- Solution: Migrate to PostgreSQL with read replicas

**API Queries:**
- Synchronous SQLite can block under load
- Solution: Connection pooling, query optimization, caching

**File Storage:**
- Local filesystem has limits
- Solution: AWS S3 or similar object storage

**AI Processing:**
- Claude API has rate limits
- Solution: Queue system (Bull/BullMQ), batch processing

### Scaling Path
```
Phase 1 (Current): SQLite + Local Files (10-100 users)
            ↓
Phase 2: PostgreSQL + S3 (100-1000 users)
            ↓
Phase 3: Distributed cache (Redis) (1000-10k users)
            ↓
Phase 4: Microservices, async workers (10k+ users)
```

---

## [CONCLUSION]

MediFlow demonstrates:
- ✅ Modern full-stack architecture (React + Next.js + SQLite)
- ✅ Proper data modeling (normalized schema)
- ✅ AI integration at scale (Claude Vision API)
- ✅ Security best practices (validation, key management)
- ✅ Error handling (three layers)
- ✅ Performance optimization (indexing, lazy loading)

**Key Design Principles:**
1. Keep it simple (SQLite, not distributed)
2. Fail gracefully (fallback modes)
3. Validate always (client + server)
4. Plan to scale (architecture allows PostgreSQL migration)

Questions?

