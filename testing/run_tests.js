#!/usr/bin/env node

/**
 * OneTick MCP Server Test Execution Script
 *
 * This script executes the gold standard queries and logs results
 * for comparison against MCP server natural language queries.
 *
 * Usage:
 *   node run_tests.js [category]
 *
 * Categories:
 *   - us_price: US equity price queries
 *   - us_volume: US equity volume queries
 *   - us_spread: US equity spread/liquidity queries
 *   - uk_price: UK equity price queries
 *   - reference: Reference data queries
 *   - cross_market: Cross-market queries
 *   - edge_cases: Edge case queries
 *   - all: Run all tests (default)
 *
 * Environment variables:
 *   ONETICK_CLIENT_ID or CLIENT_ID
 *   ONETICK_CLIENT_SECRET or CLIENT_SECRET
 */

import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Test configuration
const TEST_FILES = {
  us_price: 'gold-standard/equities/us_price_queries.json',
  us_volume: 'gold-standard/equities/us_volume_queries.json',
  us_spread: 'gold-standard/equities/us_spread_queries.json',
  uk_price: 'gold-standard/equities/uk_price_queries.json',
  reference: 'gold-standard/equities/reference_data_queries.json',
  cross_market: 'gold-standard/equities/cross_market_queries.json',
  edge_cases: 'gold-standard/equities/edge_cases_queries.json'
};

const RESULTS_DIR = join(__dirname, 'gold-standard-results');
const LOGS_DIR = join(__dirname, 'logs');

// Ensure directories exist
function ensureDirectories() {
  [RESULTS_DIR, LOGS_DIR].forEach(dir => {
    if (!existsSync(dir)) {
      mkdirSync(dir, { recursive: true });
    }
  });
}

// Load test file
function loadTestFile(category) {
  const filePath = join(__dirname, TEST_FILES[category]);
  const content = readFileSync(filePath, 'utf-8');
  return JSON.parse(content);
}

// Format timestamp for logging
function formatTimestamp() {
  return new Date().toISOString();
}

// Execute a single test case (placeholder - requires OneTick client)
async function executeTest(test, client) {
  const startTime = Date.now();

  try {
    // This would call the actual OneTick API
    // const result = await client[test.technical_query.tool](test.technical_query.parameters);

    // For now, return a placeholder structure
    return {
      test_id: test.test_id,
      description: test.description,
      executed_at: formatTimestamp(),
      execution_time_ms: Date.now() - startTime,
      query: test.technical_query,
      status: 'pending_execution',
      result: null,
      error: null,
      natural_language_prompts: test.natural_language_prompts
    };
  } catch (error) {
    return {
      test_id: test.test_id,
      description: test.description,
      executed_at: formatTimestamp(),
      execution_time_ms: Date.now() - startTime,
      query: test.technical_query,
      status: 'error',
      result: null,
      error: error.message,
      natural_language_prompts: test.natural_language_prompts
    };
  }
}

// Run tests for a category
async function runCategory(category, client) {
  console.log(`\n${'='.repeat(60)}`);
  console.log(`Running tests: ${category}`);
  console.log(`${'='.repeat(60)}\n`);

  const testData = loadTestFile(category);
  const results = [];

  for (const test of testData.tests) {
    console.log(`  [${test.test_id}] ${test.description}`);
    const result = await executeTest(test, client);
    results.push(result);
    console.log(`    Status: ${result.status} (${result.execution_time_ms}ms)`);
  }

  return {
    category,
    database: testData.database,
    test_count: testData.tests.length,
    prompt_count: testData.tests.length * 4,
    executed_at: formatTimestamp(),
    results
  };
}

// Save results
function saveResults(category, data) {
  const filename = `${category}_results_${Date.now()}.json`;
  const filepath = join(RESULTS_DIR, filename);
  writeFileSync(filepath, JSON.stringify(data, null, 2));
  console.log(`\nResults saved to: ${filepath}`);
}

// Main execution
async function main() {
  const args = process.argv.slice(2);
  const category = args[0] || 'all';

  console.log('\n' + '='.repeat(60));
  console.log('OneTick MCP Server - Test Execution');
  console.log('='.repeat(60));
  console.log(`\nExecution started: ${formatTimestamp()}`);
  console.log(`Category: ${category}`);

  ensureDirectories();

  // Placeholder for OneTick client
  const client = null;

  const categories = category === 'all'
    ? Object.keys(TEST_FILES)
    : [category];

  if (!TEST_FILES[category] && category !== 'all') {
    console.error(`\nError: Unknown category "${category}"`);
    console.log('\nAvailable categories:');
    Object.keys(TEST_FILES).forEach(cat => console.log(`  - ${cat}`));
    console.log('  - all');
    process.exit(1);
  }

  const allResults = [];

  for (const cat of categories) {
    const results = await runCategory(cat, client);
    allResults.push(results);
    saveResults(cat, results);
  }

  // Summary
  console.log('\n' + '='.repeat(60));
  console.log('Execution Summary');
  console.log('='.repeat(60));

  let totalTests = 0;
  let totalPrompts = 0;

  allResults.forEach(result => {
    console.log(`\n${result.category}:`);
    console.log(`  Tests: ${result.test_count}`);
    console.log(`  Prompts: ${result.prompt_count}`);
    totalTests += result.test_count;
    totalPrompts += result.prompt_count;
  });

  console.log(`\nTotal: ${totalTests} tests, ${totalPrompts} prompts`);
  console.log(`\nExecution completed: ${formatTimestamp()}`);
}

// Note: This script provides the framework for test execution.
// To actually run the tests, you need to:
// 1. Import the OneTickClient from ../src/onetick-client.js
// 2. Initialize the client with credentials
// 3. Implement the actual API calls in executeTest()
console.log('\n' + '='.repeat(60));
console.log('OneTick MCP Server - Test Framework');
console.log('='.repeat(60));
console.log('\nThis script provides the test execution framework.');
console.log('To run actual tests, implement the OneTickClient integration.');
console.log('\nTest files loaded from: gold-standard/equities/');
console.log('Results will be saved to: gold-standard-results/');
console.log('\nRun with: node run_tests.js [category]');
console.log('Categories: us_price, us_volume, us_spread, uk_price, reference, cross_market, edge_cases, all');
