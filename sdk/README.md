# X-Ray SDK

A TypeScript SDK for tracing and debugging multi-step, non-deterministic algorithmic pipelines.

## Installation

```bash
npm install x-ray-sdk
```

## Quick Start

```typescript
import { XRayTracer } from 'x-ray-sdk';

// Initialize the tracer
const tracer = new XRayTracer({
  apiEndpoint: 'http://localhost:3000/api',
  pipelineName: 'my_pipeline',
  metadata: { userId: '123' } // optional
});

// Start a trace
tracer.startTrace();

// Add steps to your pipeline
const result = await tracer.step('step_name', 'step_type', async (step) => {
  // Set the input
  step.withInput({ key: 'value' });

  // Your logic here
  const output = await yourFunction();

  // Set the output
  step.withOutput(output);

  // Optional: Add reasoning
  step.withReasoning('Why this decision was made');

  return output;
});

// End the trace
await tracer.endTrace('completed');
```

## API Reference

### XRayTracer

#### Constructor

```typescript
new XRayTracer(config: XRayTracerConfig)
```

**Parameters:**
- `apiEndpoint`: Base URL for the X-Ray API
- `pipelineName`: Name of your pipeline
- `metadata`: Optional global metadata

#### Methods

##### startTrace(metadata?: Record<string, any>): XRayTrace

Starts a new trace. Returns the trace object.

##### step<T>(stepName: string, stepType: string, executor: (step: StepContext) => Promise<T>): Promise<T>

Adds a step to the current trace.

**Parameters:**
- `stepName`: Human-readable step name
- `stepType`: Type of step (e.g., 'llm', 'api', 'filter', 'ranking')
- `executor`: Async function that executes the step logic

**StepContext methods:**
- `withInput(input: any)`: Set the step input
- `withOutput(output: any)`: Set the step output
- `withReasoning(reasoning: string)`: Add reasoning for the decision
- `withEvaluations(evaluations: Evaluation[])`: Add evaluations (for filter steps)
- `withMetadata(metadata: Record<string, any>)`: Add step-specific metadata

##### endTrace(status?: 'completed' | 'failed'): Promise<void>

Ends the current trace and sends it to the API.

## Advanced Usage

### Filter Steps with Evaluations

```typescript
const filtered = await tracer.step('apply_filters', 'filter', async (step) => {
  step.withInput({ candidates: candidates.length });

  const evaluations = candidates.map(candidate => ({
    itemId: candidate.id,
    item: candidate,
    result: candidate.price > 10 ? 'passed' : 'failed',
    details: {
      price_check: {
        passed: candidate.price > 10,
        value: candidate.price,
        expected: { min: 10 },
        message: `Price is ${candidate.price}`
      }
    },
    qualified: candidate.price > 10
  }));

  step.withEvaluations(evaluations);
  step.withOutput({ passed: evaluations.filter(e => e.qualified).length });

  return evaluations.filter(e => e.qualified).map(e => e.item);
});
```
