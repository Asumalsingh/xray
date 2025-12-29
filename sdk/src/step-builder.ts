import { XRayStep, Evaluation, StepContext } from './types';
import { randomUUID } from 'crypto';

/**
 * StepBuilder provides a fluent API for building step data
 */
export class StepBuilder implements StepContext {
  private step: XRayStep;

  constructor(stepName: string, stepType: string) {
    this.step = {
      stepId: randomUUID(),
      stepName,
      stepType,
      startTime: new Date().toISOString(),
      endTime: '', // Will be set when step completes
      duration: 0,
      input: null,
      output: null,
    };
  }

  withInput(input: any): void {
    this.step.input = input;
  }

  withOutput(output: any): void {
    this.step.output = output;
  }

  withReasoning(reasoning: string): void {
    this.step.reasoning = reasoning;
  }

  withEvaluations(evaluations: Evaluation[]): void {
    this.step.evaluations = evaluations;
  }

  withMetadata(metadata: Record<string, any>): void {
    this.step.metadata = metadata;
  }

  withError(error: Error): void {
    this.step.error = {
      message: error.message,
      stack: error.stack,
    };
  }

  complete(): XRayStep {
    this.step.endTime = new Date().toISOString();
    this.step.duration =
      new Date(this.step.endTime).getTime() -
      new Date(this.step.startTime).getTime();
    return this.step;
  }

  getStep(): XRayStep {
    return this.step;
  }
}
