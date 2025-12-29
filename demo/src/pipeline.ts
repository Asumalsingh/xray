import { XRayTracer } from 'x-ray-sdk';
import { referenceProduct, mockCandidates } from './mock-data';

/**
 * Mock function to simulate LLM keyword generation
 */
async function generateKeywords(product: typeof referenceProduct): Promise<string[]> {
  // Here we would normally call an LLM API to generate keywords or other keyword generation logic
  // Simulate API delay
  await new Promise(resolve => setTimeout(resolve, 150));

  return [
    'stainless steel water bottle',
    '32oz insulated bottle',
    'vacuum insulated bottle',
  ];
}

/**
 * Mock function to simulate product search API
 */
async function searchProducts(keyword: string, limit: number) {
  // Here we would normally call a product search API with the keyword and limit
  // Simulate API delay
  await new Promise(resolve => setTimeout(resolve, 200));

  return mockCandidates;
}

/**
 * Run the competitor selection pipeline with X-Ray tracing
 */
export async function runCompetitorSelectionPipeline() {
  const tracer = new XRayTracer({
    apiEndpoint: 'http://localhost:3000/api',
    pipelineName: 'competitor_selection',
    metadata: {
      userId: 'demo-user',
      requestId: `req-${Date.now()}`,
    },
  });

  tracer.startTrace({
    referenceProductId: referenceProduct.asin,
  });

  try {
    // Step 1: Keyword Generation
    const keywords = await tracer.step('keyword_generation', 'llm', async (step) => {
      const input = {
        title: referenceProduct.title,
        category: referenceProduct.category,
      };
      step.withInput(input);

      const result = await generateKeywords(referenceProduct);

      step.withOutput({
        keywords: result,
        model: 'gpt-4-mock',
        tokensUsed: 245,
      });
      step.withReasoning(
        'Extracted key product attributes (material, capacity, features) to generate search keywords'
      );

      return result;
    });

    // Step 2: Candidate Search
    const candidates = await tracer.step('candidate_search', 'api', async (step) => {
      const input = {
        keyword: keywords[0], // use first generated keyword for demo purpose, for the real usage we can search with all keywords
        limit: 50,
      };
      step.withInput(input);

      const results = await searchProducts(keywords[0], 50);

      step.withOutput({
        totalFound: 2847,
        fetched: results.length,
        candidates: results.map(p => ({ asin: p.asin, title: p.title })),
      });
      step.withReasoning(
        `Fetched top ${results.length} results by relevance from search API`
      );

      return results;
    });

    // Step 3: Apply Filters
    const filtered = await tracer.step('apply_filters', 'filter', async (step) => {
      step.withInput({
        candidateCount: candidates.length,
        reference: {
          price: referenceProduct.price,
          rating: referenceProduct.rating,
          reviews: referenceProduct.reviews,
        },
      });

      // Define filter criteria
      const minPrice = referenceProduct.price * 0.5;
      const maxPrice = referenceProduct.price * 2;
      const minRating = 3.8;
      const minReviews = 100;

      // Evaluate each candidate
      const evaluations = candidates.map((candidate) => {
        const priceOk = candidate.price >= minPrice && candidate.price <= maxPrice;
        const ratingOk = candidate.rating >= minRating;
        const reviewsOk = candidate.reviews >= minReviews;
        const qualified = priceOk && ratingOk && reviewsOk;

        return {
          itemId: candidate.asin,
          item: candidate,
          result: qualified ? ('passed' as const) : ('failed' as const),
          details: {
            price_range: {
              passed: priceOk,
              value: candidate.price,
              expected: { min: minPrice, max: maxPrice },
              message: priceOk
                ? `$${candidate.price} is within $${minPrice.toFixed(2)}-$${maxPrice.toFixed(2)}`
                : `$${candidate.price} is outside $${minPrice.toFixed(2)}-$${maxPrice.toFixed(2)}`,
            },
            min_rating: {
              passed: ratingOk,
              value: candidate.rating,
              expected: minRating,
              message: ratingOk
                ? `${candidate.rating} >= ${minRating}`
                : `${candidate.rating} < ${minRating} threshold`,
            },
            min_reviews: {
              passed: reviewsOk,
              value: candidate.reviews,
              expected: minReviews,
              message: reviewsOk
                ? `${candidate.reviews} >= ${minReviews}`
                : `${candidate.reviews} < ${minReviews} minimum`,
            },
          },
          qualified,
        };
      });

      step.withEvaluations(evaluations);

      const passed = evaluations.filter((e) => e.qualified);
      step.withOutput({
        total: candidates.length,
        passed: passed.length,
        failed: candidates.length - passed.length,
        passRate: `${((passed.length / candidates.length) * 100).toFixed(1)}%`,
      });
      step.withReasoning(
        `Applied price range ($${minPrice.toFixed(2)}-$${maxPrice.toFixed(2)}), ` +
        `min rating (${minRating}), and min reviews (${minReviews}) filters. ` +
        `Narrowed from ${candidates.length} to ${passed.length} qualified candidates.`
      );

      return passed.map((e) => e.item);
    });

    // Step 4: Rank & Select
    const winner = await tracer.step('rank_and_select', 'ranking', async (step) => {
      step.withInput({
        candidateCount: filtered.length,
        criteria: 'Review count (primary), Rating (secondary), Price proximity (tertiary)',
      });

      // Rank candidates
      const ranked = [...filtered].sort((a, b) => {
        // Primary: Review count (descending)
        if (b.reviews !== a.reviews) {
          return b.reviews - a.reviews;
        }
        // Secondary: Rating (descending)
        if (b.rating !== a.rating) {
          return b.rating - a.rating;
        }
        // Tertiary: Price proximity to reference (ascending)
        const aDiff = Math.abs(a.price - referenceProduct.price);
        const bDiff = Math.abs(b.price - referenceProduct.price);
        return aDiff - bDiff;
      });

      const selected = ranked[0];

      step.withOutput({
        selectedCompetitor: {
          asin: selected.asin,
          title: selected.title,
          price: selected.price,
          rating: selected.rating,
          reviews: selected.reviews,
        },
        rankings: ranked.slice(0, 5).map((p, i) => ({
          rank: i + 1,
          asin: p.asin,
          title: p.title,
          reviews: p.reviews,
          rating: p.rating,
        })),
      });
      step.withReasoning(
        `Selected ${selected.title} (${selected.asin}) as top competitor based on ` +
        `highest review count (${selected.reviews}), strong rating (${selected.rating}), ` +
        `and competitive price ($${selected.price}).`
      );

      return selected;
    });

    await tracer.endTrace('completed');

    console.log('\Pipeline completed successfully!');
    console.log(`\nTop Competitor: ${winner.title}`);
    console.log(`   ASIN: ${winner.asin}`);
    console.log(`   Price: $${winner.price}`);
    console.log(`   Rating: ${winner.rating} (${winner.reviews} reviews)\n`);

    return winner;
  } catch (error) {
    await tracer.endTrace('failed');
    console.error('Pipeline failed:', error);
    throw error;
  }
}
