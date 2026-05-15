## ADDED Requirements

### Requirement: Side-by-side review interface
The system SHALL display original document and extracted questions side by side for review.

#### Scenario: Image and question comparison
- **WHEN** teacher opens review page
- **THEN** left panel shows original document page, right panel shows extracted structured questions

#### Scenario: Formula original comparison
- **WHEN** reviewing a formula
- **THEN** system shows original formula image alongside recognized formula and spoken text

### Requirement: Question review status management
The system SHALL track review status for each question.

#### Scenario: Status transitions
- **WHEN** question is first extracted
- **THEN** status is set to "待校对" (pending review)

#### Scenario: Risk flag status
- **WHEN** Agent detects potential issues
- **THEN** status changes to "有风险" (has risk) with specific risk details

#### Scenario: Confirmed status
- **WHEN** teacher confirms question is correct
- **THEN** status changes to "已校对" (reviewed)

#### Scenario: Needs modification status
- **WHEN** teacher identifies errors
- **THEN** status changes to "需修改" (needs modification)

### Requirement: Inline editing capability
The system SHALL allow teachers to edit all question fields during review.

#### Scenario: Edit question stem
- **WHEN** teacher clicks on question stem
- **THEN** system enables inline editing with save/cancel options

#### Scenario: Edit options
- **WHEN** teacher clicks on an answer option
- **THEN** system enables inline editing for that option

#### Scenario: Edit formula reading text
- **WHEN** teacher clicks on formula spoken text
- **THEN** system enables editing of the formula reading

### Requirement: Audio preview during review
The system SHALL allow teachers to preview audio before finalizing.

#### Scenario: Single question preview
- **WHEN** teacher clicks preview button on a question
- **THEN** system generates and plays a temporary audio of the current script

#### Scenario: Formula preview
- **WHEN** teacher clicks preview on formula reading
- **THEN** system plays just the formula audio portion

### Requirement: Batch review operations
The system SHALL support batch operations for efficiency.

#### Scenario: Confirm all low-risk questions
- **WHEN** teacher selects multiple low-risk questions and clicks confirm
- **THEN** system marks all selected questions as reviewed

#### Scenario: Review progress tracking
- **WHEN** teacher is reviewing
- **THEN** system displays count of reviewed, pending, and risk-flagged questions

### Requirement: Mandatory review enforcement
The system SHALL prevent publishing unreviewed questions.

#### Scenario: Publish attempt with unreviewed questions
- **WHEN** teacher attempts to publish while questions remain unreviewed
- **THEN** system blocks publishing and highlights unreviewed questions

#### Scenario: Audio generation gate
- **WHEN** teacher requests audio generation
- **THEN** system only generates audio for questions with "已校对" status
