# X-Ray: Pipeline Debugging System

A complete debugging system for multi-step, non-deterministic algorithmic pipelines. Built for the modern data pipeline developer who needs visibility into complex decision flows.

## What is X-Ray?

X-Ray is an observability tool that helps you debug complex, multi-step pipelines by providing complete visibility into every decision point. Think of it like application performance monitoring (APM) but for algorithmic pipelines instead of HTTP requests.

## Project Structure

```
x-ray/
├── sdk/                # X-Ray SDK (TypeScript)
├── dashboard/          # Next.js Dashboard + Backend API
├── demo/              # Demo Application (Competitor Selection)
```

## Features

- **Complete Trace Visibility**: See every step of your pipeline execution
- **Step-by-Step Analysis**: Inspect inputs, outputs, and reasoning for each step
- **Evaluation Tables**: Detailed pass/fail analysis for filter steps
- **Beautiful UI**: Modern dashboard built with Next.js and Tailwind CSS
- **Easy Integration**: Simple fluent API for adding tracing to your pipelines
- **Type-Safe**: Full TypeScript support throughout

## Quick Start

### 1. Install & Build SDK

```bash
cd sdk
npm install
npm run build
```

### 2. Start Dashboard

```bash
cd dashboard
npm install
npm run dev
# Dashboard runs at http://localhost:3000
```

### 3. Run Demo

```bash
cd demo
npm install
npm run start
```

The demo will execute a competitor selection pipeline and send traces to the dashboard. Open http://localhost:3000 to view the results!

## How It Works

### System Components

1. **SDK** - Instrument your pipeline code with tracing
2. **Dashboard** - Visualize traces with a web UI
3. **Demo** - Example showing real-world usage

### Demo Pipeline (Competitor Selection)

The demo shows a realistic e-commerce use case:

1. **Keyword Generation** (LLM step) - Generate search keywords from a product
2. **Candidate Search** (API step) - Fetch potential competitor products
3. **Apply Filters** (Filter step) - Evaluate candidates against criteria (price, rating, reviews)
4. **Rank & Select** (Ranking step) - Select the best competitor

### What You'll See in the Dashboard

- **Trace List**: All pipeline executions with status, duration, and step count
- **Trace Details**: Step-by-step breakdown with timeline visualization
- **Input/Output**: See the data flowing through each step
- **Evaluation Tables**: For filter steps, see exactly which items passed/failed and why
- **Reasoning**: Understand why each decision was made

## Use Cases

- **Debugging LLM Pipelines**: See why your agent made certain decisions
- **E-commerce**: Track product matching, pricing, and recommendation flows
- **Data Processing**: Understand multi-step ETL and enrichment pipelines
- **Search Systems**: Debug ranking and filtering logic
- **Fraud Detection**: See which rules flagged transactions
- **Recommendation Systems**: Understand why certain items were recommended

## Documentation

- `sdk/README.md` - SDK API documentation
- `dashboard/README.md` - Dashboard architecture
