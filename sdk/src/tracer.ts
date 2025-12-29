import { XRayTrace, XRayTracerConfig, StepContext } from './types';
import { StepBuilder } from './step-builder';
import { HttpClient } from './http-client';
import { randomUUID } from 'crypto';

/**
 * Main XRayTracer class for instrumenting pipelines
 */
export class XRayTracer {
  private config: XRayTracerConfig;
  private httpClient: HttpClient;
  private currentTrace: XRayTrace | null = null;

  constructor(config: XRayTracerConfig) {
    this.config = config;
    this.httpClient = new HttpClient(config.apiEndpoint);
  }

  /**
   * Start a new trace
   */
  startTrace(metadata?: Record<string, any>): XRayTrace {
    this.currentTrace = {
      traceId: randomUUID(),
      pipelineName: this.config.pipelineName,
      startTime: new Date().toISOString(),
      status: 'running',
      metadata: { ...this.config.metadata, ...metadata },
      steps: [],
    };

    console.log(`[X-Ray] Started trace: ${this.currentTrace.traceId}`);
    return this.currentTrace;
  }

  /**
   * Add a step to the current trace
   */
  async step<T>(
    stepName: string,
    stepType: string,
    executor: (step: StepContext) => Promise<T>
  ): Promise<T> {
    if (!this.currentTrace) {
      throw new Error('No active trace. Call startTrace() first.');
    }

    const builder = new StepBuilder(stepName, stepType);

    try {
      // Execute the step logic
      const result = await executor(builder);

      // Complete the step and add it to the trace
      const completedStep = builder.complete();
      this.currentTrace.steps.push(completedStep);

      console.log(
        `[X-Ray] Completed step: ${stepName} (${completedStep.duration}ms)`
      );

      return result;
    } catch (error) {
      // Capture the error in the step
      builder.withError(error as Error);
      const completedStep = builder.complete();
      this.currentTrace.steps.push(completedStep);

      console.error(`[X-Ray] Step failed: ${stepName}`, error);

      // Re-throw the error so the pipeline can handle it
      throw error;
    }
  }

  /**
   * End the current trace and send it to the API
   */
  async endTrace(status: 'completed' | 'failed' = 'completed'): Promise<void> {
    if (!this.currentTrace) {
      throw new Error('No active trace to end.');
    }

    this.currentTrace.endTime = new Date().toISOString();
    this.currentTrace.status = status;

    console.log(
      `[X-Ray] Ending trace: ${this.currentTrace.traceId} (${status})`
    );

    // Send the trace to the API
    await this.httpClient.sendTrace(this.currentTrace);

    // Clear the current trace
    this.currentTrace = null;
  }

  /**
   * Get the current trace (useful for debugging)
   */
  getCurrentTrace(): XRayTrace | null {
    return this.currentTrace;
  }
}
