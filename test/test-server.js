#!/usr/bin/env node

/**
 * Test script for OneTick MCP Server
 *
 * This script tests the server's core functionality by directly
 * calling the OneTick client methods and verifying responses.
 */

import { OneTickClient } from '../src/onetick-client.js';

const CLIENT_ID = process.env.ONETICK_CLIENT_ID || process.env.CLIENT_ID;
const CLIENT_SECRET = process.env.ONETICK_CLIENT_SECRET || process.env.CLIENT_SECRET;

if (!CLIENT_ID || !CLIENT_SECRET) {
  console.error('Error: CLIENT_ID and CLIENT_SECRET environment variables are required.');
  process.exit(1);
}

const client = new OneTickClient(CLIENT_ID, CLIENT_SECRET);

// Helper to format dates
function formatDate(date) {
  const year = date.getUTCFullYear();
  const month = String(date.getUTCMonth() + 1).padStart(2, '0');
  const day = String(date.getUTCDate()).padStart(2, '0');
  const hours = String(date.getUTCHours()).padStart(2, '0');
  const minutes = String(date.getUTCMinutes()).padStart(2, '0');
  const seconds = String(date.getUTCSeconds()).padStart(2, '0');
  const ms = String(date.getUTCMilliseconds()).padStart(3, '0');
  return `${year}${month}${day}${hours}${minutes}${seconds}.${ms}`;
}

// Test dates
const endDate = new Date('2024-01-04T00:00:00Z');
const startDate = new Date('2024-01-03T00:00:00Z');
const startTime = formatDate(startDate);
const endTime = formatDate(endDate);

