/**
 * Core type definitions for the X-Ray tracing system
 */

export interface XRayTrace {
  traceId: string;              // Unique identifier (UUID)
  pipelineName: string;         // e.g., "competitor_selection"
  startTime: string;            // ISO timestamp
  endTime?: string;             // ISO timestamp (when trace completes)
  status: 'running' | 'completed' | 'failed';
  metadata?: Record<string, any>; // Custom metadata (userId, requestId, etc.)
  steps: XRayStep[];            // Ordered list of steps
}

export interface XRayStep {
  stepId: string;               // Unique identifier (UUID)
  stepName: string;             // Human-readable name (e.g., "keyword_generation")
  stepType: string;             // Type of step (e.g., "llm", "filter", "ranking", "api")
  startTime: string;            // ISO timestamp
  endTime: string;              // ISO timestamp
  duration: number;             // Milliseconds

  input: any;                   // Input data to this step
  output: any;                  // Output data from this step

  reasoning?: string;           // Why this step made its decision
  metadata?: Record<string, any>; // Step-specific metadata

  // Optional: For filter/evaluation steps
  evaluations?: Evaluation[];   // Detailed evaluation of each candidate

  // Optional: For steps that can fail
  error?: {
    message: string;
    stack?: string;
  };
}

export interface Evaluation {
  itemId: string;               // Identifier for the evaluated item
  item: any;                    // The actual item being evaluated
  result: 'passed' | 'failed';  // Did it pass or fail?
  details: Record<string, {     // Details for each criterion
    passed: boolean;
    value: any;                 // Actual value
    expected?: any;             // Expected value/threshold
    message: string;            // Human-readable explanation
  }>;
  qualified?: boolean;          // Overall qualification status
}

export interface XRayTracerConfig {
  apiEndpoint: string;          // Base URL for the API (e.g., "http://localhost:3000/api")
  pipelineName: string;         // Name of the pipeline being traced
  metadata?: Record<string, any>; // Global metadata for all traces
}

export interface StepContext {
  withInput(input: any): void;
  withOutput(output: any): void;
  withReasoning(reasoning: string): void;
  withEvaluations(evaluations: Evaluation[]): void;
  withMetadata(metadata: Record<string, any>): void;
}
