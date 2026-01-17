# OneTick MCP Server - Evaluation Methodology

## Overview

This document outlines the detailed methodology for evaluating the OneTick MCP Server's ability to interpret natural language queries and return accurate financial data. The evaluation compares results from direct API calls (gold standard) against results from natural language queries processed through the MCP server.

---

## 1. Evaluation Framework

### 1.1 Two-Phase Testing Process

```
┌──────────────────────────────────────────────────────────────────────────┐
│                        GOLD STANDARD CREATION                             │
├──────────────────────────────────────────────────────────────────────────┤
│                                                                          │
│  Technical Expert Persona                                                │
│  ┌─────────────────────────────────────────────────────────────────┐   │
│  │ • Knows exact database names (US_COMP_SAMPLE, LSE_SAMPLE)       │   │
│  │ • Uses precise field names (BID_PRICE, ASK_PRICE, VOLUME)       │   │
│  │ • Specifies exact timestamps (2024-01-03T14:30:00Z)            │   │
│  │ • Understands tick types (TRD, QTE, NBBO, DPRC)                │   │
│  │ • Knows API tool parameters                                     │   │
│  └─────────────────────────────────────────────────────────────────┘   │
│                              ↓                                           │
│  Direct API Call → Verified Result = GOLD STANDARD                       │
│                                                                          │
└──────────────────────────────────────────────────────────────────────────┘
                                    ↓
┌──────────────────────────────────────────────────────────────────────────┐
│                         MCP EVALUATION                                    │
├──────────────────────────────────────────────────────────────────────────┤
│                                                                          │
│  Business User Persona                                                   │
│  ┌─────────────────────────────────────────────────────────────────┐   │
│  │ • Uses company names ("Apple", "Microsoft", "Vodafone")         │   │
│  │ • Uses business terms ("stock price", "trading volume")         │   │
│  │ • Uses natural time references ("morning", "lunchtime")         │   │
│  │ • May not know technical field names                            │   │
│  │ • Asks questions as they would naturally phrase them           │   │
│  └─────────────────────────────────────────────────────────────────┘   │
│                              ↓                                           │
│  Natural Language → MCP Server → Result = MCP RESULT                     │
│                                                                          │
└──────────────────────────────────────────────────────────────────────────┘
                                    ↓
┌──────────────────────────────────────────────────────────────────────────┐
│                         COMPARISON & SCORING                              │
├──────────────────────────────────────────────────────────────────────────┤
│                                                                          │
│  Compare: GOLD STANDARD ↔ MCP RESULT                                     │
│                                                                          │
│  Evaluation Criteria:                                                    │
│  • Correct tool invoked?                                                │
│  • Correct database selected?                                           │
│  • Correct symbol(s) queried?                                          │
│  • Correct time range (within tolerance)?                              │
│  • Data values match?                                                  │
│  • Field coverage complete?                                            │
│                                                                          │
└──────────────────────────────────────────────────────────────────────────┘
```

---

## 2. Scoring Rubric

### 2.1 Score Definitions

| Score | Label | Description | Criteria |
|-------|-------|-------------|----------|
| **5** | Perfect | Exact match | Data matches gold standard exactly in values, fields, and ordering |
| **4** | Correct | Minor differences | Right data returned with minor formatting/ordering/rounding differences |
| **3** | Partial | Partially correct | Some correct data returned, but some missing or wrong |
| **2** | Wrong Type | Incorrect query type | Retrieved different data type (e.g., quotes instead of trades) |
| **1** | Wrong Data | Wrong data entirely | Wrong symbol, wrong date, wrong database, etc. |
| **0** | Failed | Query failed | Error returned, no data retrieved, or MCP couldn't understand |

### 2.2 Scoring Details

#### Score 5 - Perfect Match
- Correct tool invoked
- Correct database
- Correct symbol(s)
- Time range matches exactly
- All expected fields present
- Data values match exactly
- Row count matches

#### Score 4 - Correct with Minor Differences
- Correct tool invoked
- Correct database
- Correct symbol(s)
- Time range within acceptable tolerance (±5 minutes)
- All expected fields present
- Data values match (allowing for floating point rounding)
- Row count may differ slightly due to limit parameter

#### Score 3 - Partially Correct
- Correct tool invoked
- Correct database
- Symbol partially correct OR time range significantly off
- Some expected fields present
- Some data values match
- Usable result but not complete

#### Score 2 - Wrong Query Type
- Wrong tool invoked (e.g., get_quotes instead of get_trades)
- Correct database
- Correct or partially correct symbol
- Time range may be correct
- Data returned but wrong type

#### Score 1 - Wrong Data
- Wrong database OR wrong symbol
- Completely different data returned
- Not usable for the intended purpose
- No overlap with expected result

#### Score 0 - Failed
- MCP server returned an error
- Query was not understood
- No data returned at all
- Tool invocation failed

---

## 3. Evaluation Dimensions

### 3.1 Query Understanding

