# OneTick MCP Server - Comprehensive Testing Suite

This directory contains a comprehensive testing framework for evaluating the OneTick MCP Server's ability to understand and process natural language queries for financial market data.

## Overview

The testing framework follows a two-phase approach:

1. **Gold Standard Creation**: Direct API queries using technical parameters to establish baseline "correct" answers
2. **MCP Evaluation**: Natural language queries through the MCP server, compared against the gold standard

## Directory Structure

```
testing/
├── README.md                           # This file
├── docs/
│   ├── TESTING_PLAN.md                # Comprehensive testing strategy
│   └── EVALUATION_METHODOLOGY.md      # Scoring rubric and evaluation criteria
│
├── gold-standard/
│   └── equities/
│       ├── us_price_queries.json      # 15 US equity price query tests
│       ├── us_volume_queries.json     # 10 US equity volume query tests
│       ├── us_spread_queries.json     # 10 US equity spread/liquidity tests
│       ├── uk_price_queries.json      # 10 UK equity price query tests
│       ├── reference_data_queries.json # 15 reference data tests
│       ├── cross_market_queries.json  # 10 cross-market/time-based tests
│       └── edge_cases_queries.json    # 12 edge case tests
│
├── mcp-results/
│   └── equities/                      # Results from MCP server queries
│
├── evaluation/                        # Comparison reports and analysis
│
└── logs/                              # Execution logs and timing data
```

## Test Summary

### Total Tests: 82 Test Cases × 4 Prompt Variations = 328 Total Evaluations

| Category | Test Cases | Prompts |
|----------|-----------|---------|
| US Equities - Price | 15 | 60 |
| US Equities - Volume | 10 | 40 |
| US Equities - Spread/Liquidity | 10 | 40 |
| UK Equities - Price | 10 | 40 |
| Reference Data | 15 | 60 |
| Cross-Market/Time-Based | 10 | 40 |
| Edge Cases | 12 | 48 |

## Test Case Design

### Each test case includes:

1. **Technical Query (Gold Standard)**
   - Exact tool name and parameters
   - Expected fields in response
   - Notes on expected results

2. **Natural Language Prompts (4 variations)**
   - **v1 - Direct Question**: Simple, straightforward
   - **v2 - Contextual Request**: With business context
   - **v3 - Informal**: Casual, conversational
   - **v4 - Business Context**: Formal with justification

### Example Test Case

```json
{
  "test_id": "EQ_US_PRICE_001",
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
  "natural_language_prompts": [
    {
      "prompt_id": "v1",
      "prompt": "What was Apple's stock price on January 3rd, 2024 around 2:30 PM Eastern time?"
    },
    {
      "prompt_id": "v2",
      "prompt": "I'm reviewing our trading activity - can you show me how AAPL traded between 2:30 and 3 PM on January 3rd, 2024?"
    },
    // ... more variations
  ]
}
```

## Personas

### Technical Persona (Gold Standard Creator)
- Quantitative analyst / data engineer
- Knows exact database names, field names, API structure
- Uses precise technical language
- Example: "Get trades for US_COMP_SAMPLE::AAPL from 2024-01-03T14:30:00Z with limit 10"

### Business Persona (MCP User)
- Portfolio manager / research analyst
- Uses natural business language
- May not know technical field names
- Example: "What was Apple's stock price yesterday afternoon?"

## Scoring Rubric

| Score | Label | Description |
|-------|-------|-------------|
| 5 | Perfect | Exact match with gold standard |
| 4 | Correct | Right data with minor differences |
| 3 | Partial | Some correct data, some missing |
| 2 | Wrong Type | Wrong query type (quotes vs trades) |
| 1 | Wrong Data | Wrong symbol, date, or database |
| 0 | Failed | Error or no result |

## Success Criteria

| Metric | Target |
|--------|--------|
| Overall Success Rate (Score ≥ 4) | > 85% |
| Exact Match Rate (Score = 5) | > 70% |
| Failure Rate (Score = 0) | < 5% |
| Simple Query Success | > 95% |
| Complex Query Success | > 70% |

## Data Sources

The tests use sample databases with data from January 2024:

- **US_COMP_SAMPLE**: US Consolidated Equities (AAPL, MSFT, GOOGL, AMZN, etc.)
- **LSE_SAMPLE**: London Stock Exchange (VOD, HSBA, BP, RIO, GSK)

## How to Run Tests

### Phase 1: Create Gold Standard

1. Set up OneTick credentials:
   ```bash
   export ONETICK_CLIENT_ID="your_client_id"
   export ONETICK_CLIENT_SECRET="your_client_secret"
   ```

2. Execute gold standard queries using the OneTick API directly
3. Record results in the `gold-standard/` directory

### Phase 2: MCP Evaluation

1. For each test case, use the natural language prompts with the MCP server
2. Record MCP responses in `mcp-results/`
3. Compare against gold standard and assign scores

### Phase 3: Generate Report

1. Calculate metrics per category
2. Analyze error patterns
3. Document findings in `evaluation/`

## Key Testing Scenarios

### Price Queries
- Current price retrieval
- Historical price lookup
- OHLCV daily bars
- Intraday price patterns

### Volume Queries
- Total daily volume
- Volume by exchange
- Trade count analysis
- VWAP calculations

### Spread/Liquidity Queries
- Bid-ask spread analysis
- Order book depth
- Quote size analysis
- NBBO data

### Reference Data
- Database discovery
- Symbol search
- Trading hours
- Market calendar

### Cross-Market
- US-UK overlap analysis
- Timezone handling
- Market hours boundaries
- Multi-market queries

### Edge Cases
- Invalid symbols
- Weekend/holiday dates
- Case sensitivity
- Ambiguous requests

## Documentation

- **TESTING_PLAN.md**: Complete testing strategy and architecture
- **EVALUATION_METHODOLOGY.md**: Detailed scoring and comparison logic

## Notes

- All test dates reference January 3, 2024 (first US trading day of 2024)
- US market hours: 9:30 AM - 4:00 PM Eastern (14:30-21:00 UTC)
- LSE market hours: 8:00 AM - 4:30 PM London (08:00-16:30 UTC/GMT)
- Overlap period: 9:30 AM - 11:30 AM Eastern (14:30-16:30 UTC)

---

*Created: 2024-01-17*
*Test Framework Version: 1.0*
