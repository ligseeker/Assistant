import { useEffect, useState, useRef, useCallback } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { useStudentStore } from '../stores/student.store'

const questionTypeLabels: Record<string, string> = {
  single_choice: '单项选择题',
  multiple_choice: '多项选择题',
  true_false: '判断题',
  fill_in_blank: '填空题',
  short_answer: '简答题',
  calculation: '计算题',
}

export default function StudentPage() {
  const { paperId } = useParams<{ paperId: string }>()
  const navigate = useNavigate()
  const {
    currentPaper,
    currentQuestionIndex,
    answers,
    isPlaying,
    loading,
    error,
    fetchPaper,
    nextQuestion,
    prevQuestion,
    setCurrentQuestion,
    saveAnswer,
    skipQuestion,
    markDifficult,
    updatePlayCount,
    submitPaper,
    setPlaying,
    getCurrentQuestion,
  } = useStudentStore()

  const [selectedAnswer, setSelectedAnswer] = useState('')
  const [fillInAnswer, setFillInAnswer] = useState('')
  const [announcement, setAnnouncement] = useState('')
  const [showSubmitConfirm, setShowSubmitConfirm] = useState(false)
  const [questionStartTime, setQuestionStartTime] = useState(Date.now())
  const audioRef = useRef<HTMLAudioElement>(null)

  useEffect(() => {
    if (paperId) {
      fetchPaper(paperId)
    }
  }, [paperId, fetchPaper])

  useEffect(() => {
    setQuestionStartTime(Date.now())
    setSelectedAnswer('')
    setFillInAnswer('')
  }, [currentQuestionIndex])

  const announce = (message: string) => {
    setAnnouncement('')
    setTimeout(() => setAnnouncement(message), 50)
  }

  const currentQuestion = getCurrentQuestion()

  const getTimeSpent = () => {
    return Math.round((Date.now() - questionStartTime) / 1000)
  }

  const handlePlayAudio = useCallback(async () => {
    if (!audioRef.current || !currentQuestion || !paperId) return
    if (isPlaying) {
      audioRef.current.pause()
      setPlaying(false)
      announce('音频已暂停')
    } else {
      try {
        await audioRef.current.play()
        setPlaying(true)
        announce('正在播放')
        await updatePlayCount(paperId, currentQuestion.id)
      } catch {
        announce('音频播放失败')
      }
    }
  }, [isPlaying, currentQuestion, paperId, setPlaying, updatePlayCount, announce])

  const handleReplayAudio = useCallback(() => {
    if (!audioRef.current) return
    audioRef.current.currentTime = 0
    audioRef.current.play()
    setPlaying(true)
    announce('重新播放')
  }, [setPlaying, announce])

  const handleSelectAnswer = useCallback(async (answer: string) => {
    if (!currentQuestion || !paperId) return
    setSelectedAnswer(answer)
    await saveAnswer(paperId, currentQuestion.id, answer, getTimeSpent())
    announce(`已选择 ${answer}`)
    toast.success(`答案已保存: ${answer}`)
  }, [currentQuestion, paperId, saveAnswer, announce])

  const handleFillInSubmit = useCallback(async () => {
    if (!currentQuestion || !paperId || !fillInAnswer.trim()) return
    await saveAnswer(paperId, currentQuestion.id, fillInAnswer, getTimeSpent())
    announce('答案已保存')
    toast.success('答案已保存')
  }, [currentQuestion, paperId, fillInAnswer, saveAnswer, announce])

  const handleSkip = useCallback(async () => {
    if (!currentQuestion || !paperId) return
    await skipQuestion(paperId, currentQuestion.id)
    announce('已跳过此题')
    toast.success('已跳过')
    nextQuestion()
  }, [currentQuestion, paperId, skipQuestion, announce, nextQuestion])

  const handleMarkDifficult = useCallback(async () => {
    if (!currentQuestion || !paperId) return
    await markDifficult(paperId, currentQuestion.id)
    announce('已标记为不会')
    toast.success('已标记为不会')
  }, [currentQuestion, paperId, markDifficult, announce])

  const handleSubmit = useCallback(async () => {
    if (!paperId) return
    const result = await submitPaper(paperId)
    if (result.unanswered > 0) {
      setShowSubmitConfirm(true)
    } else {
      toast.success('试卷已提交')
      announce('试卷已提交成功')
      navigate('/')
    }
  }, [paperId, submitPaper, announce, navigate])

  const handleConfirmSubmit = useCallback(async () => {
    setShowSubmitConfirm(false)
    toast.success('试卷已提交')
    announce('试卷已提交成功')
    navigate('/')
  }, [announce, navigate])

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) {
        if (e.key === 'Enter' && e.target instanceof HTMLInputElement) {
          handleFillInSubmit()
          return
        }
        return
      }

      switch (e.key) {
        case ' ':
          e.preventDefault()
          handlePlayAudio()
          break
        case 'r':
        case 'R':
          handleReplayAudio()
          break
        case 'n':
        case 'N':
          nextQuestion()
          announce(`第 ${(currentQuestionIndex + 2)} 题`)
          break
        case 'p':
        case 'P':
          prevQuestion()
          announce(`第 ${currentQuestionIndex} 题`)
          break
        case 'a':
        case 'A':
          if (currentQuestion?.type === 'single_choice') handleSelectAnswer('A')
          break
        case 'b':
        case 'B':
          if (currentQuestion?.type === 'single_choice') handleSelectAnswer('B')
          break
        case 'c':
        case 'C':
          if (currentQuestion?.type === 'single_choice') handleSelectAnswer('C')
          break
        case 'd':
        case 'D':
          if (currentQuestion?.type === 'single_choice') handleSelectAnswer('D')
          break
        case 'k':
        case 'K':
          handleSkip()
          break
        case 'm':
        case 'M':
          handleMarkDifficult()
          break
        case 'Enter':
          if (e.ctrlKey) {
            handleSubmit()
          }
          break
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [currentQuestion, currentQuestionIndex, handlePlayAudio, handleReplayAudio, nextQuestion, prevQuestion, handleSelectAnswer, handleSkip, handleMarkDifficult, handleSubmit, handleFillInSubmit, announce])

  if (loading) {
    return <div role="status" aria-live="polite">加载中...</div>
  }

  if (error) {
    return <div role="alert" className="error">{error}</div>
  }

  if (!currentPaper || !currentQuestion) {
    return <div role="status">没有可作答的试卷</div>
  }

  const currentAnswer = answers.get(currentQuestion.id)

  return (
    <div className="student-page">
      <div aria-live="polite" className="live-region" role="status">
        {announcement}
      </div>

      <header className="paper-header">
        <h1>{currentPaper.title}</h1>
        <div className="progress-info" aria-label="答题进度">
          第 {currentQuestionIndex + 1} / {currentPaper.questions.length} 题
          {currentAnswer?.answer && <span className="answered-badge">已答</span>}
          {currentAnswer?.skipped && <span className="skipped-badge">已跳过</span>}
          {currentAnswer?.markedDifficult && <span className="difficult-badge">不会</span>}
        </div>
      </header>

      <section className="question-section" aria-label="当前题目">
        <div className="question-info">
          <span className="question-no">第 {currentQuestion.questionNo} 题</span>
          <span className="question-type">{questionTypeLabels[currentQuestion.type] || currentQuestion.type}</span>
        </div>

        <div className="question-stem" aria-label="题目内容">
          {currentQuestion.stem}
        </div>

        {currentQuestion.audioFiles.length > 0 && (
          <div className="audio-player" aria-label="音频播放器">
            <audio
              ref={audioRef}
              src={`/api/audio/file/${currentQuestion.audioFiles[0].fileName}`}
              onEnded={() => setPlaying(false)}
              aria-label="题目音频"
            />
            <div className="audio-controls" role="group" aria-label="音频控制">
              <button onClick={handlePlayAudio} aria-label={isPlaying ? '暂停' : '播放'}>
                {isPlaying ? '暂停' : '播放'}
              </button>
              <button onClick={handleReplayAudio} aria-label="重新播放">
                重新播放
              </button>
              <span className="play-count" aria-label={`已播放 ${currentAnswer?.playCount || 0} 次`}>
                播放次数: {currentAnswer?.playCount || 0}
              </span>
            </div>
          </div>
        )}

        <div className="answer-area" aria-label="答题区域">
          {currentQuestion.type === 'single_choice' && (
            <div className="choice-options" role="radiogroup" aria-label="选择答案">
              {currentQuestion.options.map((opt) => (
                <button
                  key={opt.id}
                  className={`choice-btn ${selectedAnswer === opt.label ? 'selected' : ''}`}
                  onClick={() => handleSelectAnswer(opt.label)}
                  role="radio"
                  aria-checked={selectedAnswer === opt.label}
                  aria-label={`选项 ${opt.label}: ${opt.content}`}
                >
                  <strong>{opt.label}.</strong> {opt.content}
                </button>
              ))}
            </div>
          )}

          {currentQuestion.type === 'multiple_choice' && (
            <div className="choice-options" role="group" aria-label="选择多个答案">
              {currentQuestion.options.map((opt) => (
                <button
                  key={opt.id}
                  className={`choice-btn ${selectedAnswer.includes(opt.label) ? 'selected' : ''}`}
                  onClick={() => {
                    const current = selectedAnswer.split('').filter(c => c !== opt.label)
                    if (selectedAnswer.includes(opt.label)) {
                      setSelectedAnswer(current.join(''))
                    } else {
                      setSelectedAnswer([...current, opt.label].sort().join(''))
                    }
                  }}
                  aria-label={`选项 ${opt.label}: ${opt.content}`}
                >
                  <strong>{opt.label}.</strong> {opt.content}
                </button>
              ))}
            </div>
          )}

          {currentQuestion.type === 'true_false' && (
            <div className="choice-options" role="radiogroup" aria-label="判断正误">
              <button
                className={`choice-btn ${selectedAnswer === 'true' ? 'selected' : ''}`}
                onClick={() => handleSelectAnswer('true')}
                role="radio"
                aria-checked={selectedAnswer === 'true'}
              >
                正确
              </button>
              <button
                className={`choice-btn ${selectedAnswer === 'false' ? 'selected' : ''}`}
                onClick={() => handleSelectAnswer('false')}
                role="radio"
                aria-checked={selectedAnswer === 'false'}
              >
                错误
              </button>
            </div>
          )}

          {currentQuestion.type === 'fill_in_blank' && (
            <div className="fill-in-area">
              <label htmlFor="fill-in-input">请输入答案:</label>
              <div className="input-group">
                <input
                  id="fill-in-input"
                  type="text"
                  value={fillInAnswer}
                  onChange={(e) => setFillInAnswer(e.target.value)}
                  placeholder="输入答案..."
                  aria-label="填空答案"
                />
                <button onClick={handleFillInSubmit} disabled={!fillInAnswer.trim()}>
                  确认
                </button>
              </div>
            </div>
          )}
        </div>
      </section>

      <nav className="question-nav" aria-label="题目导航">
        <button onClick={prevQuestion} disabled={currentQuestionIndex === 0} aria-label="上一题">
          上一题
        </button>
        <button onClick={handleSkip} aria-label="跳过此题">
          跳过 (K)
        </button>
        <button onClick={handleMarkDifficult} aria-label="标记为不会">
          标记不会 (M)
        </button>
        <button
          onClick={() => {
            nextQuestion()
            announce(`第 ${currentQuestionIndex + 2} 题`)
          }}
          disabled={currentQuestionIndex === currentPaper.questions.length - 1}
          aria-label="下一题"
        >
          下一题 (N)
        </button>
      </nav>

      <section className="question-list-section" aria-label="题目列表">
        <h2>题目列表</h2>
        <div className="question-grid" role="list">
          {currentPaper.questions.map((q, index) => {
            const answer = answers.get(q.id)
            return (
              <button
                key={q.id}
                className={`question-grid-item ${index === currentQuestionIndex ? 'current' : ''} ${answer?.answer ? 'answered' : ''} ${answer?.skipped ? 'skipped' : ''} ${answer?.markedDifficult ? 'difficult' : ''}`}
                onClick={() => setCurrentQuestion(index)}
                role="listitem"
                aria-label={`第 ${q.questionNo} 题${answer?.answer ? '，已答' : ''}${answer?.skipped ? '，已跳过' : ''}${answer?.markedDifficult ? '，标记不会' : ''}`}
              >
                {q.questionNo}
              </button>
            )
          })}
        </div>
      </section>

      <section className="submit-section" aria-label="提交试卷">
        <button className="primary submit-btn" onClick={handleSubmit} aria-label="提交试卷 (Ctrl+Enter)">
          提交试卷 (Ctrl+Enter)
        </button>
      </section>

      {showSubmitConfirm && (
        <div className="dialog-overlay" role="dialog" aria-modal="true" aria-label="确认提交">
          <div className="dialog">
            <h3>确认提交</h3>
            <p>您还有未作答的题目，确定要提交吗？</p>
            <div className="dialog-actions">
              <button className="primary" onClick={handleConfirmSubmit}>确认提交</button>
              <button onClick={() => setShowSubmitConfirm(false)}>继续作答</button>
            </div>
          </div>
        </div>
      )}

      <section className="shortcuts-help" aria-label="键盘快捷键">
        <h2>快捷键说明</h2>
        <dl>
          <dt>空格</dt><dd>播放/暂停</dd>
          <dt>R</dt><dd>重新播放</dd>
          <dt>N</dt><dd>下一题</dd>
          <dt>P</dt><dd>上一题</dd>
          <dt>A/B/C/D</dt><dd>选择答案</dd>
          <dt>Enter</dt><dd>确认填空答案</dd>
          <dt>K</dt><dd>跳过</dd>
          <dt>M</dt><dd>标记不会</dd>
          <dt>Ctrl+Enter</dt><dd>提交试卷</dd>
        </dl>
      </section>

      <style>{`
        .student-page { max-width: 900px; margin: 0 auto; }
        .paper-header { margin-bottom: var(--spacing-lg); }
        .progress-info { display: flex; align-items: center; gap: var(--spacing-sm); margin-top: var(--spacing-sm); }
        .answered-badge { background: var(--color-success); color: white; padding: 2px 8px; border-radius: 4px; font-size: 0.75rem; }
        .skipped-badge { background: var(--color-text-secondary); color: white; padding: 2px 8px; border-radius: 4px; font-size: 0.75rem; }
        .difficult-badge { background: var(--color-warning); color: white; padding: 2px 8px; border-radius: 4px; font-size: 0.75rem; }
        .question-section { margin-bottom: var(--spacing-lg); }
        .question-info { display: flex; gap: var(--spacing-md); margin-bottom: var(--spacing-md); }
        .question-no { font-weight: bold; font-size: var(--font-size-lg); }
        .question-type { color: var(--color-text-secondary); }
        .question-stem { font-size: var(--font-size-lg); line-height: 1.8; margin-bottom: var(--spacing-lg); }
        .audio-player { margin-bottom: var(--spacing-lg); padding: var(--spacing-md); background: var(--color-surface); border-radius: var(--border-radius); }
        .audio-controls { display: flex; align-items: center; gap: var(--spacing-md); }
        .play-count { color: var(--color-text-secondary); font-size: 0.875rem; }
        .answer-area { margin-bottom: var(--spacing-lg); }
        .choice-options { display: flex; flex-direction: column; gap: var(--spacing-sm); }
        .choice-btn { text-align: left; padding: var(--spacing-md); border: 2px solid var(--color-border); border-radius: var(--border-radius); transition: all 0.2s; }
        .choice-btn:hover { border-color: var(--color-primary); }
        .choice-btn.selected { border-color: var(--color-primary); background: rgba(26, 115, 232, 0.1); }
        .fill-in-area { margin-bottom: var(--spacing-md); }
        .input-group { display: flex; gap: var(--spacing-sm); margin-top: var(--spacing-sm); }
        .input-group input { flex: 1; }
        .question-nav { display: flex; gap: var(--spacing-sm); margin-bottom: var(--spacing-lg); }
        .question-list-section { margin-bottom: var(--spacing-lg); }
        .question-grid { display: flex; flex-wrap: wrap; gap: var(--spacing-sm); }
        .question-grid-item { width: 48px; height: 48px; display: flex; align-items: center; justify-content: center; border: 2px solid var(--color-border); border-radius: var(--border-radius); font-weight: bold; }
        .question-grid-item.current { border-color: var(--color-primary); background: var(--color-primary); color: white; }
        .question-grid-item.answered { border-color: var(--color-success); background: rgba(30, 142, 62, 0.1); }
        .question-grid-item.skipped { border-color: var(--color-text-secondary); }
        .question-grid-item.difficult { border-color: var(--color-warning); }
        .submit-section { text-align: center; margin-bottom: var(--spacing-lg); }
        .submit-btn { padding: var(--spacing-md) var(--spacing-xl); font-size: var(--font-size-lg); }
        .shortcuts-help { padding: var(--spacing-md); background: var(--color-surface); border-radius: var(--border-radius); }
        .shortcuts-help dl { display: grid; grid-template-columns: 100px 1fr; gap: var(--spacing-xs) var(--spacing-md); margin-top: var(--spacing-sm); }
        .shortcuts-help dt { font-weight: bold; }
        .dialog-overlay { position: fixed; inset: 0; background: rgba(0,0,0,0.5); display: flex; align-items: center; justify-content: center; z-index: 1000; }
        .dialog { background: white; padding: var(--spacing-lg); border-radius: var(--border-radius); max-width: 400px; width: 90%; }
        .dialog-actions { display: flex; gap: var(--spacing-sm); justify-content: flex-end; margin-top: var(--spacing-md); }
        .error { color: var(--color-error); padding: var(--spacing-md); }
      `}</style>
    </div>
  )
}
