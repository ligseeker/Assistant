## ADDED Requirements

### Requirement: Automatic answer saving
The system SHALL automatically save student answers and activity data.

#### Scenario: Save on answer
- **WHEN** student confirms an answer
- **THEN** system saves answer content, timestamp, and question ID

#### Scenario: Save playback data
- **WHEN** student plays a question audio
- **THEN** system increments play count for that question

#### Scenario: Save navigation data
- **WHEN** student skips or marks a question as unknown
- **THEN** system records the skip/unknown status

### Requirement: Answer record data model
The system SHALL store comprehensive answer records per student per question.

#### Scenario: Complete record fields
- **WHEN** student submits a practice
- **THEN** system stores: student_id, paper_id, question_id, answer, is_submitted, play_count, duration_seconds, marked_unknown, submitted_at

### Requirement: Teacher/parent viewing
The system SHALL allow teachers and parents to view student answer records.

#### Scenario: View completion status
- **WHEN** teacher opens a student's practice record
- **THEN** system shows total questions, answered count, skipped count, and completion rate

#### Scenario: View per-question details
- **WHEN** teacher clicks on a specific question
- **THEN** system shows student's answer, play count, time spent, and whether it was skipped

### Requirement: Analytics and insights
The system SHALL provide analysis of student performance.

#### Scenario: Frequently replayed questions
- **WHEN** teacher views analytics
- **THEN** system highlights questions with highest replay counts as potential difficulty areas

#### Scenario: Error pattern identification
- **WHEN** teacher views wrong answer analysis
- **THEN** system groups errors by question type and topic

#### Scenario: Time analysis
- **WHEN** teacher views time analysis
- **THEN** system shows average time per question and flags unusually long/short durations

### Requirement: Practice submission
The system SHALL support formal submission of practice sessions.

#### Scenario: Submit practice
- **WHEN** student presses Ctrl+Enter or clicks submit
- **THEN** system confirms submission, marks practice as completed, and shows summary

#### Scenario: Auto-save on exit
- **WHEN** student exits without submitting
- **THEN** system saves progress and marks practice as in-progress for later resumption
