'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { XRayTrace, XRayStep, Evaluation } from '@/lib/types';

export default function TraceDetailPage() {
  const params = useParams();
  const router = useRouter();
  const [trace, setTrace] = useState<XRayTrace | null>(null);
  const [selectedStep, setSelectedStep] = useState<XRayStep | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadTrace() {
      try {
        const res = await fetch(`/api/traces/${params.id}`);
        if (!res.ok) {
          console.error('Failed to fetch trace');
          return;
        }
        const data = await res.json();
        setTrace(data);
        if (data.steps.length > 0) {
          setSelectedStep(data.steps[0]);
        }
      } catch (error) {
        console.error('Error loading trace:', error);
      } finally {
        setLoading(false);
      }
    }

    loadTrace();
  }, [params.id]);

  if (loading) {
    return (
      <div className="min-h-screen p-8 flex items-center justify-center">
        <div className="text-gray-500">Loading trace...</div>
      </div>
    );
  }

  if (!trace) {
    return (
      <div className="min-h-screen p-8 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-semibold mb-2">Trace not found</h2>
          <button
            onClick={() => router.push('/')}
            className="text-blue-600 hover:text-blue-800"
          >
            ← Back to traces
          </button>
        </div>
      </div>
    );
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'bg-green-100 text-green-800';
      case 'failed': return 'bg-red-100 text-red-800';
      case 'running': return 'bg-yellow-100 text-yellow-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };


  return (
    <main className="min-h-screen p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <button
            onClick={() => router.push('/')}
            className="text-blue-600 hover:text-blue-800 mb-4 inline-block"
          >
            ← Back to traces
          </button>
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold mb-2">{trace.pipelineName}</h1>
              <p className="text-gray-600 font-mono text-sm">
                Trace ID: {trace.traceId}
              </p>
            </div>
            <span className={`px-3 py-1 text-sm font-semibold rounded-full ${getStatusColor(trace.status)}`}>
              {trace.status}
            </span>
          </div>
        </div>

        {/* Step Timeline */}
        <div className="bg-white rounded-lg shadow p-6 mb-6">
          <h2 className="text-lg font-semibold mb-4">Pipeline Steps</h2>
          <div className="flex items-center gap-2 overflow-x-auto pb-2">
            {trace.steps.map((step, index) => (
              <div key={step.stepId} className="flex items-center">
                <button
                  onClick={() => setSelectedStep(step)}
                  className={`flex flex-col items-center p-4 rounded-lg border-2 transition-colors min-w-[120px] ${
                    selectedStep?.stepId === step.stepId
                      ? 'border-blue-500 bg-blue-50'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <span className="text-sm font-medium text-center">{step.stepName}</span>
                  <span className="text-xs text-gray-500">{step.duration}ms</span>
                </button>
                {index < trace.steps.length - 1 && (
                  <div className="text-gray-400 mx-2">→</div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Step Details */}
        {selectedStep && (
          <div className="bg-white rounded-lg shadow p-6">
            <div className="mb-6">
              <div className="flex gap-4 text-sm text-gray-600">
                <span>Type: {selectedStep.stepType}</span>
                <span>Duration: {selectedStep.duration}ms</span>
              </div>
            </div>

            {/* Input/Output */}
            <div className="grid grid-cols-2 gap-6 mb-6">
              <div>
                <h3 className="font-semibold mb-2">Input</h3>
                <pre className="bg-gray-50 p-4 rounded-lg overflow-auto text-sm">
                  {JSON.stringify(selectedStep.input, null, 2)}
                </pre>
              </div>
              <div>
                <h3 className="font-semibold mb-2">Output</h3>
                <pre className="bg-gray-50 p-4 rounded-lg overflow-auto text-sm">
                  {JSON.stringify(selectedStep.output, null, 2)}
                </pre>
              </div>
            </div>

            {/* Reasoning */}
            {selectedStep.reasoning && (
              <div className="mb-6">
                <h3 className="font-semibold mb-2">Reasoning</h3>
                <p className="bg-blue-50 p-4 rounded-lg text-sm">
                  {selectedStep.reasoning}
                </p>
              </div>
            )}

            {/* Evaluations Table */}
            {selectedStep.evaluations && selectedStep.evaluations.length > 0 && (
              <div>
                <h3 className="font-semibold mb-2">Evaluations</h3>
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">
                          Item ID
                        </th>
                        <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">
                          Result
                        </th>
                        {selectedStep.evaluations[0] && Object.keys(selectedStep.evaluations[0].details).map((criterion) => (
                          <th key={criterion} className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">
                            {criterion.replace(/_/g, ' ')}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {selectedStep.evaluations.map((evaluation) => (
                        <tr key={evaluation.itemId}>
                          <td className="px-4 py-2 text-sm font-mono">
                            {evaluation.itemId.substring(0, 12)}
                          </td>
                          <td className="px-4 py-2 text-sm">
                            <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
                              evaluation.result === 'passed'
                                ? 'bg-green-100 text-green-800'
                                : 'bg-red-100 text-red-800'
                            }`}>
                              {evaluation.result === 'passed' ? '✓ Pass' : '✗ Fail'}
                            </span>
                          </td>
                          {Object.entries(evaluation.details).map(([key, detail]) => (
                            <td key={key} className="px-4 py-2 text-sm">
                              <span className={detail.passed ? 'text-green-600' : 'text-red-600'}>
                                {detail.passed ? '✓' : '✗'} {String(detail.value)}
                              </span>
                              <div className="text-xs text-gray-500">{detail.message}</div>
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </main>
  );
}