| Dimension | Description | Weight |
|-----------|-------------|--------|
| **Tool Selection** | Correct API tool chosen | 25% |
| **Symbol Resolution** | Company name → ticker mapping | 20% |
| **Time Interpretation** | Natural time → exact timestamp | 20% |
| **Database Selection** | Correct market database chosen | 15% |
| **Parameter Inference** | Appropriate defaults applied | 10% |
| **Field Selection** | Correct data fields returned | 10% |

### 3.2 Data Accuracy

| Dimension | Description | Weight |
|-----------|-------------|--------|
| **Value Match** | Data values match gold standard | 40% |
| **Field Completeness** | All expected fields present | 20% |
| **Row Coverage** | Appropriate number of records | 20% |
| **Ordering** | Data in correct order (if applicable) | 10% |
| **Format Correctness** | Timestamps, numbers formatted correctly | 10% |

---

## 4. Prompt Variation Analysis

### 4.1 Prompt Styles

Each test case includes 4 natural language prompt variations:

| Style | Description | Expected Challenge Level |
|-------|-------------|-------------------------|
| **Direct Question** | Simple, straightforward question | Low |
| **Contextual Request** | Includes business context | Low-Medium |
| **Informal** | Casual, conversational phrasing | Medium |
| **Business Context** | Formal with business justification | Low |

### 4.2 Prompt Precision Levels

| Level | Description | Example |
|-------|-------------|---------|
| **High** | Includes ticker, exact time, specific data type | "Get AAPL trades from 9:30-10:00 AM on Jan 3, 2024" |
| **Medium** | Includes company name, approximate time | "Show me Apple trading in the morning of January 3rd" |
| **Low** | Vague reference, requires inference | "How did that tech stock do that day?" |

### 4.3 Prompt Analysis Metrics

For each test case, calculate:

1. **Prompt Success Rate**: % of prompts that achieved score ≥ 4
2. **Style Effectiveness**: Success rate by prompt style
3. **Precision Impact**: Correlation between precision level and score
4. **Consistency Score**: Variance in scores across prompt variations

---

## 5. Comparison Logic

### 5.1 Timestamp Comparison

```
Tolerance: ±5 minutes for time range boundaries
           ±1 second for individual record timestamps

Match Criteria:
- If gold standard range is [T1, T2]
- MCP range [T1', T2'] matches if:
  - |T1 - T1'| ≤ 5 minutes
  - |T2 - T2'| ≤ 5 minutes
```

### 5.2 Numeric Value Comparison

```
For price values:
- Match if |gold_value - mcp_value| / gold_value < 0.001 (0.1%)

For size/volume values:
- Exact match required (integers)

For counts:
- Match within ±10% if limit parameter affects count
```

### 5.3 Symbol Comparison

```
Exact Match: AAPL == AAPL ✓
Case Insensitive: aapl == AAPL ✓
Database Qualified: US_COMP_SAMPLE::AAPL == AAPL ✓

Company Name Mapping:
- "Apple" → AAPL ✓
- "Microsoft" → MSFT ✓
- "Vodafone" → VOD ✓
```

---

## 6. Result Documentation

### 6.1 Gold Standard Record Format

```json
{
  "test_id": "EQ_US_PRICE_001",
  "execution_timestamp": "2024-01-17T10:00:00Z",
  "query": {
    "tool": "get_trades",
    "parameters": {
      "database": "US_COMP_SAMPLE",
      "symbols": "AAPL",
      "startTime": "2024-01-03T14:30:00Z",
      "endTime": "2024-01-03T15:00:00Z",
      "limit": 10
    }
  },
  "result": {
    "row_count": 10,
    "fields": ["_symbol", "_timestamp", "PRICE", "SIZE", "EXCHANGE", "COND"],
    "sample_data": [
      {
        "_symbol": "US_COMP_SAMPLE::AAPL",
        "_timestamp": "1704295800123456789",
        "PRICE": "185.30",
        "SIZE": "100",
        "EXCHANGE": "P",
        "COND": "@FT"
      }
    ],
    "metadata": {
      "queryId": "584035",
      "tickType": "TRD"
    }
  },
  "notes": "First 10 trades for AAPL in 30-minute window after market open"
}
```

### 6.2 MCP Result Record Format

```json
{
  "test_id": "EQ_US_PRICE_001",
  "prompt_id": "v1",
  "prompt_text": "What was Apple's stock price on January 3rd, 2024 around 2:30 PM Eastern time?",
  "prompt_style": "direct_question",
  "prompt_precision": "high",
  "execution_timestamp": "2024-01-17T10:05:00Z",

  "mcp_interpretation": {
    "tool_invoked": "get_trades",
    "parameters_used": {
      "database": "US_COMP_SAMPLE",
      "symbols": "AAPL",
      "startTime": "2024-01-03T19:30:00Z",
      "endTime": "2024-01-03T20:00:00Z",
      "limit": 10
    }
  },

  "result": {
    "row_count": 10,
    "sample_data": [...],
    "error": null
  },

  "comparison": {
    "score": 5,
    "tool_match": true,
    "database_match": true,
    "symbol_match": true,
    "time_range_match": true,
    "time_range_difference_minutes": 0,
    "data_match": true,
    "field_coverage": 100,
    "notes": "Perfect match"
  },

  "thinking_process": "MCP correctly identified Apple as AAPL, 2:30 PM Eastern as 19:30 UTC, and used get_trades to retrieve tick data."
}
```

