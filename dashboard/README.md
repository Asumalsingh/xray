# X-Ray Dashboard

Next.js-based dashboard for visualizing and debugging pipeline traces.

## Features

- **Trace List View**: See all pipeline executions at a glance
- **Trace Detail View**: Drill down into individual traces
- **Step Timeline**: Visual flow of pipeline steps
- **Input/Output Inspection**: JSON viewers for step data
- **Evaluation Tables**: Detailed pass/fail analysis for filter steps
- **File Storage**: Simple JSON-based persistence

## Running

```bash
npm install
npm run dev
```

Dashboard runs at http://localhost:3000

## API Endpoints

### GET /api/traces
Returns all traces, sorted by most recent first.

### POST /api/traces
Save a new trace.

### GET /api/traces/[id]
Get a specific trace by ID.


## Technology Stack

- **Framework**: Next.js 14+ (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **Components**: Shadcn/ui
- **Storage**: JSON files in `data/traces/`

## UI Components

### Trace List Page (`/`)
- Table with all traces
- Status badges (completed, failed, running)
- Click to view details

### Trace Detail Page (`/traces/[id]`)
- Trace header with metadata
- Step timeline (horizontal flow)
- Input/Output JSON viewers
- Evaluation tables for filter steps
