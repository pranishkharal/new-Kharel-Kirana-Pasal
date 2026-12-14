export const maxFeedbackBytes = 8 * 1024 * 1024;
export const attachmentHint = 'Up to 3 files, 8 MB total. JPG, PNG, WebP, MP4 or WebM.';
export const feedbackTypes = ['image/jpeg', 'image/png', 'image/webp', 'video/mp4', 'video/webm'];

export interface Feedback {
  id: string;
  name: string;
  message: string;
  created: string;
  media: string[];
  reply?: string;
}

export function attachmentError(files: File[]) {
  if (files.length > 3 || files.some(file => !file.size || !feedbackTypes.includes(file.type)) ||
      files.reduce((size, file) => size + file.size, 0) > maxFeedbackBytes) {
    return attachmentHint;
  }
  return '';
}