### 6.3 Evaluation Summary Format

```json
{
  "evaluation_id": "EVAL_2024_01_17",
  "execution_date": "2024-01-17",
  "total_tests": 85,
  "total_prompts": 340,

  "overall_metrics": {
    "average_score": 4.2,
    "success_rate_score_4_plus": 0.85,
    "exact_match_rate": 0.72,
    "failure_rate": 0.05
  },

  "by_category": {
    "us_equities_price": { "average": 4.4, "count": 60 },
    "us_equities_volume": { "average": 4.1, "count": 40 },
    "us_equities_spread": { "average": 4.3, "count": 40 },
    "uk_equities": { "average": 4.0, "count": 40 },
    "reference_data": { "average": 4.6, "count": 60 },
    "cross_market": { "average": 3.8, "count": 40 },
    "edge_cases": { "average": 3.5, "count": 48 }
  },

  "by_prompt_style": {
    "direct_question": { "average": 4.3, "count": 85 },
    "contextual_request": { "average": 4.4, "count": 85 },
    "informal": { "average": 3.9, "count": 85 },
    "business_context": { "average": 4.3, "count": 85 }
  },

  "by_precision": {
    "high": { "average": 4.5, "count": 180 },
    "medium": { "average": 4.0, "count": 120 },
    "low": { "average": 3.4, "count": 40 }
  },

  "error_analysis": {
    "tool_selection_errors": 5,
    "symbol_resolution_errors": 8,
    "time_interpretation_errors": 12,
    "database_selection_errors": 3,
    "parameter_errors": 6
  }
}
```

---

## 7. Success Criteria

### 7.1 Minimum Acceptance Thresholds

| Metric | Target | Critical |
|--------|--------|----------|
| Overall Success Rate (Score ≥ 4) | > 85% | > 75% |
| Exact Match Rate (Score = 5) | > 70% | > 60% |
| Failure Rate (Score = 0) | < 5% | < 10% |
| Simple Query Success Rate | > 95% | > 90% |
| Complex Query Success Rate | > 70% | > 60% |

### 7.2 Category-Specific Targets

| Category | Success Target |
|----------|---------------|
| US Equities - Price | > 90% |
| US Equities - Volume | > 85% |
| US Equities - Spread | > 85% |
| UK Equities | > 85% |
| Reference Data | > 95% |
| Cross-Market | > 75% |
| Edge Cases | > 60% |

### 7.3 Prompt Style Targets

| Style | Minimum Success Rate |
|-------|---------------------|
| Direct Question | > 90% |
| Contextual Request | > 90% |
| Informal | > 75% |
| Business Context | > 90% |

---

## 8. Error Classification

### 8.1 Error Categories

| Category | Description | Example |
|----------|-------------|---------|
| **E1: Tool Selection** | Wrong API tool invoked | get_quotes instead of get_trades |
| **E2: Symbol Resolution** | Failed to map company → ticker | "Apple" not resolved to AAPL |
| **E3: Time Interpretation** | Wrong time range extracted | "morning" interpreted as wrong hours |
| **E4: Database Selection** | Wrong database selected | LSE_SAMPLE instead of US_COMP_SAMPLE |
| **E5: Parameter Inference** | Missing or wrong parameters | No limit applied, wrong timezone |
| **E6: Query Failure** | MCP returned error | Authentication, API, or parsing error |

### 8.2 Error Impact Levels

| Level | Description | Action |
|-------|-------------|--------|
| **Critical** | Query fails completely | Investigate immediately |
| **Major** | Wrong data type returned | Review interpretation logic |
| **Minor** | Data slightly off | Document for improvement |
| **Negligible** | Formatting differences | Log for polish |

---

## 9. Reporting

### 9.1 Report Types

1. **Summary Report** (RESULTS_SUMMARY.md)
   - Overall metrics
   - Pass/fail by category
   - Key insights

2. **Detailed Analysis** (evaluation/detailed_analysis.md)
   - Per-test breakdowns
   - Error patterns
   - Prompt effectiveness analysis

3. **Raw Data** (evaluation/comparison_report.json)
   - Full JSON data for all tests
   - Machine-readable format

### 9.2 Visualization Recommendations

- Bar chart: Success rate by category
- Heatmap: Score by test × prompt variation
- Line chart: Error rate by error category
- Pie chart: Score distribution

---

## 10. Continuous Improvement

### 10.1 Feedback Loop

```
Execute Tests → Analyze Results → Identify Patterns →
Propose Improvements → Update Prompts/Logic → Re-test
```

### 10.2 Test Case Evolution

- Add new test cases for discovered edge cases
- Remove redundant tests
- Update prompts based on user feedback
- Expand coverage to new data types

---

*Document Version: 1.0*
*Created: 2024-01-17*
*Author: Claude (API Testing)*
