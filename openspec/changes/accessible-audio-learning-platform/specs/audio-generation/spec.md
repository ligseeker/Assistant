## ADDED Requirements

### Requirement: Per-question audio generation
The system SHALL generate one independent audio file per question.

#### Scenario: Single question audio
- **WHEN** teacher requests audio generation for a reviewed question
- **THEN** system calls TTS service and produces an MP3 file for that question

#### Scenario: Batch audio generation
- **WHEN** teacher requests audio generation for an entire paper
- **THEN** system generates audio files for all reviewed questions sequentially

### Requirement: Audio export options
The system SHALL support multiple export formats.

#### Scenario: Single question export
- **WHEN** teacher selects a single question audio and clicks export
- **THEN** system downloads the MP3 file

#### Scenario: Whole paper merge export
- **WHEN** teacher selects whole paper export
- **THEN** system merges all question audios into one MP3 with sequential order

#### Scenario: Batch ZIP export
- **WHEN** teacher selects multiple question audios
- **THEN** system packages them into a ZIP file with naming convention

### Requirement: Audio file naming convention
The system SHALL use consistent naming for audio files.

#### Scenario: Standard naming
- **WHEN** audio is generated for question 1 of "高一数学练习"
- **THEN** file is named "高一数学练习_第01题.mp3"

#### Scenario: Whole paper naming
- **WHEN** whole paper audio is generated
- **THEN** file is named "高一数学练习_整卷音频.mp3"

### Requirement: Audio playback controls
The system SHALL provide standard playback controls for students.

#### Scenario: Play and pause
- **WHEN** student presses Space or clicks play button
- **THEN** audio plays; pressing again pauses

#### Scenario: Replay current question
- **WHEN** student presses R or clicks replay
- **THEN** current question audio restarts from beginning

#### Scenario: Speed adjustment
- **WHEN** student adjusts playback speed
- **THEN** audio plays at selected speed (0.75x, 1.0x, 1.25x, 1.5x)

### Requirement: Audio regeneration
The system SHALL allow regenerating audio after script edits.

#### Scenario: Regenerate single question
- **WHEN** teacher edits a script and requests regeneration
- **THEN** system replaces the old audio with newly generated version

#### Scenario: Version tracking
- **WHEN** audio is regenerated
- **THEN** system records the generation timestamp and version number
