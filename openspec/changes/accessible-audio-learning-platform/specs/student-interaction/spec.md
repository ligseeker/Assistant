## ADDED Requirements

### Requirement: Student task list
The system SHALL display available practice tasks for the student.

#### Scenario: View task list
- **WHEN** student logs in
- **THEN** system shows list of assigned practices with status (pending, in-progress, completed)

#### Scenario: Resume incomplete task
- **WHEN** student selects an in-progress task
- **THEN** system resumes from the last answered question

### Requirement: Question-by-question navigation
The system SHALL allow students to navigate between questions.

#### Scenario: Next question
- **WHEN** student presses N or clicks next
- **THEN** system advances to the next question and plays its audio

#### Scenario: Previous question
- **WHEN** student presses P or clicks previous
- **THEN** system goes back to the previous question and plays its audio

#### Scenario: Current question indicator
- **WHEN** student is on any question
- **THEN** system announces "第 X 题，共 Y 题" via audio and visual display

### Requirement: Answer input by question type
The system SHALL support appropriate answer input for each question type.

#### Scenario: Single choice answer
- **WHEN** student presses A/B/C/D key
- **THEN** system selects that option and confirms "你选择了 X"

#### Scenario: Multiple choice answer
- **WHEN** student presses A/B/C/D keys for multiple choice
- **THEN** system toggles each selected option

#### Scenario: Fill-in-the-blank answer
- **WHEN** student types text answer
- **THEN** system accepts input and reads back "你的答案是 X"

#### Scenario: Answer confirmation
- **WHEN** student presses Enter to confirm
- **THEN** system saves the answer and moves to next question

### Requirement: Keyboard accessibility
The system SHALL support full keyboard operation for all student functions.

#### Scenario: All controls keyboard accessible
- **WHEN** student uses only keyboard
- **THEN** all functions (play, pause, navigate, answer, submit) are accessible

#### Scenario: Focus management
- **WHEN** student navigates with Tab key
- **THEN** focus moves logically through interactive elements with visible focus indicator

#### Scenario: Skip navigation
- **WHEN** student presses skip key K
- **THEN** system records the skip and moves to next question

### Requirement: Screen reader compatibility
The system SHALL work with NVDA, JAWS, and other screen readers.

#### Scenario: ARIA labels on controls
- **WHEN** screen reader encounters a control
- **THEN** it announces the control's purpose (e.g., "播放第 1 题按钮")

#### Scenario: Live region updates
- **WHEN** question changes or answer is confirmed
- **THEN** screen reader announces the update via ARIA live region

### Requirement: Exam mode isolation
The system SHALL prevent answer leakage in exam mode.

#### Scenario: No answer display in exam mode
- **WHEN** student is in exam/practice mode
- **THEN** system does not display or read answers, explanations, or hints

#### Scenario: Mode indicator
- **WHEN** student enters a task
- **THEN** system clearly announces whether it is exam mode or learning mode
