import path from 'path'

export const storageConfig = {
  fileStoragePath: process.env.FILE_STORAGE_PATH || './uploads',
  audioStoragePath: process.env.AUDIO_STORAGE_PATH || './audio',
  maxFileSize: 50 * 1024 * 1024, // 50MB
  allowedFileTypes: [
    'image/jpeg',
    'image/png',
    'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  ],
  allowedExtensions: ['.jpg', '.jpeg', '.png', '.pdf', '.doc', '.docx'],
}

export function getFilePath(filename: string): string {
  return path.join(storageConfig.fileStoragePath, filename)
}

export function getAudioPath(filename: string): string {
  return path.join(storageConfig.audioStoragePath, filename)
}