async function runTests() {
  console.log('='.repeat(60));
  console.log('OneTick MCP Server Test Suite');
  console.log('='.repeat(60));
  console.log(`Start Time: ${startTime}`);
  console.log(`End Time: ${endTime}`);
  console.log('');

  let passed = 0;
  let failed = 0;

  // Test 1: Authentication
  console.log('Test 1: Authentication');
  try {
    const token = await client.getAccessToken();
    if (token && token.length > 100) {
      console.log('  [PASS] Successfully obtained access token');
      passed++;
    } else {
      console.log('  [FAIL] Token is invalid or too short');
      failed++;
    }
  } catch (error) {
    console.log(`  [FAIL] ${error.message}`);
    failed++;
  }

  // Test 2: List Databases
  console.log('\nTest 2: List Databases');
  try {
    const result = await client.listDatabases(startTime, endTime);
    if (result.data && result.data.length > 0) {
      console.log(`  [PASS] Retrieved ${result.data.length} database records`);
      console.log(`  Sample: ${result.data[0].DB_NAME || 'N/A'}`);
      passed++;
    } else {
      console.log('  [FAIL] No database data returned');
      failed++;
    }
  } catch (error) {
    console.log(`  [FAIL] ${error.message}`);
    failed++;
  }

  // Test 3: List Entitled Databases
  console.log('\nTest 3: List Entitled Databases');
  try {
    const result = await client.listEntitledDatabases(startTime, endTime);
    if (result.data && result.data.length > 0) {
      console.log(`  [PASS] Retrieved ${result.data.length} entitled databases`);
      passed++;
    } else {
      console.log('  [FAIL] No entitled databases returned');
      failed++;
    }
  } catch (error) {
    console.log(`  [FAIL] ${error.message}`);
    failed++;
  }

  // Test 4: List Timezones
  console.log('\nTest 4: List Timezones');
  try {
    const result = await client.listTimezones(startTime, endTime);
    if (result.data && result.data.length > 0) {
      console.log(`  [PASS] Retrieved ${result.data.length} timezones`);
      passed++;
    } else {
      console.log('  [FAIL] No timezone data returned');
      failed++;
    }
  } catch (error) {
    console.log(`  [FAIL] ${error.message}`);
    failed++;
  }

  // Test 5: List Symbologies
  console.log('\nTest 5: List Symbologies');
  try {
    const result = await client.listSymbologies(startTime, endTime);
    if (result.data && result.data.length > 0) {
      console.log(`  [PASS] Retrieved ${result.data.length} symbology types`);
      passed++;
    } else {
      console.log('  [FAIL] No symbology data returned');
      failed++;
    }
  } catch (error) {
    console.log(`  [FAIL] ${error.message}`);
    failed++;
  }

  // Test 6: Get Symbols
  console.log('\nTest 6: Search Symbols (US_COMP_SAMPLE)');
  try {
    const result = await client.getSymbols('US_COMP_SAMPLE', 'A', 20, startTime, endTime);
    if (result.data && result.data.length > 0) {
      console.log(`  [PASS] Retrieved ${result.data.length} symbols`);
      console.log(`  Sample: ${result.data[0].SYMBOL_NAME || 'N/A'}`);
      passed++;
    } else {
      console.log('  [FAIL] No symbol data returned');
      failed++;
    }
  } catch (error) {
    console.log(`  [FAIL] ${error.message}`);
    failed++;
  }

  // Test 7: Get Tick Types
  console.log('\nTest 7: Get Tick Types (US_COMP_SAMPLE)');
  try {
    const result = await client.getTickTypes('US_COMP_SAMPLE', startTime, endTime);
    if (result.data && result.data.length > 0) {
      console.log(`  [PASS] Retrieved ${result.data.length} tick types`);
      console.log(`  Types: ${result.data.map(d => d.TICK_TYPE_NAME).join(', ')}`);
      passed++;
    } else {
      console.log('  [FAIL] No tick type data returned');
      failed++;
    }
  } catch (error) {
    console.log(`  [FAIL] ${error.message}`);
    failed++;
  }

  // Test 8: Get Quotes
  console.log('\nTest 8: Get Quotes (LSE_SAMPLE::VOD)');
  try {
    const result = await client.getQuotes('LSE_SAMPLE', 'VOD', {
      startTime,
      endTime,
      limit: 10,
    });
    if (result.data && result.data.length > 0) {
      console.log(`  [PASS] Retrieved ${result.data.length} quote records`);
      const sample = result.data[0];
      console.log(`  Sample: BID=${sample.BID_PRICE}, ASK=${sample.ASK_PRICE}`);
      passed++;
    } else {
      console.log('  [FAIL] No quote data returned');
      failed++;
    }
  } catch (error) {
    console.log(`  [FAIL] ${error.message}`);
    failed++;
  }

  // Test 9: Get Trades
  console.log('\nTest 9: Get Trades (US_COMP_SAMPLE::AAPL)');
  try {
    const result = await client.getTrades('US_COMP_SAMPLE', 'AAPL', {
      startTime,
      endTime,
      limit: 10,
    });
    if (result.data && result.data.length > 0) {
      console.log(`  [PASS] Retrieved ${result.data.length} trade records`);
      const sample = result.data[0];
      console.log(`  Sample: PRICE=${sample.PRICE}, SIZE=${sample.SIZE}`);
      passed++;
    } else {
      console.log('  [FAIL] No trade data returned');
      failed++;
    }
  } catch (error) {
    console.log(`  [FAIL] ${error.message}`);
    failed++;
  }

  // Test 10: Get OHLCV
  console.log('\nTest 10: Get OHLCV (LSE_SAMPLE::VOD)');
  try {
    const result = await client.getOhlcv('LSE_SAMPLE', 'VOD', {
      startTime,
      endTime,
      limit: 10,
    });
    if (result.data && result.data.length > 0) {
      console.log(`  [PASS] Retrieved ${result.data.length} OHLCV records`);
      const sample = result.data[0];
      console.log(`  Sample: O=${sample.OPEN}, H=${sample.HIGH}, L=${sample.LOW}, C=${sample.CLOSE}`);
      passed++;
    } else {
      console.log('  [FAIL] No OHLCV data returned');
      failed++;
    }
  } catch (error) {
    console.log(`  [FAIL] ${error.message}`);
    failed++;
  }

  // Test 11: Get Trade Bars
  console.log('\nTest 11: Get Trade Bars (LSE_SAMPLE::VOD)');
  try {
    const result = await client.getTradeBars('LSE_SAMPLE', 'VOD', {
      startTime,
      endTime,
      limit: 10,
    });
    if (result.data && result.data.length > 0) {
      console.log(`  [PASS] Retrieved ${result.data.length} trade bar records`);
      passed++;
    } else {
      console.log('  [FAIL] No trade bar data returned');
      failed++;
    }
  } catch (error) {
    console.log(`  [FAIL] ${error.message}`);
    failed++;
  }

  // Test 12: Get Book Depth
  console.log('\nTest 12: Get Book Depth (LSE_SAMPLE::VOD)');
  try {
    const result = await client.getBookDepth('LSE_SAMPLE', 'VOD', {
      startTime,
      endTime,
      maxLevels: 5,
      limit: 10,
    });
    if (result.data && result.data.length > 0) {
      console.log(`  [PASS] Retrieved ${result.data.length} book depth records`);
      const sample = result.data[0];
      console.log(`  Sample: PRICE=${sample.PRICE}, SIZE=${sample.SIZE}, LEVEL=${sample.LEVEL}`);
      passed++;
    } else {
      console.log('  [FAIL] No book depth data returned');
      failed++;
    }
  } catch (error) {
    console.log(`  [FAIL] ${error.message}`);
    failed++;
  }

  // Test 13: Get Databases for MIC
  console.log('\nTest 13: Get Databases for MIC (XLON)');
  try {
    const result = await client.getDatabasesForMic('XLON', startTime, endTime);
    if (result.data && result.data.length > 0) {
      console.log(`  [PASS] Retrieved ${result.data.length} databases for XLON`);
      passed++;
    } else {
      console.log('  [FAIL] No database data returned');
      failed++;
    }
  } catch (error) {
    console.log(`  [FAIL] ${error.message}`);
    failed++;
  }

  // Test 14: List Futures Products
  console.log('\nTest 14: List Futures Products');
  try {
    const result = await client.listFuturesProducts(startTime, endTime);
    if (result.data && result.data.length > 0) {
      console.log(`  [PASS] Retrieved ${result.data.length} futures products`);
      passed++;
    } else {
      console.log('  [FAIL] No futures products returned');
      failed++;
    }
  } catch (error) {
    console.log(`  [FAIL] ${error.message}`);
    failed++;
  }

  // Summary
  console.log('\n' + '='.repeat(60));
  console.log('Test Summary');
  console.log('='.repeat(60));
  console.log(`Passed: ${passed}`);
  console.log(`Failed: ${failed}`);
  console.log(`Total:  ${passed + failed}`);
  console.log('='.repeat(60));

  if (failed > 0) {
    process.exit(1);
  }
}

runTests().catch((error) => {
  console.error('Test suite failed:', error);
  process.exit(1);
});
