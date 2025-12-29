import { XRayTrace } from './types';

/**
 * HTTP client for sending traces to the X-Ray API
 */
export class HttpClient {
  private apiEndpoint: string;

  constructor(apiEndpoint: string) {
    this.apiEndpoint = apiEndpoint;
  }

  async sendTrace(trace: XRayTrace): Promise<void> {
    try {
      const response = await fetch(`${this.apiEndpoint}/traces`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(trace),
      });

      if (!response.ok) {
        throw new Error(`Failed to send trace: ${response.statusText}`);
      }

      const result = await response.json() as { traceId: string };
      console.log(`[X-Ray] Trace sent successfully: ${result.traceId}`);
    } catch (error) {
      console.error('[X-Ray] Failed to send trace:', error);
      // Don't throw - we don't want to crash the user's application if trace fails
    }
  }
}
