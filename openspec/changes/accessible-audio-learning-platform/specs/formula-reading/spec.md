## ADDED Requirements

### Requirement: Mathematical formula recognition
The system SHALL recognize common mathematical formulas including exponents, roots, fractions, absolute values, and algebraic expressions.

#### Scenario: Exponent recognition
- **WHEN** system encounters x² or x^2
- **THEN** it generates spoken text "x 的平方"

#### Scenario: Fraction recognition
- **WHEN** system encounters (3x+1)/2
- **THEN** it generates spoken text "分数，分子 3x 加 1，分母 2" (detailed mode) or "3x 加 1 除以 2" (concise mode)

#### Scenario: Square root recognition
- **WHEN** system encounters √(a+b)
- **THEN** it generates spoken text "根号 a 加 b"

### Requirement: Chemistry formula recognition
The system SHALL recognize chemical formulas and equations.

#### Scenario: Chemical formula
- **WHEN** system encounters H₂O
- **THEN** it generates spoken text "H 二 O" or "水" based on context

#### Scenario: Chemical equation
- **WHEN** system encounters 2H₂ + O₂ → 2H₂O
- **THEN** it generates spoken text describing the equation with reactants and products

### Requirement: Dual reading modes
The system SHALL support both concise and detailed formula reading modes.

#### Scenario: Concise mode activation
- **WHEN** concise mode is selected for formula (x+1)²
- **THEN** system generates "x 加 1 的平方"

#### Scenario: Detailed mode activation
- **WHEN** detailed mode is selected for formula (x+1)²
- **THEN** system generates "括号开始，x 加 1，括号结束的平方"

#### Scenario: Mode switching
- **WHEN** teacher changes formula reading mode during review
- **THEN** system regenerates the spoken text in the new mode

### Requirement: Formula reading rule library
The system SHALL maintain a configurable rule library for formula-to-speech conversion.

#### Scenario: Standard rule application
- **WHEN** system encounters a recognized formula pattern
- **THEN** it applies the corresponding rule from the library

#### Scenario: Custom rule support
- **WHEN** teacher modifies formula reading text during review
- **THEN** system saves the custom reading as an override for that specific formula

### Requirement: Formula risk flagging
The system SHALL flag formulas that require human review.

#### Scenario: Complex formula detection
- **WHEN** system encounters a formula with high structural complexity
- **THEN** it marks it with risk_level "high" and requires human confirmation

#### Scenario: Ambiguous formula
- **WHEN** system detects potential ambiguity in formula interpretation
- **THEN** it flags it for human review with explanation of the ambiguity
