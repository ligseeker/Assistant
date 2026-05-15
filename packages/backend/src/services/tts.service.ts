import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

interface TTSConfig {
  voice?: string
  rate?: string
  pitch?: string
}

const defaultConfig: TTSConfig = {
  voice: 'zh-CN-XiaoxiaoNeural',
  rate: '1.0',
  pitch: '0',
}

export async function generateAudio(
  scriptContent: string,
  config: TTSConfig = {}
): Promise<{ audioBuffer: Buffer; duration: number }> {
  const mergedConfig = { ...defaultConfig, ...config }

  // TODO: Replace with actual TTS service integration
  // Azure Neural TTS or iFlytek TTS with SSML
  // const ssml = generateSSML(scriptContent, mergedConfig)
  // const audioBuffer = await ttsClient.synthesize(ssml)

  const audioBuffer = Buffer.from([])
  const duration = Math.ceil(scriptContent.length * 0.15)

  return { audioBuffer, duration }
}

export async function generateQuestionAudio(
  questionId: string,
  scriptId: string,
  config: TTSConfig = {}
) {
  const script = await prisma.audioScript.findUnique({
    where: { id: scriptId },
  })
  if (!script) {
    throw new Error('听题稿不存在')
  }

  if (script.reviewStatus !== 'confirmed') {
    throw new Error('只能为已确认的听题稿生成音频')
  }

  const { audioBuffer, duration } = await generateAudio(script.content, config)

  const audioFile = await prisma.audioFile.create({
    data: {
      questionId,
      scriptId,
      fileName: `question_${questionId}_${Date.now()}.mp3`,
      fileSize: audioBuffer.length,
      duration,
      format: 'mp3',
    },
  })

  // TODO: Upload audioBuffer to object storage
  // await uploadToStorage(audioFile.fileName, audioBuffer)

  return audioFile
}

export async function generatePaperAudio(
  paperId: string,
  config: TTSConfig = {}
) {
  const total = await prisma.question.count({ where: { paperId } })
  const confirmed = await prisma.question.count({
    where: { paperId, reviewStatus: 'confirmed' },
  })

  if (total === 0 || confirmed !== total) {
    throw new Error('所有题目必须经过校对确认后才能生成整卷音频')
  }

  const questions = await prisma.question.findMany({
    where: { paperId },
    include: {
      audioScripts: {
        where: { reviewStatus: 'confirmed' },
        orderBy: { version: 'desc' },
        take: 1,
      },
    },
    orderBy: { questionNo: 'asc' },
  })

  const audioFiles = []
  for (const question of questions) {
    if (question.audioScripts.length === 0) {
      throw new Error(`第 ${question.questionNo} 题没有已确认的听题稿`)
    }
    const audioFile = await generateQuestionAudio(
      question.id,
      question.audioScripts[0].id,
      config
    )
    audioFiles.push(audioFile)
  }

  return audioFiles
}

export async function getQuestionAudioFiles(questionId: string) {
  return prisma.audioFile.findMany({
    where: { questionId },
    orderBy: { createdAt: 'desc' },
  })
}

export async function getPaperAudioFiles(paperId: string) {
  return prisma.audioFile.findMany({
    where: { question: { paperId } },
    include: { question: { select: { questionNo: true } } },
    orderBy: { question: { questionNo: 'asc' } },
  })
}

export async function deleteAudioFile(audioFileId: string) {
  const audioFile = await prisma.audioFile.findUnique({
    where: { id: audioFileId },
  })
  if (!audioFile) {
    throw new Error('音频文件不存在')
  }

  // TODO: Delete from object storage
  // await deleteFromStorage(audioFile.fileName)

  return prisma.audioFile.delete({ where: { id: audioFileId } })
}

export async function regenerateAudio(audioFileId: string, config: TTSConfig = {}) {
  const audioFile = await prisma.audioFile.findUnique({
    where: { id: audioFileId },
  })
  if (!audioFile) {
    throw new Error('音频文件不存在')
  }

  await deleteAudioFile(audioFileId)
  return generateQuestionAudio(audioFile.questionId, audioFile.scriptId, config)
}

export async function exportAudioFile(audioFileId: string) {
  const audioFile = await prisma.audioFile.findUnique({
    where: { id: audioFileId },
    include: {
      question: { select: { questionNo: true, paperId: true } },
      script: { select: { content: true } },
    },
  })
  if (!audioFile) {
    throw new Error('音频文件不存在')
  }

  // TODO: Get file from object storage
  // const buffer = await getFromStorage(audioFile.fileName)

  return {
    fileName: audioFile.fileName,
    metadata: audioFile,
  }
}

export async function exportPaperAudio(paperId: string) {
  const audioFiles = await getPaperAudioFiles(paperId)
  if (audioFiles.length === 0) {
    throw new Error('没有可导出的音频文件')
  }

  // TODO: Create ZIP with all audio files
  return {
    fileName: `paper_${paperId}_audio.zip`,
    fileCount: audioFiles.length,
  }
}

export function generateSSML(text: string, config: TTSConfig = {}): string {
  const mergedConfig = { ...defaultConfig, ...config }
  return `<speak version="1.0" xmlns="http://www.w3.org/2001/10/synthesis" xml:lang="zh-CN">
  <voice name="${mergedConfig.voice}">
    <prosody rate="${mergedConfig.rate}" pitch="${mergedConfig.pitch}">
      ${text}
    </prosody>
  </voice>
</speak>`
}
