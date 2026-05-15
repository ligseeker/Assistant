## ADDED Requirements

### Requirement: 文件上传

系统 SHALL 支持老师和家长上传试卷文件，支持图片（JPG、PNG、JPEG）、扫描版 PDF、普通 PDF 和 Word 文档（doc、docx）格式。

#### Scenario: 老师上传图片试卷

- **WHEN** 老师选择一张 JPG 格式的试卷图片并点击上传
- **THEN** 系统接收文件，显示上传成功，创建试卷任务，状态为 `uploaded`

#### Scenario: 家长上传 PDF 试卷

- **WHEN** 家长选择一份 10 页的 PDF 试卷并点击上传
- **THEN** 系统接收文件，显示上传成功，创建试卷任务，状态为 `uploaded`

#### Scenario: 上传不支持的文件格式

- **WHEN** 用户尝试上传一份 Excel 文件
- **THEN** 系统拒绝上传，提示"不支持的文件格式，请上传图片、PDF 或 Word 文档"

#### Scenario: 上传超过大小限制的文件

- **WHEN** 用户尝试上传一份 60MB 的 PDF 文件（超过 50MB 限制）
- **THEN** 系统拒绝上传，提示"文件大小超过限制（最大 50MB）"

### Requirement: 文档解析

系统 SHALL 对上传的文件进行自动解析，判断文件类型并调用 OCR 或文本提取。

#### Scenario: 解析扫描版 PDF

- **WHEN** 系统接收到一份扫描版 PDF
- **THEN** 系统调用 OCR 服务识别文字，提取文本内容和位置信息，试卷状态变为 `parsing`

#### Scenario: 解析普通 PDF

- **WHEN** 系统接收到一份普通 PDF（非扫描版）
- **THEN** 系统直接提取文本内容，试卷状态变为 `parsing`

#### Scenario: 解析 Word 文档

- **WHEN** 系统接收到一份 Word 文档
- **THEN** 系统提取文本内容和格式信息，试卷状态变为 `parsing`

#### Scenario: 解析图片文件

- **WHEN** 系统接收到一张试卷图片
- **THEN** 系统调用 OCR 服务识别文字，提取文本内容和位置信息，试卷状态变为 `parsing`

#### Scenario: OCR 服务调用失败

- **WHEN** 系统调用 OCR 服务时发生网络错误或服务不可用
- **THEN** 系统记录错误日志，试卷状态变为 `processing_failed`，提示用户"文档解析失败，请稍后重试或联系管理员"

#### Scenario: OCR 识别置信度低

- **WHEN** OCR 识别结果中有超过 30% 的文字置信度低于 0.8
- **THEN** 系统标记该试卷存在 OCR 风险，生成风险标记，提示"部分内容识别置信度较低，请仔细校对"

### Requirement: 文档解析结果输出

系统 SHALL 输出结构化的文档解析结果，包括文档类型、页数、是否包含公式、是否包含图片题等元信息。

#### Scenario: 正常解析结果

- **WHEN** 系统完成一份 8 页试卷的解析
- **THEN** 系统输出解析结果，包含：文档类型、页数（8）、是否包含公式、是否包含图片题、OCR 置信度、风险标记列表

### Requirement: 文件访问鉴权

系统 SHALL 对上传的文件和解析结果实施访问鉴权，只有授权用户才能访问。

#### Scenario: 未授权用户访问文件

- **WHEN** 未登录用户尝试访问已上传的试卷文件
- **THEN** 系统拒绝访问，返回 401 未授权错误

#### Scenario: 非关联用户访问文件

- **WHEN** 老师 A 尝试访问老师 B 上传的试卷文件
- **THEN** 系统拒绝访问，返回 403 权限不足错误
