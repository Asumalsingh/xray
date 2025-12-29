import { runCompetitorSelectionPipeline } from './pipeline';

/**
 * Demo application entry point
 */
async function main() {
  console.log('');
  console.log('='.repeat(60));
  console.log('X-Ray Demo: Competitor Selection Pipeline');
  console.log('='.repeat(60));
  console.log('');
  console.log('Running pipeline with X-Ray tracing enabled...');
  console.log('');

  try {
    await runCompetitorSelectionPipeline();
  } catch (error) {
    console.error('\nPipeline execution failed:', error);
    process.exit(1);
  }
}

main();
