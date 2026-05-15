## ADDED Requirements

### Requirement: Task scheduling agent
The system SHALL use a task scheduling agent to orchestrate the paper processing workflow.

#### Scenario: Task creation
- **WHEN** teacher uploads a file
- **THEN** scheduling agent creates a processing task with status "已上传"

#### Scenario: Workflow execution
- **WHEN** task is created
- **THEN** scheduling agent invokes document parsing, question structuring, formula processing, script generation, and risk check in sequence

#### Scenario: Failure handling
- **WHEN** any step fails
- **THEN** scheduling agent records failure reason, updates task status to "处理失败", and notifies the user

### Requirement: Risk check agent
The system SHALL use a risk check agent to identify potential issues before human review.

#### Scenario: Question number continuity check
- **WHEN** risk agent processes questions
- **THEN** it verifies question numbers are sequential and flags gaps

#### Scenario: Option completeness check
- **WHEN** risk agent checks choice questions
- **THEN** it verifies each has at least 2 options and flags incomplete ones

#### Scenario: Answer leak check
- **WHEN** risk agent checks scripts
- **THEN** it scans for answer/explanation content that should not be in exam mode

#### Scenario: Formula review check
- **WHEN** risk agent encounters formulas
- **THEN** it flags them as requiring human confirmation

#### Scenario: OCR confidence check
- **WHEN** risk agent encounters low OCR confidence
- **THEN** it flags the content for human verification against original

### Requirement: Agent result persistence
The system SHALL persist all agent outputs for review and audit.

#### Scenario: Save agent output
- **WHEN** agent completes a processing step
- **THEN** system saves the output with timestamp and agent type

#### Scenario: Version tracking
- **WHEN** agent output is modified by human
- **THEN** system preserves original agent output and records the human modification

### Requirement: Agent task status tracking
The system SHALL provide real-time task status updates.

#### Scenario: Status display
- **WHEN** teacher views a processing task
- **THEN** system shows current step, completed steps, and any risk flags found

#### Scenario: Progress percentage
- **WHEN** task is processing
- **THEN** system displays approximate progress percentage

### Requirement: Manual override capability
The system SHALL allow humans to take over when agent processing fails.

#### Scenario: Agent failure recovery
- **WHEN** agent processing fails at any step
- **THEN** teacher can manually complete that step and continue the workflow

#### Scenario: Skip agent step
- **WHEN** teacher determines an agent step is unnecessary
- **THEN** teacher can skip that step with a recorded reason
