## 1. Project Setup & Infrastructure

- [ ] 1.1 Initialize monorepo structure with frontend (React+TS) and backend (Python+FastAPI) directories
- [ ] 1.2 Set up PostgreSQL database with Docker Compose for local development
- [ ] 1.3 Configure FastAPI project with async support, CORS, and project structure
- [ ] 1.4 Configure React project with TypeScript, routing, and accessibility libraries (React Aria)
- [ ] 1.5 Set up Celery task queue with Redis for async Agent processing
- [ ] 1.6 Configure file storage (local or S3-compatible) for uploads and audio files

## 2. Data Models & Database

- [ ] 2.1 Create User model with roles (student, teacher, parent) and relationships
- [ ] 2.2 Create Paper model (paper_id, title, subject, grade, created_by, status)
- [ ] 2.3 Create Question model (question_id, paper_id, question_no, type, stem, options, answer, explanation, review_status, risk_flags)
- [ ] 2.4 Create AudioScript model (script_id, question_id, content, version, reviewed_by, reviewed_at)
- [ ] 2.5 Create AudioFile model (audio_id, question_id, paper_id, audio_type, file_url, duration, voice, speed)
- [ ] 2.6 Create AnswerRecord model (record_id, student_id, paper_id, question_id, answer, play_count, duration_seconds, marked_unknown)
- [ ] 2.7 Create AgentTask model (agent_task_id, paper_id, task_type, status, current_step, risk_count)
- [ ] 2.8 Create RiskFlag model (risk_id, paper_id, question_id, risk_type, risk_level, description, resolved)
- [ ] 2.9 Run database migrations and verify schema

## 3. User & Permission Management

- [ ] 3.1 Implement user registration and login endpoints with JWT authentication
- [ ] 3.2 Implement RBAC middleware to enforce role-based access control
- [ ] 3.3 Implement student-teacher-parent relationship management (linking)
- [ ] 3.4 Implement data access isolation (student sees own data, teacher sees assigned students, parent sees linked children)
- [ ] 3.5 Implement data deletion endpoints for privacy compliance

## 4. File Upload & Storage

- [ ] 4.1 Create file upload API endpoint supporting JPG, PNG, PDF, doc, docx
- [ ] 4.2 Implement file size validation (50MB limit) and format validation
- [ ] 4.3 Implement batch upload support (up to 20 images)
- [ ] 4.4 Store uploaded files and create Paper record with initial status
- [ ] 4.5 Return upload status and file metadata to frontend

## 5. Document Processing (OCR & Parsing)

- [ ] 5.1 Integrate PaddleOCR for image and scanned PDF text extraction
- [ ] 5.2 Implement text-based PDF extraction (direct text extraction without OCR)
- [ ] 5.3 Implement Word document text extraction (doc/docx)
- [ ] 5.4 Implement document structure analysis (detect headers, question numbers, options, formula regions, image/table regions)
- [ ] 5.5 Implement OCR confidence scoring and low-confidence flagging
- [ ] 5.6 Output structured parsing result with page-level metadata

## 6. Question Structuring

- [ ] 6.1 Implement question splitting logic (detect question numbers: 1. (1) etc.)
- [ ] 6.2 Implement question type classification (single_choice, multiple_choice, true_false, fill_blank, short_answer, calculation, reading_comprehension, essay)
- [ ] 6.3 Implement option extraction for choice questions (A. A, A) formats)
- [ ] 6.4 Implement fill-in-the-blank position detection
- [ ] 6.5 Implement reading comprehension passage and sub-question separation
- [ ] 6.6 Implement answer/explanation region detection and separation
- [ ] 6.7 Output structured JSON for each question with risk_flags
- [ ] 6.8 Implement anomaly detection (non-sequential numbers, incomplete options)

## 7. Formula Reading

- [ ] 7.1 Implement mathematical formula recognition (exponents, roots, fractions, absolute values)
- [ ] 7.2 Implement chemical formula recognition (H2O, CO2, equations)
- [ ] 7.3 Implement concise formula reading mode
- [ ] 7.4 Implement detailed formula reading mode
- [ ] 7.5 Build formula reading rule library with configurable rules
- [ ] 7.6 Implement formula risk flagging for complex/ambiguous formulas
- [ ] 7.7 Support custom formula reading overrides from teacher edits

