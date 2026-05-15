## ADDED Requirements

### Requirement: Question script template
The system SHALL generate audio scripts using standardized templates for each question type.

#### Scenario: Single choice script
- **WHEN** system generates script for a single choice question
- **THEN** output includes "第 N 题，单项选择题"，followed by stem, each option prefixed with "选项 X：", and "请选择 A、B、C 或 D"

#### Scenario: Fill-in-the-blank script
- **WHEN** system generates script for a fill-in-the-blank question
- **THEN** output includes "填空题"，followed by stem with blanks converted to "等于多少" or similar prompts, and "请填写答案"

#### Scenario: True/false script
- **WHEN** system generates script for a true/false question
- **THEN** output includes "判断题"，followed by stem, and "请判断正确或错误"

### Requirement: Formula integration in scripts
The system SHALL replace formula notation in scripts with spoken text.

#### Scenario: Formula in stem
- **WHEN** question stem contains a formula
- **THEN** system replaces formula with its spoken text version from formula-reading module

#### Scenario: Formula in options
- **WHEN** answer options contain formulas
- **THEN** system replaces each formula with spoken text while preserving option structure

### Requirement: Answer and explanation exclusion
The system SHALL exclude answers and explanations from scripts in exam mode.

#### Scenario: Answer region detection
- **WHEN** document contains answer or explanation sections
- **THEN** system identifies and excludes them from the audio script

#### Scenario: Answer leak prevention
- **WHEN** generating script in exam/practice mode
- **THEN** system verifies no answer content appears in the script

### Requirement: Script versioning
The system SHALL maintain version history for audio scripts.

#### Scenario: Script creation
- **WHEN** system first generates a script for a question
- **THEN** it creates version 1 with timestamp

#### Scenario: Script modification
- **WHEN** teacher edits a script during review
- **THEN** system increments version number and records reviewer and timestamp

### Requirement: Reading comprehension script handling
The system SHALL handle reading comprehension passages with appropriate segmentation.

#### Scenario: Long passage segmentation
- **WHEN** reading passage exceeds comfortable listening length
- **THEN** system segments it into paragraphs with clear markers

#### Scenario: Sub-question scripts
- **WHEN** generating scripts for sub-questions of reading comprehension
- **THEN** system includes reference to the passage material
