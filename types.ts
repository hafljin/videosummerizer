export interface SummaryData {
  threeLineSummary: string[];
  fiveLineSummary: string[];
  detailedSummary: string;
  actionItems: string[];
}

export enum ProcessStatus {
  IDLE = 'IDLE',
  PROCESSING = 'PROCESSING',
  SUCCESS = 'SUCCESS',
  ERROR = 'ERROR'
}

export type SummaryType = '3-line' | '5-line' | 'detail' | 'action' | 'transcript';
