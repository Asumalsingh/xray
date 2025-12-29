/**
 * X-Ray SDK - Debugging system for multi-step algorithmic pipelines
 *
 * @example
 * ```typescript
 * import { XRayTracer } from 'x-ray-sdk';
 *
 * const tracer = new XRayTracer({
 *   apiEndpoint: 'http://localhost:3000/api',
 *   pipelineName: 'competitor_selection'
 * });
 *
 * tracer.startTrace();
 *
 * const result = await tracer.step('keyword_generation', 'llm', async (step) => {
 *   step.withInput({ title: 'Water Bottle' });
 *   const keywords = await generateKeywords();
 *   step.withOutput({ keywords });
 *   step.withReasoning('Extracted key attributes');
 *   return keywords;
 * });
 *
 * await tracer.endTrace('completed');
 * ```
 */

export { XRayTracer } from './tracer';
export { StepBuilder } from './step-builder';
export * from './types';
