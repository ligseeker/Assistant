## ADDED Requirements

### Requirement: Question type recognition
The system SHALL identify question types including single-choice, multiple-choice, true/false, fill-in-the-blank, short answer, calculation, reading comprehension, and essay.

#### Scenario: Single choice identification
- **WHEN** system encounters a question with A/B/C/D options
- **THEN** it classifies it as single_choice and extracts stem and all options

#### Scenario: Multiple choice identification
- **WHEN** system encounters a question with multiple correct answer indicators
- **THEN** it classifies it as multiple_choice and extracts all options

#### Scenario: True/false identification
- **WHEN** system encounters a question with correct/incorrect or true/false indicators
- **THEN** it classifies it as true_false

#### Scenario: Fill-in-the-blank identification
- **WHEN** system encounters blanks, underscores, or parentheses indicating missing answers
- **THEN** it classifies it as fill_blank and marks blank positions

### Requirement: Question splitting
The system SHALL split documents into individual questions based on question numbers and structure.

#### Scenario: Standard question number detection
- **WHEN** system encounters numbered items (1. 2. 3. or (1) (2) (3) or 一、二、三)
- **THEN** it splits content at each question number boundary

#### Scenario: Section header detection
- **WHEN** system encounters section headers like "一、选择题" or "二、填空题"
- **THEN** it identifies the section and applies appropriate question type to items within

#### Scenario: Non-sequential question numbers
- **WHEN** question numbers are not sequential (e.g., 1, 2, 4 skipping 3)
- **THEN** system flags this as a structural anomaly for human review

### Requirement: Option extraction
The system SHALL extract answer options from choice questions.

#### Scenario: Standard option format
- **WHEN** question has options labeled A. B. C. D.
- **THEN** system extracts each option with its label and content

#### Scenario: Non-standard option format
- **WHEN** options use A、 or A) or （A） format
- **THEN** system recognizes and extracts options correctly

#### Scenario: Incomplete options
- **WHEN** a choice question has fewer than 2 options detected
- **THEN** system flags it as an anomaly for human review

### Requirement: Structured output format
The system SHALL output structured JSON data for each question.

#### Scenario: Complete question structure
- **WHEN** question processing completes
- **THEN** system outputs JSON with question_id, question_no, type, stem, options (if applicable), and risk_flags

#### Scenario: Question with formula
- **WHEN** question contains mathematical formulas
- **THEN** system includes formula_items field with detected formulas and their positions

### Requirement: Reading comprehension material separation
The system SHALL separate reading comprehension passages from associated sub-questions.

#### Scenario: Passage and questions separation
- **WHEN** system encounters a reading passage followed by multiple sub-questions
- **THEN** it identifies the passage as shared material and links sub-questions to it

#### Scenario: Multi-passage document
- **WHEN** document contains multiple reading comprehension sections
- **THEN** system correctly pairs each passage with its associated questions