## 8. Audio Script Generation

- [ ] 8.1 Implement script template for single choice questions
- [ ] 8.2 Implement script template for multiple choice questions
- [ ] 8.3 Implement script template for true/false questions
- [ ] 8.4 Implement script template for fill-in-the-blank questions
- [ ] 8.5 Implement script template for reading comprehension (passage + sub-questions)
- [ ] 8.6 Implement formula integration into scripts (replace formula notation with spoken text)
- [ ] 8.7 Implement answer/exclusion exclusion for exam mode
- [ ] 8.8 Implement script versioning (create version, track modifications)

## 9. Agent Orchestration

- [ ] 9.1 Implement task scheduling agent (create task, orchestrate workflow steps)
- [ ] 9.2 Implement Celery tasks for each processing step (OCR, structuring, formula, script, risk check)
- [ ] 9.3 Implement risk check agent (question number continuity, option completeness, answer leak, formula review, OCR confidence)
- [ ] 9.4 Implement agent result persistence (save outputs with timestamps)
- [ ] 9.5 Implement agent task status tracking with real-time updates
- [ ] 9.6 Implement failure handling and manual override capability
- [ ] 9.7 Implement task status display API (current step, completed steps, risk count)

## 10. Human Review Interface

- [ ] 10.1 Build side-by-side review page (original document left, structured questions right)
- [ ] 10.2 Implement question review status management
- [ ] 10.3 Implement inline editing for question stem, options, and formula reading text
- [ ] 10.4 Implement audio preview during review (generate and play temporary audio)
- [ ] 10.5 Implement batch review operations (confirm multiple, progress tracking)
- [ ] 10.6 Implement mandatory review enforcement (block publishing unreviewed questions)

## 11. Audio Generation

- [ ] 11.1 Integrate TTS service (Azure Speech or Baidu TTS) with Chinese voice support
- [ ] 11.2 Implement per-question audio generation from reviewed scripts
- [ ] 11.3 Implement audio file naming convention
- [ ] 11.4 Implement single question MP3 export
- [ ] 11.5 Implement whole paper audio merge export
- [ ] 11.6 Implement batch ZIP export
- [ ] 11.7 Implement audio regeneration after script edits with version tracking
- [ ] 11.8 Implement playback speed options (0.75x, 1.0x, 1.25x, 1.5x)

## 12. Student Interface

- [ ] 12.1 Build student task list page (assigned practices with status)
- [ ] 12.2 Implement resume incomplete task functionality
- [ ] 12.3 Build question-by-question audio player with play/pause/replay controls
- [ ] 12.4 Implement keyboard shortcuts (Space, R, N, P, A/B/C/D, Enter, K, M)
- [ ] 12.5 Implement answer input per question type (choice selection, text input)
- [ ] 12.6 Implement answer confirmation with audio feedback
- [ ] 12.7 Implement screen reader compatibility (ARIA labels, live regions, focus management)
- [ ] 12.8 Implement exam mode isolation (no answer/explanation display or audio)
- [ ] 12.9 Implement practice submission (Ctrl+Enter, confirmation, summary)

## 13. Answer Records & Analytics

- [ ] 13.1 Implement automatic answer saving on confirmation
- [ ] 13.2 Implement playback count tracking per question
- [ ] 13.3 Implement skip and mark-unknown recording
- [ ] 13.4 Build teacher/parent answer record viewing page
- [ ] 13.5 Implement per-question detail view (answer, play count, time spent)
- [ ] 13.6 Implement analytics: frequently replayed questions, error patterns, time analysis
- [ ] 13.7 Implement auto-save on exit without submission

## 14. Frontend Pages & Integration

- [ ] 14.1 Build login and role selection page
- [ ] 14.2 Build teacher/parent upload page with file selection and progress display
- [ ] 14.3 Build agent processing progress page with real-time status
- [ ] 14.4 Build agent risk flag display page
- [ ] 14.5 Build audio export page (single, batch, whole paper, ZIP)
- [ ] 14.6 Implement responsive layout and high-contrast theme for accessibility
- [ ] 14.7 End-to-end integration testing
- [ ] 14.8 Accessibility testing with NVDA screen reader