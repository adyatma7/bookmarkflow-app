export type IntakeSource = 'url' | 'pdf' | 'ocr';

export interface IntakeResult {
  title: string;
  rawText: string;
  source: IntakeSource;
}

export class IntakeError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'IntakeError';
  }
}
