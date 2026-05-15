## ADDED Requirements

### Requirement: File upload supports multiple formats
The system SHALL accept file uploads in JPG, PNG, JPEG, scanned PDF, regular PDF, doc, and docx formats.

#### Scenario: Upload image file
- **WHEN** teacher or parent uploads a JPG/PNG/JPEG file
- **THEN** system accepts the file, stores it, and displays file name, type, size, and upload time

#### Scenario: Upload PDF file
- **WHEN** teacher or parent uploads a PDF file
- **THEN** system determines whether it is scanned or text-based and routes to appropriate processing path

#### Scenario: Upload Word document
- **WHEN** teacher or parent uploads a doc/docx file
- **THEN** system extracts text content and converts to processable format

#### Scenario: Unsupported file format
- **WHEN** user attempts to upload an unsupported file type
- **THEN** system rejects the file and displays a clear error message listing supported formats

### Requirement: File size and quantity limits
The system SHALL enforce upload limits to prevent abuse and ensure processing performance.

#### Scenario: File within limits
- **WHEN** user uploads a file under 50MB
- **THEN** system accepts the file normally

#### Scenario: File exceeds size limit
- **WHEN** user uploads a file exceeding 50MB
- **THEN** system rejects the upload and displays the size limit

#### Scenario: Batch upload within limits
- **WHEN** user uploads up to 20 images in one batch
- **THEN** system accepts all files and processes them as a single task

### Requirement: OCR text extraction
The system SHALL extract text from scanned documents and images using OCR.

#### Scenario: Scanned PDF processing
- **WHEN** system processes a scanned PDF
- **THEN** it performs OCR on each page and extracts text with confidence scores

#### Scenario: Image text extraction
- **WHEN** system processes an uploaded image
- **THEN** it performs OCR and extracts visible text content

#### Scenario: Low confidence detection
- **WHEN** OCR confidence for a page falls below threshold
- **THEN** system flags the page as low-confidence and marks it for human review

### Requirement: Document structure analysis
The system SHALL analyze document layout to identify headers, question numbers, options, formulas, tables, and images.

#### Scenario: Detect question boundaries
- **WHEN** system processes a multi-question document
- **THEN** it identifies question numbers, section headers, and question boundaries

#### Scenario: Detect formula regions
- **WHEN** document contains mathematical formulas
- **THEN** system marks formula regions and flags them for formula processing

#### Scenario: Detect image/table regions
- **WHEN** document contains images or tables
- **THEN** system identifies their locations and marks them for special handling

### Requirement: Upload status display
The system SHALL display processing status for each uploaded file.

#### Scenario: Processing progress
- **WHEN** file is being processed
- **THEN** system shows current status (uploaded, parsing, OCR, structuring, completed, failed)

#### Scenario: Processing result summary
- **WHEN** processing completes
- **THEN** system displays page count, question count, detected formulas, and risk flags
