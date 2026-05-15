## ADDED Requirements

### Requirement: Agent 任务创建

系统 SHALL 在老师/家长上传试卷后自动创建 Agent 处理任务。

#### Scenario: 创建处理任务

- **WHEN** 老师上传一份试卷
- **THEN** 系统自动创建 Agent 处理任务，状态为 `uploaded`，记录创建时间

### Requirement: Agent 状态流转

系统 SHALL 按照状态机管理试卷处理流程。

#### Scenario: 正常状态流转

- **WHEN** 试卷上传成功
- **THEN** 系统按顺序执行：`uploaded` → `parsing` → `structuring` → `formula_processing` → `script_generating` → `risk_checking` → `waiting_review`

#### Scenario: 状态流转失败

- **WHEN** 任何步骤执行失败
- **THEN** 系统将状态改为 `processing_failed`，记录失败原因，支持重试或人工接管

#### Scenario: 人工校对完成

- **WHEN** 所有题目都已校对确认
- **THEN** 系统将状态从 `waiting_review` 改为 `generating_audio`

### Requirement: 任务状态查询

系统 SHALL 支持查询 Agent 处理任务的状态和进度。

#### Scenario: 查看处理进度

- **WHEN** 老师查看某份试卷的处理状态
- **THEN** 系统显示当前状态、已完成步骤、处理进度百分比

#### Scenario: 查看处理日志

- **WHEN** 老师点击"查看处理日志"按钮
- **THEN** 系统显示每个步骤的执行时间、状态、错误信息（如有）

### Requirement: 任务重试

系统 SHALL 支持对失败的任务进行重试。

#### Scenario: 重试失败任务

- **WHEN** 老师点击"重试"按钮，且试卷状态为 `processing_failed`
- **THEN** 系统从失败的步骤重新开始执行

#### Scenario: 重试成功

- **WHEN** 重试后任务成功完成
- **THEN** 系统更新状态，继续执行后续步骤

#### Scenario: 重试再次失败

- **WHEN** 重试后任务再次失败
- **THEN** 系统保持 `processing_failed` 状态，提示用户联系管理员或进行人工接管

### Requirement: 人工接管

系统 SHALL 支持在 Agent 处理失败时进行人工接管。

#### Scenario: 进入人工接管模式

- **WHEN** 试卷状态为 `processing_failed`，老师点击"人工接管"按钮
- **THEN** 系统允许老师手动完成剩余的处理步骤（如手动输入题目、手动生成听题稿）

#### Scenario: 人工接管完成

- **WHEN** 老师手动完成所有处理步骤
- **THEN** 系统将状态改为 `waiting_review`，进入正常校对流程

### Requirement: 风险标记

系统 SHALL 在处理过程中自动标记风险。

#### Scenario: 标记 OCR 风险

- **WHEN** OCR 识别置信度低于阈值
- **THEN** 系统生成风险标记，类型为 `ocr_low_confidence`，关联到具体题目

#### Scenario: 标记公式风险

- **WHEN** 系统识别到复杂公式
- **THEN** 系统生成风险标记，类型为 `formula_detected`，关联到具体题目

#### Scenario: 标记选项缺失风险

- **WHEN** 系统识别到选择题选项数量不足
- **THEN** 系统生成风险标记，类型为 `options_incomplete`，关联到具体题目

#### Scenario: 标记答案泄露风险

- **WHEN** 系统检测到听题稿中可能包含答案内容
- **THEN** 系统生成风险标记，类型为 `answer_leak_risk`，关联到具体题目

### Requirement: Agent 执行超时

系统 SHALL 对 Agent 执行步骤设置超时机制。

#### Scenario: 步骤执行超时

- **WHEN** 某个步骤执行时间超过预设阈值（如 10 分钟）
- **THEN** 系统将状态改为 `processing_failed`，记录超时错误，支持重试

### Requirement: Agent 审计日志

系统 SHALL 记录 Agent 所有操作的审计日志。

#### Scenario: 记录步骤执行

- **WHEN** Agent 开始执行某个步骤
- **THEN** 系统记录日志：任务 ID、步骤名称、开始时间、执行状态

#### Scenario: 记录步骤完成

- **WHEN** Agent 完成某个步骤
- **THEN** 系统记录日志：任务 ID、步骤名称、完成时间、执行结果、耗时

#### Scenario: 记录步骤失败

- **WHEN** Agent 执行某个步骤失败
- **THEN** 系统记录日志：任务 ID、步骤名称、失败时间、错误信息、堆栈跟踪
