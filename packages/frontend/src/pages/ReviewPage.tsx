import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import toast from 'react-hot-toast'
import { useReviewStore } from '../stores/review.store'

const statusLabels: Record<string, string> = {
  pending: '待校对',
  flagged: '有风险',
  confirmed: '已确认',
  rejected: '需修改',
  skipped: '已跳过',
}

const statusColors: Record<string, string> = {
  pending: 'var(--color-text-secondary)',
  flagged: 'var(--color-warning)',
  confirmed: 'var(--color-success)',
  rejected: 'var(--color-error)',
  skipped: 'var(--color-text-secondary)',
}

const riskTypeLabels: Record<string, string> = {
  ocr_low_confidence: 'OCR 置信度低',
  formula_detected: '包含公式',
  options_incomplete: '选项缺失',
  answer_leak_risk: '答案泄露风险',
}

export default function ReviewPage() {
  const { paperId } = useParams<{ paperId: string }>()
  const {
    questions,
    progress,
    logs,
    selectedQuestionId,
    loading,
    error,
    fetchQuestions,
    fetchProgress,
    fetchLogs,
    confirmQuestion,
    rejectQuestion,
    skipQuestion,
    selectQuestion,
    canPublish,
    publishPaper,
  } = useReviewStore()

  const [rejectReason, setRejectReason] = useState('')
  const [showRejectDialog, setShowRejectDialog] = useState(false)
  const [pendingRejectId, setPendingRejectId] = useState<string | null>(null)
  const [announcement, setAnnouncement] = useState('')

  useEffect(() => {
    if (paperId) {
      fetchQuestions(paperId)
      fetchProgress(paperId)
      fetchLogs(paperId)
    }
  }, [paperId, fetchQuestions, fetchProgress, fetchLogs])

  const announce = (message: string) => {
    setAnnouncement('')
    setTimeout(() => setAnnouncement(message), 50)
  }

  const handleConfirm = async (questionId: string) => {
    await confirmQuestion(questionId)
    announce('题目已确认')
    toast.success('题目已确认')
  }

  const handleReject = (questionId: string) => {
    setPendingRejectId(questionId)
    setShowRejectDialog(true)
  }

  const handleRejectSubmit = async () => {
    if (!pendingRejectId || !rejectReason.trim()) return
    await rejectQuestion(pendingRejectId, rejectReason)
    setShowRejectDialog(false)
    setRejectReason('')
    setPendingRejectId(null)
    announce('题目已标记需修改')
    toast.success('题目已标记需修改')
  }

  const handleSkip = async (questionId: string) => {
    await skipQuestion(questionId)
    announce('题目已跳过')
    toast.success('题目已跳过')
  }

  const handlePublish = async () => {
    if (!paperId) return
    const can = await canPublish(paperId)
    if (!can) {
      toast.error('所有题目必须经过校对后才能发布')
      announce('发布失败：所有题目必须经过校对')
      return
    }
    await publishPaper(paperId)
    toast.success('试卷已发布')
    announce('试卷已发布成功')
  }

  const selectedQuestion = questions.find((q) => q.id === selectedQuestionId)

  if (loading) {
    return <div role="status" aria-live="polite">加载中...</div>
  }

  if (error) {
    return <div role="alert" className="error">{error}</div>
  }

  return (
    <div className="review-page">
      <div aria-live="polite" className="live-region" role="status">
        {announcement}
      </div>

      <h1>试卷校对</h1>

      {progress && (
        <section aria-label="校对进度" className="review-progress">
          <div className="progress-bar" role="progressbar" aria-valuenow={progress.reviewed} aria-valuemin={0} aria-valuemax={progress.total} aria-label={`已校对 ${progress.reviewed} 题，共 ${progress.total} 题`}>
            <div className="progress-fill" style={{ width: `${progress.total > 0 ? (progress.reviewed / progress.total) * 100 : 0}%` }} />
          </div>
          <div className="progress-stats">
            <span>共 {progress.total} 题</span>
            <span>已确认: {progress.confirmed}</span>
            <span>需修改: {progress.rejected}</span>
            <span>已跳过: {progress.skipped}</span>
            <span>待校对: {progress.pending}</span>
            {progress.flagged > 0 && <span className="risk-badge">风险: {progress.flagged}</span>}
          </div>
          {progress.isComplete && (
            <button className="primary" onClick={handlePublish} aria-label="发布试卷给学生">
              发布试卷
            </button>
          )}
        </section>
      )}

      <div className="review-content">
        {/* Left panel: Original document preview */}
        <section className="review-left" aria-label="原图预览">
          <h2>原图预览</h2>
          <div className="document-preview" role="img" aria-label="试卷原图预览区域">
            <p>原图/PDF 预览区域</p>
            {selectedQuestion && (
              <p className="highlight-hint">
                高亮定位: 第 {selectedQuestion.questionNo} 题
              </p>
            )}
          </div>
        </section>

        {/* Right panel: Structured questions */}
        <section className="review-right" aria-label="结构化题目列表">
          <h2>题目列表</h2>
          <div className="question-list" role="list">
            {questions.map((question) => (
              <div
                key={question.id}
                className={`question-item ${selectedQuestionId === question.id ? 'selected' : ''}`}
                role="listitem"
                tabIndex={0}
                onClick={() => selectQuestion(question.id)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault()
                    selectQuestion(question.id)
                  }
                }}
                aria-label={`第 ${question.questionNo} 题，状态：${statusLabels[question.reviewStatus]}`}
              >
                <div className="question-header">
                  <span className="question-no">第 {question.questionNo} 题</span>
                  <span
                    className="status-badge"
                    style={{ color: statusColors[question.reviewStatus] }}
                    aria-label={`状态：${statusLabels[question.reviewStatus]}`}
                  >
                    {statusLabels[question.reviewStatus]}
                  </span>
                  {question.riskFlags.length > 0 && (
                    <span className="risk-badge" aria-label={`风险标记：${question.riskFlags.map((r) => riskTypeLabels[r.riskType] || r.riskType).join('、')}`}>
                      风险
                    </span>
                  )}
                </div>

                <p className="question-stem">{question.stem}</p>

                {question.options.length > 0 && (
                  <div className="question-options" aria-label="选项">
                    {question.options.map((opt) => (
                      <div key={opt.id} className="option">
                        <strong>{opt.label}.</strong> {opt.content}
                      </div>
                    ))}
                  </div>
                )}

                {question.riskFlags.length > 0 && (
                  <div className="risk-flags" aria-label="风险详情">
                    {question.riskFlags.map((flag) => (
                      <div key={flag.id} className="risk-flag">
                        <span className="risk-type">{riskTypeLabels[flag.riskType] || flag.riskType}</span>
                        <span className="risk-desc">{flag.description}</span>
                      </div>
                    ))}
                  </div>
                )}

                {question.audioScripts.length > 0 && (
                  <div className="audio-script" aria-label="听题稿">
                    <strong>听题稿:</strong> {question.audioScripts[0].content}
                  </div>
                )}

                <div className="question-actions" role="group" aria-label="校对操作">
                  <button
                    onClick={(e) => { e.stopPropagation(); handleConfirm(question.id) }}
                    disabled={question.reviewStatus === 'confirmed'}
                    aria-label={`确认第 ${question.questionNo} 题`}
                  >
                    确认
                  </button>
                  <button
                    onClick={(e) => { e.stopPropagation(); handleReject(question.id) }}
                    disabled={question.reviewStatus === 'rejected'}
                    aria-label={`标记第 ${question.questionNo} 题需修改`}
                  >
                    需修改
                  </button>
                  <button
                    onClick={(e) => { e.stopPropagation(); handleSkip(question.id) }}
                    disabled={question.reviewStatus === 'skipped'}
                    aria-label={`跳过第 ${question.questionNo} 题`}
                  >
                    跳过
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Review logs */}
      {logs.length > 0 && (
        <section aria-label="校对日志" className="review-logs">
          <h2>校对日志</h2>
          <table role="table" aria-label="校对操作记录">
            <thead>
              <tr>
                <th scope="col">时间</th>
                <th scope="col">操作人</th>
                <th scope="col">操作</th>
                <th scope="col">原因</th>
              </tr>
            </thead>
            <tbody>
              {logs.map((log) => (
                <tr key={log.id}>
                  <td>{new Date(log.createdAt).toLocaleString('zh-CN')}</td>
                  <td>{log.reviewer.name}</td>
                  <td>{statusLabels[log.action] || log.action}</td>
                  <td>{log.reason || '-'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      )}

      {/* Reject dialog */}
      {showRejectDialog && (
        <div className="dialog-overlay" role="dialog" aria-modal="true" aria-label="输入修改原因">
          <div className="dialog">
            <h3>请输入修改原因</h3>
            <textarea
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              placeholder="请描述需要修改的内容..."
              aria-label="修改原因"
              autoFocus
            />
            <div className="dialog-actions">
              <button onClick={handleRejectSubmit} disabled={!rejectReason.trim()}>
                确认
              </button>
              <button onClick={() => { setShowRejectDialog(false); setRejectReason(''); setPendingRejectId(null) }}>
                取消
              </button>
            </div>
          </div>
        </div>
      )}

      <style>{`
        .review-page { max-width: 1400px; margin: 0 auto; }
        .review-progress { margin-bottom: var(--spacing-lg); padding: var(--spacing-md); background: var(--color-surface); border-radius: var(--border-radius); }
        .progress-bar { height: 8px; background: var(--color-border); border-radius: 4px; overflow: hidden; margin-bottom: var(--spacing-sm); }
        .progress-fill { height: 100%; background: var(--color-primary); transition: width 0.3s; }
        .progress-stats { display: flex; gap: var(--spacing-md); flex-wrap: wrap; margin-bottom: var(--spacing-sm); }
        .review-content { display: flex; gap: var(--spacing-lg); }
        .review-left { flex: 1; min-width: 0; }
        .review-right { flex: 1; min-width: 0; }
        .document-preview { background: var(--color-surface); border: 1px solid var(--color-border); border-radius: var(--border-radius); min-height: 500px; display: flex; align-items: center; justify-content: center; }
        .highlight-hint { color: var(--color-primary); font-weight: bold; }
        .question-list { display: flex; flex-direction: column; gap: var(--spacing-md); }
        .question-item { border: 1px solid var(--color-border); border-radius: var(--border-radius); padding: var(--spacing-md); cursor: pointer; transition: border-color 0.2s; }
        .question-item:hover { border-color: var(--color-primary); }
        .question-item.selected { border-color: var(--color-primary); box-shadow: 0 0 0 2px var(--color-primary); }
        .question-header { display: flex; align-items: center; gap: var(--spacing-sm); margin-bottom: var(--spacing-sm); }
        .question-no { font-weight: bold; }
        .status-badge { font-size: 0.875rem; }
        .risk-badge { background: var(--color-warning); color: white; padding: 2px 8px; border-radius: 4px; font-size: 0.75rem; }
        .question-stem { margin-bottom: var(--spacing-sm); }
        .question-options { margin-bottom: var(--spacing-sm); padding-left: var(--spacing-md); }
        .option { margin-bottom: var(--spacing-xs); }
        .risk-flags { margin-bottom: var(--spacing-sm); padding: var(--spacing-sm); background: #fff3cd; border-radius: var(--border-radius); }
        .risk-flag { display: flex; gap: var(--spacing-sm); }
        .risk-type { font-weight: bold; }
        .audio-script { margin-bottom: var(--spacing-sm); padding: var(--spacing-sm); background: var(--color-surface); border-radius: var(--border-radius); font-size: 0.875rem; }
        .question-actions { display: flex; gap: var(--spacing-sm); }
        .review-logs { margin-top: var(--spacing-lg); }
        .review-logs table { width: 100%; border-collapse: collapse; }
        .review-logs th, .review-logs td { padding: var(--spacing-sm); border-bottom: 1px solid var(--color-border); text-align: left; }
        .dialog-overlay { position: fixed; inset: 0; background: rgba(0,0,0,0.5); display: flex; align-items: center; justify-content: center; z-index: 1000; }
        .dialog { background: white; padding: var(--spacing-lg); border-radius: var(--border-radius); max-width: 500px; width: 90%; }
        .dialog textarea { min-height: 100px; margin: var(--spacing-md) 0; }
        .dialog-actions { display: flex; gap: var(--spacing-sm); justify-content: flex-end; }
        .error { color: var(--color-error); padding: var(--spacing-md); }
      `}</style>
    </div>
  )
}
