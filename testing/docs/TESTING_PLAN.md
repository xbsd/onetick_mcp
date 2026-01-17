# OneTick MCP Server - Comprehensive Testing Plan

## Executive Summary

This document outlines a comprehensive testing strategy for evaluating the OneTick MCP (Model Context Protocol) Server. The testing approach involves creating a "gold standard" dataset using direct API queries, then comparing results against natural language queries processed through the MCP server. This evaluation methodology enables systematic assessment of the MCP server's ability to understand and correctly translate business-oriented natural language requests into accurate financial data queries.

---

## Table of Contents

1. [Objectives](#objectives)
2. [Testing Architecture](#testing-architecture)
3. [Available Data Sources](#available-data-sources)
4. [Test Categories](#test-categories)
5. [Persona Definitions](#persona-definitions)
6. [Gold Standard Query Design](#gold-standard-query-design)
7. [Natural Language Prompt Design](#natural-language-prompt-design)
8. [Evaluation Methodology](#evaluation-methodology)
9. [Directory Structure](#directory-structure)
10. [Test Execution Workflow](#test-execution-workflow)

---

## 1. Objectives

### Primary Objectives

1. **Validate MCP Server Functionality**: Ensure the OneTick MCP server correctly interprets natural language queries and returns accurate financial data
2. **Accuracy Assessment**: Quantify how well the MCP server translates business queries into appropriate API calls
3. **Coverage Testing**: Test across multiple asset classes, data types, and query complexity levels
4. **Robustness Evaluation**: Assess performance with varied prompt phrasings and ambiguous requests

### Secondary Objectives

1. Identify edge cases and failure modes
2. Document best practices for querying through the MCP server
3. Create a reusable test harness for ongoing evaluation
4. Establish baseline metrics for future improvements

---

## 2. Testing Architecture

### Two-Phase Testing Approach

```
┌─────────────────────────────────────────────────────────────────┐
│                     PHASE 1: GOLD STANDARD                      │
├─────────────────────────────────────────────────────────────────┤
│  Technical Persona → Direct API Calls → Verified Results        │
│                                                                 │
│  • Uses exact field names (PRICE, BID_PRICE, VOLUME, etc.)     │
│  • Specifies precise parameters (database, symbols, dates)     │
│  • Returns definitive "correct" answers                        │
└─────────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────────┐
│                     PHASE 2: MCP EVALUATION                     │
├─────────────────────────────────────────────────────────────────┤
│  Business Persona → Natural Language → MCP Server → Results    │
│                                                                 │
│  • Uses business terminology ("stock price", "trading volume") │
│  • May not know exact field names or database structure        │
│  • Multiple prompt variations per query                        │
└─────────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────────┐
│                     PHASE 3: COMPARISON                         │
├─────────────────────────────────────────────────────────────────┤
│  Gold Standard Results ←→ MCP Results                           │
│                                                                 │
│  • Exact match analysis                                        │
│  • Semantic equivalence checking                               │
│  • Error categorization                                        │
│  • Success rate calculation                                    │
└─────────────────────────────────────────────────────────────────┘
```

---

## 3. Available Data Sources

### Sample Databases (Entitled for Testing)

| Database | Description | Asset Class | Sample Symbols |
|----------|-------------|-------------|----------------|
| `US_COMP_SAMPLE` | US Consolidated Equities Sample | Equities | AAPL, MSFT, GOOGL, AMZN, TSLA, JPM, BAC, etc. |
| `LSE_SAMPLE` | London Stock Exchange Sample | Equities | VOD, HSBA, BP, RIO, GSK, etc. |

### Available Tick Types

| Tick Type | Description | Use Cases |
|-----------|-------------|-----------|
| `TRD` | Individual trade executions | Trade analysis, VWAP, execution quality |
| `QTE` | Quote ticks (bid/ask) | Spread analysis, liquidity assessment |
| `NBBO` | National Best Bid/Offer | Best execution, market quality |
| `DPRC` | Daily price bars (OHLCV) | Daily returns, volatility analysis |
| `TRD_1M` | 1-minute trade bars | Intraday patterns, momentum |
| `PRL_FULL` | Order book depth | Market microstructure, depth analysis |

### Available Fields by Data Type

#### Trade Data (TRD)
- `PRICE` - Trade execution price
- `SIZE` - Trade volume/quantity
- `EXCHANGE` - Exchange code
- `COND` - Trade condition codes
- `TICKER` - Symbol

#### Quote Data (QTE)
- `BID_PRICE` - Best bid price
- `ASK_PRICE` - Best ask price
- `BID_SIZE` - Bid size
- `ASK_SIZE` - Ask size
- `SPREAD` - Bid-ask spread
- `MID` - Mid-price

#### OHLCV Data (DPRC)
- `OPEN` - Opening price
- `HIGH` - High price
- `LOW` - Low price
- `CLOSE` - Closing price
- `VOLUME` - Trading volume

---

## 4. Test Categories

### Distribution of Tests

| Category | Target Count | Priority |
|----------|-------------|----------|
| **US Equities** | 30 tests | High |
| **UK Equities** | 20 tests | High |
| **Cross-Market Comparison** | 10 tests | Medium |
| **Reference Data** | 10 tests | Medium |
| **Time-Based Queries** | 10 tests | Medium |
| **Aggregation Queries** | 10 tests | Medium |
| **Edge Cases** | 10 tests | Low |

### Test Complexity Levels

1. **Simple** (30%): Single symbol, single data type, basic retrieval
2. **Moderate** (40%): Multiple symbols, filtering, date ranges
3. **Complex** (30%): Cross-database, calculations, aggregations

---

## 5. Persona Definitions

### Technical Persona (Gold Standard Creator)

**Profile:**
- Quantitative analyst or data engineer
- Knows exact database names, field names, and API structure
- Uses precise technical language
- Specifies all parameters explicitly

**Characteristics:**
- References `US_COMP_SAMPLE::AAPL` format
- Knows fields like `BID_PRICE`, `ASK_PRICE`, `VOLUME`
- Specifies exact date/time formats
- Understands tick types (TRD, QTE, NBBO)

**Example Query:**
```
Get trades for US_COMP_SAMPLE::AAPL from 2024-01-03T14:30:00Z to 2024-01-03T15:00:00Z
with fields PRICE, SIZE, EXCHANGE, limit 100
```

### Business Persona (MCP User)

**Profile:**
- Portfolio manager, research analyst, or business stakeholder
- May not know technical database structure
- Uses natural business language
- Focuses on what they want to know, not how to get it

**Characteristics:**
- Refers to "Apple stock" instead of "AAPL"
- Says "trading volume" instead of "SIZE field"
- May use approximate time references
- Asks business questions, not data queries

**Example Queries:**
```
Prompt 1: "What was Apple's stock price on January 3rd, 2024?"
Prompt 2: "Show me AAPL trading activity from early afternoon on Jan 3"
Prompt 3: "I need to see how Apple shares traded around market open on the 3rd of January"
Prompt 4: "Get me Apple's trade data for a 30-minute window in the afternoon last January 3rd"
```

---

## 6. Gold Standard Query Design

### Query Categories

#### A. Price Queries (15 tests)
1. Current/recent price for single stock
2. Price range (high/low) over period
3. Opening price on specific date
4. Closing price on specific date
5. Price at specific time
6. VWAP over period
7. TWAP over period
8. Price comparison between stocks
9. Price change over period
10. Intraday price movement
11. Multi-day price history
12. Quote mid-price
13. Best bid/ask at time
14. Price with exchange breakdown
15. Adjusted vs unadjusted prices

#### B. Volume Queries (10 tests)
1. Total volume for day
2. Volume by exchange
3. Average trade size
4. Volume comparison between stocks
5. Intraday volume pattern
6. Volume at specific time
7. Cumulative volume over period
8. Trade count vs volume
9. Volume-weighted analysis
10. Unusual volume detection

#### C. Spread/Liquidity Queries (10 tests)
1. Current bid-ask spread
2. Average spread over period
3. Spread at market open
4. Spread comparison across exchanges
5. Quote size analysis
6. Liquidity depth (order book)
7. Spread vs price analysis
8. Time-weighted spread
9. Quote updates frequency
10. Best bid/ask identification

#### D. Time-Based Queries (10 tests)
1. Trades in specific time window
2. First trade of the day
3. Last trade of the day
4. Opening auction data
5. Closing auction data
6. Pre-market activity
7. Regular hours only
8. Time-based filtering
9. Trading hours query
10. Market calendar query

#### E. Reference Data Queries (10 tests)
1. List available symbols
2. Search symbols by pattern
3. Get tick types for database
4. Check database entitlements
5. Get trading hours
6. Get market calendar
7. Look up by ISIN
8. Look up by CUSIP
9. Get available timezones
10. Get field definitions

#### F. Cross-Market/Comparison (10 tests)
1. US vs UK stock comparison
2. Same company different exchanges
3. Sector comparison
4. Volume comparison across markets
5. Spread comparison across venues
6. Market hours comparison
7. Currency-adjusted comparison
8. Multi-symbol portfolio query
9. Index vs constituents
10. Time zone aligned queries

#### G. Aggregation Queries (10 tests)
1. Daily OHLCV bars
2. 1-minute trade bars
3. Hourly aggregation
4. Trade bar statistics
5. Quote bar analysis
6. VWAP calculation
7. Average price per period
8. Rolling statistics
9. Period comparisons
10. Summary statistics

#### H. Edge Cases (10 tests)
1. Invalid symbol handling
2. Future date query
3. Weekend/holiday query
4. Very large result set
5. Empty result handling
6. Special characters in query
7. Timezone edge cases
8. Corporate action dates
9. Split-adjusted prices
10. Limit parameter testing

---

## 7. Natural Language Prompt Design

### Prompt Variation Strategies

For each gold standard query, create 3-4 natural language variations:

#### Variation 1: Direct Question
Simple, straightforward question without technical jargon.
```
"What was Apple's stock price yesterday afternoon?"
```

#### Variation 2: Contextual Request
Provides context about why the information is needed.
```
"I'm reviewing our Apple position - can you pull the trading data for yesterday afternoon?"
```

#### Variation 3: Informal Request
Casual phrasing as would occur in conversation.
```
"Hey, show me how AAPL was trading around 2pm yesterday"
```

#### Variation 4: Detailed Business Request
More detailed request with business context.
```
"For our quarterly report, I need Apple's trade execution data from the first 30 minutes of trading on January 3rd, 2024"
```

### Prompt Categories by Information Precision

#### High Precision Prompts
- Include symbol ticker
- Include approximate date/time
- Specify data type desired

```
"Get AAPL trades from January 3rd around 2:30 PM"
```

#### Medium Precision Prompts
- Use company name instead of ticker
- Use relative time references
- General data type

```
"Show me Apple trading activity from early afternoon on the 3rd"
```

#### Low Precision Prompts
- Vague time references
- General information request
- May require clarification

```
"What was going on with Apple stock that day in January?"
```

---

## 8. Evaluation Methodology

### Metrics

#### Primary Metrics

1. **Exact Match Rate**
   - Percentage of MCP results exactly matching gold standard
   - Calculated at row level for data queries

2. **Semantic Accuracy**
   - Correct data type retrieved (trades vs quotes vs OHLCV)
   - Correct symbol(s) queried
   - Correct time range (within tolerance)

3. **Query Success Rate**
   - Percentage of queries that return valid data
   - Error rate breakdown by error type

#### Secondary Metrics

4. **Prompt Sensitivity**
   - Variance in results across prompt variations
   - Best/worst performing prompt styles

5. **Complexity Handling**
   - Success rate by query complexity level
   - Failure mode analysis for complex queries

6. **Response Completeness**
   - Missing fields in response
   - Truncated results
   - Appropriate limits applied

### Scoring Rubric

| Score | Description | Criteria |
|-------|-------------|----------|
| **5 - Perfect** | Exact match | Data matches gold standard exactly |
| **4 - Correct** | Minor differences | Right data, minor formatting/ordering differences |
| **3 - Partial** | Partially correct | Some correct data, some missing or wrong |
| **2 - Wrong Type** | Wrong query type | Retrieved quotes when trades requested, etc. |
| **1 - Wrong Data** | Wrong data entirely | Wrong symbol, wrong date, etc. |
| **0 - Failed** | Query failed | Error returned, no data |

### Comparison Process

```
For each test case:
  1. Execute gold standard query via direct API
  2. Record results (first 5 rows if large)
  3. Execute each natural language prompt via MCP
  4. Record MCP results
  5. Compare:
     - Row count match?
     - Field values match?
     - Timestamps within tolerance?
     - Correct symbol(s)?
     - Correct data type?
  6. Assign score (0-5)
  7. Record reasoning and observations
```

---

## 9. Directory Structure

```
testing/
├── docs/
│   ├── TESTING_PLAN.md           # This document
│   ├── EVALUATION_METHODOLOGY.md # Detailed evaluation criteria
│   └── RESULTS_SUMMARY.md        # Final results summary
│
├── gold-standard/
│   ├── equities/
│   │   ├── us_price_queries.json
│   │   ├── us_volume_queries.json
│   │   ├── us_spread_queries.json
│   │   ├── uk_price_queries.json
│   │   ├── uk_volume_queries.json
│   │   └── cross_market_queries.json
│   ├── fx/
│   │   └── (placeholder - if FX data available)
│   ├── futures/
│   │   └── (placeholder - if futures data available)
│   └── indices/
│       └── (placeholder - if index data available)
│
├── mcp-results/
│   ├── equities/
│   │   ├── us_price_results.json
│   │   ├── us_volume_results.json
│   │   └── ...
│   ├── fx/
│   ├── futures/
│   └── indices/
│
├── evaluation/
│   ├── comparison_report.json
│   ├── metrics_summary.json
│   └── detailed_analysis.md
│
└── logs/
    ├── execution_log.json
    ├── errors.json
    └── timing_metrics.json
```

---

## 10. Test Execution Workflow

### Phase 1: Gold Standard Creation

```
Step 1: Prepare test case definitions
        ↓
Step 2: Execute direct API queries
        ↓
Step 3: Validate and record results
        ↓
Step 4: Store in gold-standard/ directory
```

### Phase 2: MCP Evaluation

```
Step 1: Load gold standard test cases
        ↓
Step 2: Generate natural language prompts
        ↓
Step 3: Execute prompts through MCP server
        ↓
Step 4: Record responses and timing
        ↓
Step 5: Store in mcp-results/ directory
```

### Phase 3: Analysis

```
Step 1: Load gold standard and MCP results
        ↓
Step 2: Execute comparison logic
        ↓
Step 3: Calculate metrics
        ↓
Step 4: Generate reports
        ↓
Step 5: Store in evaluation/ directory
```

---

## Appendix A: Sample Test Case Format

### Gold Standard Test Case

```json
{
  "test_id": "EQ_US_PRICE_001",
  "category": "price_queries",
  "subcategory": "single_stock_trades",
  "complexity": "simple",
  "description": "Get Apple trades for 30-minute window",

  "technical_query": {
    "tool": "get_trades",
    "parameters": {
      "database": "US_COMP_SAMPLE",
      "symbols": "AAPL",
      "startTime": "2024-01-03T14:30:00Z",
      "endTime": "2024-01-03T15:00:00Z",
      "limit": 10
    }
  },

  "expected_result": {
    "row_count": 10,
    "sample_data": [
      {
        "_symbol": "US_COMP_SAMPLE::AAPL",
        "PRICE": "185.30",
        "SIZE": "100",
        "EXCHANGE": "P"
      }
    ],
    "fields": ["PRICE", "SIZE", "EXCHANGE", "COND", "TICKER"]
  },

  "natural_language_prompts": [
    {
      "prompt_id": "v1",
      "prompt": "What was Apple's stock price on January 3rd, 2024 around 2:30 PM?",
      "precision": "high"
    },
    {
      "prompt_id": "v2",
      "prompt": "Show me AAPL trading activity from early afternoon on Jan 3, 2024",
      "precision": "medium"
    },
    {
      "prompt_id": "v3",
      "prompt": "I need to see how Apple shares traded around market close on the 3rd of January 2024",
      "precision": "medium"
    },
    {
      "prompt_id": "v4",
      "prompt": "Pull the trade data for Apple stock, January 3rd 2024 afternoon session",
      "precision": "high"
    }
  ]
}
```

### MCP Result Record

```json
{
  "test_id": "EQ_US_PRICE_001",
  "prompt_id": "v1",
  "prompt": "What was Apple's stock price on January 3rd, 2024 around 2:30 PM?",
  "execution_timestamp": "2024-01-17T10:30:00Z",

  "mcp_response": {
    "tool_called": "get_trades",
    "parameters_used": {
      "database": "US_COMP_SAMPLE",
      "symbols": "AAPL",
      "startTime": "2024-01-03T14:30:00Z",
      "endTime": "2024-01-03T15:00:00Z"
    },
    "result": {
      "row_count": 10,
      "sample_data": [...]
    }
  },

  "comparison": {
    "score": 5,
    "exact_match": true,
    "correct_tool": true,
    "correct_symbol": true,
    "correct_time_range": true,
    "notes": "Perfect match with gold standard"
  }
}
```

---

## Appendix B: Expected Challenges

1. **Ambiguous Time References**: "afternoon" could mean different things
2. **Company Name vs Ticker**: "Apple" vs "AAPL" mapping
3. **Implicit Defaults**: User doesn't specify timezone, limit, etc.
4. **Multiple Valid Interpretations**: Query could be answered multiple ways
5. **Data Availability**: Some queries may have no data in sample databases
6. **Time Zone Complexity**: UK vs US market hours

---

## Appendix C: Success Criteria

### Minimum Success Thresholds

| Metric | Target |
|--------|--------|
| Overall Query Success Rate | > 90% |
| Exact Match Rate (Simple Queries) | > 85% |
| Semantic Accuracy (All Queries) | > 80% |
| Prompt Variation Consistency | > 75% |
| Complex Query Success Rate | > 60% |

---

*Document Version: 1.0*
*Created: 2024-01-17*
*Author: Claude (API Testing)*
