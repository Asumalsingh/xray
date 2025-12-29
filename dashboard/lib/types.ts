/**
 * Shared type definitions for the X-Ray dashboard
 */

export interface XRayTrace {
  traceId: string;
  pipelineName: string;
  startTime: string;
  endTime?: string;
  status: 'running' | 'completed' | 'failed';
  metadata?: Record<string, any>;
  steps: XRayStep[];
}

export interface XRayStep {
  stepId: string;
  stepName: string;
  stepType: string;
  startTime: string;
  endTime: string;
  duration: number;
  input: any;
  output: any;
  reasoning?: string;
  metadata?: Record<string, any>;
  evaluations?: Evaluation[];
  error?: {
    message: string;
    stack?: string;
  };
}

export interface Evaluation {
  itemId: string;
  item: any;
  result: 'passed' | 'failed';
  details: Record<string, {
    passed: boolean;
    value: any;
    expected?: any;
    message: string;
  }>;
  qualified?: boolean;
}
