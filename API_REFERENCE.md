# OneTick MCP Server - API Reference Manual

## Table of Contents

1. [Overview](#overview)
2. [Authentication](#authentication)
3. [Quick Start](#quick-start)
4. [Date/Time Formats](#datetime-formats)
5. [Response Format](#response-format)
6. [Reference Data Tools](#reference-data-tools)
7. [Market Hours & Calendar Tools](#market-hours--calendar-tools)
8. [Symbol Discovery Tools](#symbol-discovery-tools)
9. [Market Data Tools](#market-data-tools)
10. [Order Book Tools](#order-book-tools)
11. [Index & Market Data Tools](#index--market-data-tools)
12. [Corporate Actions Tools](#corporate-actions-tools)
13. [Condition Code Tools](#condition-code-tools)
14. [ETF Tools](#etf-tools)
15. [Advanced Tools](#advanced-tools)
16. [Error Handling](#error-handling)
17. [Best Practices](#best-practices)

---

## Overview

The OneTick MCP Server provides access to the OneTick Cloud REST API through the Model Context Protocol (MCP). It enables querying of financial time-series data from 200+ global exchanges including:

- **Equities**: NYSE, NASDAQ, LSE, Tokyo, Hong Kong, and more
- **Futures**: CME, ICE, Eurex, and global commodity exchanges
- **Options**: US Options (OPRA), European derivatives
- **FX**: Global currency pairs
- **Crypto**: Binance, Coinbase, OKX, Bybit, and more
- **Indices**: S&P, Dow Jones, STOXX, Nikkei, and more

### Supported Data Types

| Data Type | Description |
|-----------|-------------|
| Trades | Individual trade executions with price, size, conditions |
| Quotes | Bid/ask prices and sizes |
| NBBO | National Best Bid and Offer (US equities) |
| OHLCV | Open, High, Low, Close, Volume bars |
| Book Depth | Order book with multiple price levels |
| Corporate Actions | Dividends, splits, mergers |
| Reference Data | Symbol info, trading hours, calendars |

---

## Authentication

The server uses OAuth2 client credentials flow for authentication.

### Environment Variables

```bash
# Option 1: OneTick-specific names
export ONETICK_CLIENT_ID="your_client_id"
export ONETICK_CLIENT_SECRET="your_client_secret"

# Option 2: Generic names
export CLIENT_ID="your_client_id"
export CLIENT_SECRET="your_client_secret"
```

### Token Management

- Tokens are automatically obtained and refreshed
- Token lifetime: 5 minutes (300 seconds)
- Automatic refresh 30 seconds before expiry
- No manual token management required

---

## Quick Start

### Installation

```bash
git clone <repository-url>
cd onetick_mcp
npm install
```

### Running the Server

```bash
npm start
```

### Claude Desktop Configuration

Add to `~/.claude/claude_desktop_config.json`:

```json
{
  "mcpServers": {
    "onetick": {
      "command": "node",
      "args": ["/path/to/onetick_mcp/src/index.js"],
      "env": {
        "ONETICK_CLIENT_ID": "your_client_id",
        "ONETICK_CLIENT_SECRET": "your_client_secret"
      }
    }
  }
}
```

### First Query Example

```
Use the list_entitled_databases tool to see what data you have access to
```

---

## Date/Time Formats

### Input Formats

The server accepts two date/time formats:

#### ISO 8601 Format (Recommended)
```
2024-01-03T09:30:00Z
2024-01-03T14:30:00.000Z
2024-01-03T09:30:00-05:00
```

#### OneTick Native Format
```
YYYYMMDDHHMMSS.mmm
20240103093000.000
```

### Timezone Options

| Timezone | Description |
|----------|-------------|
| `UTC` | Coordinated Universal Time (default) |
| `America/New_York` | US Eastern Time |
| `America/Chicago` | US Central Time |
| `Europe/London` | UK Time |
| `Europe/Paris` | Central European Time |
| `Asia/Tokyo` | Japan Standard Time |
| `Asia/Hong_Kong` | Hong Kong Time |
| `Asia/Singapore` | Singapore Time |
| `Australia/Sydney` | Australian Eastern Time |

---

## Response Format

All tools return JSON responses with this structure:

```json
{
  "queryId": "584035",
  "symbols": ["DB::SYMBOL"],
  "data": [
    {
      "_symbol": "DB::SYMBOL",
      "_timestamp": "1704240000000000000",
      "FIELD1": "value1",
      "FIELD2": 123.45
    }
  ],
  "errors": [],
  "metadata": {
    "tickType": "TRD",
    "callbackLabel": "DATA_EXPLORER",
    "fields": [
      {"name": "FIELD1", "type": "TYPE_STRING"},
      {"name": "FIELD2", "type": "TYPE_DOUBLE"}
    ]
  }
}
```

### Field Types

| Type | Description |
|------|-------------|
| `TYPE_STRING` | Text string |
| `TYPE_DOUBLE` | Floating point number |
| `TYPE_INT32` | 32-bit integer |
| `TYPE_INT64` | 64-bit integer |
| `TYPE_TIME_NSEC64` | Nanosecond timestamp |
| `TYPE_INT8` | 8-bit integer (flags) |
| `TYPE_INT16` | 16-bit integer |
| `TYPE_UINT32` | Unsigned 32-bit integer |

### Timestamp Format

Timestamps are returned as nanoseconds since Unix epoch:
- `1704240000000000000` = January 3, 2024 00:00:00 UTC

To convert: `timestamp_ns / 1000000000` = Unix seconds

---

## Reference Data Tools

### list_databases

List all available OneTick databases with metadata.

**Parameters:**
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| startTime | string | No | Start time (defaults to yesterday) |
| endTime | string | No | End time (defaults to today) |

**Example:**
```
Use list_databases to see all available market databases
```

**Sample Output:**
```json
{
  "queryId": "584035",
  "symbols": ["LOCAL::"],
  "data": [
    {
      "_symbol": "LOCAL::",
      "_timestamp": "1704326400000000000",
      "DB_TYPE": "EXCHANGE - CASH",
      "DB_NAME": "US_COMP",
      "EXCHANGE": "US Consolidated Equities",
      "DB_DESC": "US Consolidated Equities covering NYSE, NASDAQ, and regional exchanges",
      "MIC": "XNYS XNAS ARCX BATS EDGA EDGX IEXG",
      "COUNTRY": "US",
      "COUNTRY_NAME": "United States",
      "STARTDATE": "19930104",
      "REAL_TIME": "Y",
      "BARS": "Y",
      "BOOK_DEPTH": "N",
      "TIME_ZONE": "America/New_York",
      "EQUITIES": "Y",
      "FUTURES": "N",
      "OPTIONS": "N",
      "FX": "N"
    },
    {
      "_symbol": "LOCAL::",
      "_timestamp": "1704326400000000000",
      "DB_TYPE": "EXCHANGE - CASH",
      "DB_NAME": "LSE",
      "EXCHANGE": "London Stock Exchange - UK Market",
      "MIC": "XLON AIMX XLOM",
      "COUNTRY": "GB",
      "COUNTRY_NAME": "United Kingdom",
      "STARTDATE": "20120103",
      "EQUITIES": "Y"
    }
  ],
  "metadata": {
    "callbackLabel": "DB_LIST",
    "fields": [
      {"name": "DB_TYPE", "type": "TYPE_STRING"},
      {"name": "DB_NAME", "type": "TYPE_STRING"},
      {"name": "EXCHANGE", "type": "TYPE_STRING"},
      {"name": "MIC", "type": "TYPE_STRING"},
      {"name": "COUNTRY", "type": "TYPE_STRING"}
    ]
  }
}
```

---

### list_entitled_databases

List databases the user has access to.

**Parameters:**
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| startTime | string | No | Start time |
| endTime | string | No | End time |

**Example:**
```
Use list_entitled_databases to see my data subscriptions
```

**Sample Output:**
```json
{
  "queryId": "1293",
  "symbols": ["DB_INFO::"],
  "data": [
    {"_symbol": "DB_INFO::", "DB_NAME": "US_COMP_SAMPLE"},
    {"_symbol": "DB_INFO::", "DB_NAME": "LSE_SAMPLE"},
    {"_symbol": "DB_INFO::", "DB_NAME": "NYSE_TAQ"},
    {"_symbol": "DB_INFO::", "DB_NAME": "CME"},
    {"_symbol": "DB_INFO::", "DB_NAME": "EUREX"}
  ],
  "metadata": {
    "callbackLabel": "ENTITLED_DB_LIST"
  }
}
```

---

### list_timezones

List available timezones for queries.

**Parameters:** None

**Example:**
```
Use list_timezones to see available timezone options
```

**Sample Output:**
```json
{
  "queryId": "584036",
  "symbols": ["LOCAL::"],
  "data": [
    {"_symbol": "LOCAL::", "TIME_ZONE": "Australia/Sydney"},
    {"_symbol": "LOCAL::", "TIME_ZONE": "Asia/Tokyo"},
    {"_symbol": "LOCAL::", "TIME_ZONE": "Asia/Hong_Kong"},
    {"_symbol": "LOCAL::", "TIME_ZONE": "Asia/Singapore"},
    {"_symbol": "LOCAL::", "TIME_ZONE": "Europe/London"},
    {"_symbol": "LOCAL::", "TIME_ZONE": "Europe/Paris"},
    {"_symbol": "LOCAL::", "TIME_ZONE": "Europe/Zurich"},
    {"_symbol": "LOCAL::", "TIME_ZONE": "America/New_York"},
    {"_symbol": "LOCAL::", "TIME_ZONE": "America/Chicago"},
    {"_symbol": "LOCAL::", "TIME_ZONE": "UTC"}
  ],
  "metadata": {
    "callbackLabel": "out"
  }
}
```

---

### list_symbologies

List available symbology types for symbol lookups.

**Parameters:** None

**Example:**
```
Use list_symbologies to see supported identifier types
```

**Sample Output:**
```json
{
  "queryId": "584038",
  "symbols": ["LOCAL::"],
  "data": [
    {"_symbol": "LOCAL::", "SYMBOLOGY": "BSYM", "DESCRIPTION": "Bloomberg Symbol Exchange and Yellow Key"},
    {"_symbol": "LOCAL::", "SYMBOLOGY": "BTKR", "DESCRIPTION": "Bloomberg Symbol and Exchange"},
    {"_symbol": "LOCAL::", "SYMBOLOGY": "CTA", "DESCRIPTION": "CTA Code"},
    {"_symbol": "LOCAL::", "SYMBOLOGY": "CUS", "DESCRIPTION": "CUSIP"},
    {"_symbol": "LOCAL::", "SYMBOLOGY": "DTKR", "DESCRIPTION": "Database Ticker Symbol"},
    {"_symbol": "LOCAL::", "SYMBOLOGY": "FGC", "DESCRIPTION": "FIGI"},
    {"_symbol": "LOCAL::", "SYMBOLOGY": "FGV", "DESCRIPTION": "FIGI"},
    {"_symbol": "LOCAL::", "SYMBOLOGY": "ISN", "DESCRIPTION": "ISIN"},
    {"_symbol": "LOCAL::", "SYMBOLOGY": "ISNCUR", "DESCRIPTION": "ISIN-Currency"},
    {"_symbol": "LOCAL::", "SYMBOLOGY": "NYSE", "DESCRIPTION": "NYSE Symbol"},
    {"_symbol": "LOCAL::", "SYMBOLOGY": "OID", "DESCRIPTION": "Onetick Symbol ID"},
    {"_symbol": "LOCAL::", "SYMBOLOGY": "OTKR", "DESCRIPTION": "OneTick Ticker"},
    {"_symbol": "LOCAL::", "SYMBOLOGY": "SED", "DESCRIPTION": "SEDOL"},
    {"_symbol": "LOCAL::", "SYMBOLOGY": "TAQ", "DESCRIPTION": "TAQ Symbol"},
    {"_symbol": "LOCAL::", "SYMBOLOGY": "TKR", "DESCRIPTION": "Ticker"}
  ],
  "metadata": {
    "callbackLabel": "out"
  }
}
```

---

### list_futures_products

List TDI futures products with descriptions.

**Parameters:** None

**Example:**
```
Use list_futures_products to see available futures contracts
```

**Sample Output:**
```json
{
  "queryId": "1298",
  "symbols": ["LOCAL::"],
  "data": [
    {
      "_symbol": "LOCAL::",
      "PRODUCT_CODE": "CL",
      "DESCRIPTION": "NYMEX Light Sweet Crude Oil",
      "SECTOR": "Energy",
      "EXCHANGE": "NYMEX",
      "BSYM": "CL Comdty"
    },
    {
      "_symbol": "LOCAL::",
      "PRODUCT_CODE": "ES",
      "DESCRIPTION": "CME E-mini S&P 500",
      "SECTOR": "Equity Index",
      "EXCHANGE": "CME",
      "BSYM": "ES Index"
    },
    {
      "_symbol": "LOCAL::",
      "PRODUCT_CODE": "GC",
      "DESCRIPTION": "COMEX Gold",
      "SECTOR": "Metals",
      "EXCHANGE": "COMEX",
      "BSYM": "GC Comdty"
    },
    {
      "_symbol": "LOCAL::",
      "PRODUCT_CODE": "ZB",
      "DESCRIPTION": "CBOT US Treasury Bond",
      "SECTOR": "Fixed Income",
      "EXCHANGE": "CBOT",
      "BSYM": "US Comdty"
    },
    {
      "_symbol": "LOCAL::",
      "PRODUCT_CODE": "NQ",
      "DESCRIPTION": "CME E-mini NASDAQ-100",
      "SECTOR": "Equity Index",
      "EXCHANGE": "CME",
      "BSYM": "NQ Index"
    }
  ],
  "metadata": {
    "callbackLabel": "TDI_FUT_PROD_LIST"
  }
}
```

---

### list_field_definitions

List all field definitions with descriptions.

**Parameters:** None

**Example:**
```
Use list_field_definitions to see available data fields
```

**Sample Output:**
```json
{
  "queryId": "1297",
  "symbols": ["LOCAL::"],
  "data": [
    {"_symbol": "LOCAL::", "FIELD": "PRICE", "TICK_TYPE": "TRD", "DESCRIPTION": "Trade price"},
    {"_symbol": "LOCAL::", "FIELD": "SIZE", "TICK_TYPE": "TRD", "DESCRIPTION": "Trade size"},
    {"_symbol": "LOCAL::", "FIELD": "COND", "TICK_TYPE": "TRD", "DESCRIPTION": "Trade condition codes"},
    {"_symbol": "LOCAL::", "FIELD": "BID_PRICE", "TICK_TYPE": "QTE", "DESCRIPTION": "Best bid price"},
    {"_symbol": "LOCAL::", "FIELD": "ASK_PRICE", "TICK_TYPE": "QTE", "DESCRIPTION": "Best ask price"},
    {"_symbol": "LOCAL::", "FIELD": "BID_SIZE", "TICK_TYPE": "QTE", "DESCRIPTION": "Bid size"},
    {"_symbol": "LOCAL::", "FIELD": "ASK_SIZE", "TICK_TYPE": "QTE", "DESCRIPTION": "Ask size"},
    {"_symbol": "LOCAL::", "FIELD": "OPEN", "TICK_TYPE": "DPRC", "DESCRIPTION": "Opening price"},
    {"_symbol": "LOCAL::", "FIELD": "HIGH", "TICK_TYPE": "DPRC", "DESCRIPTION": "High price"},
    {"_symbol": "LOCAL::", "FIELD": "LOW", "TICK_TYPE": "DPRC", "DESCRIPTION": "Low price"},
    {"_symbol": "LOCAL::", "FIELD": "CLOSE", "TICK_TYPE": "DPRC", "DESCRIPTION": "Closing price"},
    {"_symbol": "LOCAL::", "FIELD": "VOLUME", "TICK_TYPE": "DPRC", "DESCRIPTION": "Trading volume"}
  ],
  "metadata": {
    "callbackLabel": "FIELD_LISTING"
  }
}
```

---

### get_databases_for_mic

Get databases for a Market Identifier Code (MIC).

**Parameters:**
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| mic | string | Yes | Market Identifier Code (e.g., XLON, XNYS) |

**Example:**
```
Use get_databases_for_mic with mic="XLON" to find London Stock Exchange databases
```

**Sample Output:**
```json
{
  "queryId": "584059",
  "symbols": ["LOCAL::"],
  "data": [
    {
      "_symbol": "LOCAL::",
      "PUBLIC": "Y",
      "DB_TYPE": "AVAILABLE SAMPLE",
      "DB_NAME": "LSE_SAMPLE",
      "EXCHANGE": "London Stock Exchange - UK Market Sample",
      "DB_DESC": "A subset of symbols from the London Stock Exchange",
      "MIC": "XLON AIMX XLOM",
      "COUNTRY": "GB",
      "STARTDATE": "20240102"
    },
    {
      "_symbol": "LOCAL::",
      "PUBLIC": "Y",
      "DB_TYPE": "EXCHANGE - CASH",
      "DB_NAME": "LSE",
      "EXCHANGE": "London Stock Exchange - UK Market",
      "MIC": "XLON AIMX XLOM ECHO ECEU",
      "COUNTRY": "GB",
      "STARTDATE": "20120103"
    },
    {
      "_symbol": "LOCAL::",
      "PUBLIC": "Y",
      "DB_TYPE": "EXCHANGE - CASH",
      "DB_NAME": "LSE_INT",
      "EXCHANGE": "London Stock Exchange - International Market",
      "MIC": "XLON XLOM ECHO ECEU",
      "COUNTRY": "GB",
      "STARTDATE": "20120531"
    }
  ],
  "metadata": {
    "callbackLabel": "DBS_FOR_MIC"
  }
}
```

---

## Market Hours & Calendar Tools

### get_trading_hours

Get trading hours for an exchange.

**Parameters:**
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| database | string | Yes | Database name (e.g., LSE, NYSE_TAQ) |
| startTime | string | No | Start time |
| endTime | string | No | End time |

**Example:**
```
Use get_trading_hours with database="LSE" to see London trading hours
```

**Sample Output:**
```json
{
  "queryId": "1310",
  "symbols": ["OQD_MKTCAL::CLOUD_DB_LSE"],
  "data": [
    {
      "_symbol": "OQD_MKTCAL::CLOUD_DB_LSE",
      "TRADING_DAY": "20240103",
      "OPEN_TIME": "08:00:00",
      "CLOSE_TIME": "16:30:00",
      "TIMEZONE": "Europe/London",
      "SESSION_TYPE": "REGULAR"
    }
  ],
  "metadata": {
    "callbackLabel": "TRADING_HOURS",
    "tickType": "MKTCAL"
  }
}
```

---

### get_market_calendar

Get market calendar (trading days, holidays).

**Parameters:**
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| database | string | Yes | Database name |
| startTime | string | No | Start time |
| endTime | string | No | End time |

**Example:**
```
Use get_market_calendar with database="NYSE_TAQ" and startTime="2024-01-01" and endTime="2024-01-31" to see January 2024 trading calendar
```

**Sample Output:**
```json
{
  "queryId": "584052",
  "symbols": ["OQD_MKTCAL::CLOUD_DB_NYSE_TAQ"],
  "data": [
    {"DATE": "20240101", "STATUS": "CLOSED", "REASON": "New Year's Day"},
    {"DATE": "20240102", "STATUS": "OPEN", "OPEN_TIME": "09:30:00", "CLOSE_TIME": "16:00:00"},
    {"DATE": "20240103", "STATUS": "OPEN", "OPEN_TIME": "09:30:00", "CLOSE_TIME": "16:00:00"},
    {"DATE": "20240115", "STATUS": "CLOSED", "REASON": "Martin Luther King Jr. Day"}
  ],
  "metadata": {
    "callbackLabel": "PASSTHROUGH"
  }
}
```

---

### get_futures_trading_hours

Get trading hours for futures products.

**Parameters:**
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| product | string | Yes | Futures product code (e.g., CL, ES, GC) |
| startTime | string | No | Start time |
| endTime | string | No | End time |

**Example:**
```
Use get_futures_trading_hours with product="ES" to see E-mini S&P 500 trading hours
```

---

### get_futures_market_calendar

Get market calendar for futures products.

**Parameters:**
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| product | string | Yes | Futures product code |
| startTime | string | No | Start time |
| endTime | string | No | End time |

**Example:**
```
Use get_futures_market_calendar with product="CL" and startTime="2024-01-01" and endTime="2024-01-31"
```

---

## Symbol Discovery Tools

### search_symbols

Search for symbols in a database.

**Parameters:**
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| database | string | Yes | Database name |
| mask | string | No | Symbol pattern (e.g., "A" for symbols starting with A) |
| limit | number | No | Max results (default: 100) |

**Example:**
```
Use search_symbols with database="US_COMP_SAMPLE" and mask="A" and limit=20
```

**Sample Output:**
```json
{
  "queryId": "584061",
  "symbols": ["US_COMP_SAMPLE::"],
  "data": [
    {"_symbol": "US_COMP_SAMPLE::", "SYMBOL_NAME": "US_COMP_SAMPLE::A", "I": "1.000000"},
    {"_symbol": "US_COMP_SAMPLE::", "SYMBOL_NAME": "US_COMP_SAMPLE::AAL", "I": "2.000000"},
    {"_symbol": "US_COMP_SAMPLE::", "SYMBOL_NAME": "US_COMP_SAMPLE::AAPL", "I": "3.000000"},
    {"_symbol": "US_COMP_SAMPLE::", "SYMBOL_NAME": "US_COMP_SAMPLE::ABBV", "I": "4.000000"},
    {"_symbol": "US_COMP_SAMPLE::", "SYMBOL_NAME": "US_COMP_SAMPLE::ABNB", "I": "5.000000"},
    {"_symbol": "US_COMP_SAMPLE::", "SYMBOL_NAME": "US_COMP_SAMPLE::ABT", "I": "6.000000"},
    {"_symbol": "US_COMP_SAMPLE::", "SYMBOL_NAME": "US_COMP_SAMPLE::ACGL", "I": "7.000000"},
    {"_symbol": "US_COMP_SAMPLE::", "SYMBOL_NAME": "US_COMP_SAMPLE::ACN", "I": "8.000000"},
    {"_symbol": "US_COMP_SAMPLE::", "SYMBOL_NAME": "US_COMP_SAMPLE::ADBE", "I": "9.000000"},
    {"_symbol": "US_COMP_SAMPLE::", "SYMBOL_NAME": "US_COMP_SAMPLE::ADI", "I": "10.000000"}
  ],
  "metadata": {
    "callbackLabel": "DB_SYMBOL_LIST"
  }
}
```

---

### get_tick_types

Get available data types for a database.

**Parameters:**
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| database | string | Yes | Database name |

**Example:**
```
Use get_tick_types with database="US_COMP_SAMPLE"
```

**Sample Output:**
```json
{
  "queryId": "584060",
  "symbols": ["US_COMP_SAMPLE::"],
  "data": [
    {"_symbol": "US_COMP_SAMPLE::", "TICK_TYPE_NAME": "DAY"},
    {"_symbol": "US_COMP_SAMPLE::", "TICK_TYPE_NAME": "IND"},
    {"_symbol": "US_COMP_SAMPLE::", "TICK_TYPE_NAME": "LULD"},
    {"_symbol": "US_COMP_SAMPLE::", "TICK_TYPE_NAME": "MKT"},
    {"_symbol": "US_COMP_SAMPLE::", "TICK_TYPE_NAME": "NBBO"},
    {"_symbol": "US_COMP_SAMPLE::", "TICK_TYPE_NAME": "QTE"},
    {"_symbol": "US_COMP_SAMPLE::", "TICK_TYPE_NAME": "STAT"},
    {"_symbol": "US_COMP_SAMPLE::", "TICK_TYPE_NAME": "TRD"}
  ],
  "metadata": {
    "callbackLabel": "TICK_TYPE_LIST"
  }
}
```

**Tick Type Descriptions:**

| Tick Type | Description |
|-----------|-------------|
| TRD | Trade ticks |
| QTE | Quote ticks (bid/ask) |
| NBBO | National Best Bid/Offer |
| DAY | Daily summary |
| MKT | Market status |
| IND | Indicative prices |
| LULD | Limit Up/Limit Down |
| STAT | Static reference data |

---

### lookup_symbol

Look up symbols using alternate identifiers.

**Parameters:**
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| database | string | Yes | Database name |
| symbols | string | Yes | Pipe-separated identifiers |
| symbology | string | Yes | Identifier type (ISN, CUS, SED, FGV, BSYM) |
| startTime | string | No | Start time |
| endTime | string | No | End time |

**Example:**
```
Use lookup_symbol with database="US_COMP" and symbols="US0378331005|US5949181045" and symbology="ISN"
```

This looks up Apple (US0378331005) and Microsoft (US5949181045) by ISIN.

**Sample Output:**
```json
{
  "queryId": "584070",
  "symbols": ["US_COMP::"],
  "data": [
    {
      "_symbol": "US_COMP::",
      "INPUT_SYMBOL": "US0378331005",
      "SYMBOLOGY": "ISN",
      "MATCHED_SYMBOL": "US_COMP::AAPL",
      "STATUS": "FOUND"
    },
    {
      "_symbol": "US_COMP::",
      "INPUT_SYMBOL": "US5949181045",
      "SYMBOLOGY": "ISN",
      "MATCHED_SYMBOL": "US_COMP::MSFT",
      "STATUS": "FOUND"
    }
  ]
}
```

---

### get_security_types

Get security types for a database.

**Parameters:**
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| database | string | Yes | Database name |

**Example:**
```
Use get_security_types with database="US_COMP"
```

---

## Market Data Tools

### get_quotes

Get quote (bid/ask) tick data.

**Parameters:**
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| database | string | Yes | Database name |
| symbols | string | Yes | Pipe-separated symbols |
| startTime | string | Yes | Start time |
| endTime | string | Yes | End time |
| timezone | string | No | Timezone (default: UTC) |
| symbology | string | No | Symbology type |
| adjust | boolean | No | Adjust for corp actions (default: false) |
| limit | number | No | Max records (default: 1000) |

**Example:**
```
Use get_quotes with database="LSE_SAMPLE" and symbols="VOD|HSBA" and startTime="2024-01-03T08:00:00Z" and endTime="2024-01-03T09:00:00Z" and limit=10
```

**Sample Output:**
```json
{
  "queryId": "1302",
  "symbols": ["LSE_SAMPLE::VOD"],
  "data": [
    {
      "_symbol": "LSE_SAMPLE::VOD",
      "_timestamp": "1704258007876000000",
      "BID_PRICE": "69.000000",
      "ASK_PRICE": "71.820000",
      "BID_SIZE": "6400.000000",
      "ASK_SIZE": "50000.000000",
      "EXCH_TIME": "1704258007875733590",
      "SPREAD": "2.820000",
      "MID": "70.410000",
      "I": "1.000000"
    },
    {
      "_symbol": "LSE_SAMPLE::VOD",
      "_timestamp": "1704268200072000000",
      "BID_PRICE": "69.000000",
      "ASK_PRICE": "71.820000",
      "BID_SIZE": "8900.000000",
      "ASK_SIZE": "50000.000000",
      "EXCH_TIME": "1704268200072089386",
      "SPREAD": "2.820000",
      "MID": "70.410000",
      "I": "2.000000"
    }
  ],
  "metadata": {
    "callbackLabel": "QUOTES",
    "tickType": "QTE",
    "fields": [
      {"name": "BID_PRICE", "type": "TYPE_DOUBLE"},
      {"name": "ASK_PRICE", "type": "TYPE_DOUBLE"},
      {"name": "BID_SIZE", "type": "TYPE_DOUBLE"},
      {"name": "ASK_SIZE", "type": "TYPE_DOUBLE"},
      {"name": "EXCH_TIME", "type": "TYPE_TIME_NSEC64"},
      {"name": "SPREAD", "type": "TYPE_DOUBLE"},
      {"name": "MID", "type": "TYPE_DOUBLE"}
    ]
  }
}
```

---

### get_nbbo

Get National Best Bid and Offer (US equities).

**Parameters:**
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| database | string | Yes | Database name (US_COMP, US_COMP_SAMPLE) |
| symbols | string | Yes | Pipe-separated symbols |
| startTime | string | Yes | Start time |
| endTime | string | Yes | End time |
| timezone | string | No | Timezone |
| adjust | boolean | No | Adjust for corp actions |
| limit | number | No | Max records (default: 1000) |

**Example:**
```
Use get_nbbo with database="US_COMP_SAMPLE" and symbols="AAPL" and startTime="2024-01-03T14:30:00Z" and endTime="2024-01-03T15:00:00Z" and limit=10
```

**Sample Output:**
```json
{
  "queryId": "1305",
  "symbols": ["US_COMP_SAMPLE::AAPL"],
  "data": [
    {
      "_symbol": "US_COMP_SAMPLE::AAPL",
      "_timestamp": "1704295800123456789",
      "BEST_BID": "185.25",
      "BEST_ASK": "185.27",
      "BEST_BID_SIZE": "300",
      "BEST_ASK_SIZE": "500",
      "BEST_BID_EXCH": "Q",
      "BEST_ASK_EXCH": "P"
    }
  ],
  "metadata": {
    "callbackLabel": "NBBO",
    "tickType": "NBBO"
  }
}
```

---

### get_trades

Get trade tick data.

**Parameters:**
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| database | string | Yes | Database name |
| symbols | string | Yes | Pipe-separated symbols |
| startTime | string | Yes | Start time |
| endTime | string | Yes | End time |
| timezone | string | No | Timezone |
| tickType | string | No | Tick type (default: TRD) |
| limit | number | No | Max records (default: 1000) |

**Example:**
```
Use get_trades with database="US_COMP_SAMPLE" and symbols="AAPL" and startTime="2024-01-03T00:00:00Z" and endTime="2024-01-03T01:00:00Z" and limit=10
```

**Sample Output:**
```json
{
  "queryId": "1303",
  "symbols": ["US_COMP_SAMPLE::AAPL"],
  "data": [
    {
      "_symbol": "US_COMP_SAMPLE::AAPL",
      "_timestamp": "1704240000218558977",
      "EXCHANGE": "P",
      "COND": "@FTI",
      "STOP_STOCK": "",
      "SOURCE": "N",
      "TRF": " ",
      "TTE": "1",
      "TICKER": "AAPL",
      "PRICE": "185.300000",
      "SIZE": "33",
      "SEQ_NUM": "1",
      "TRADE_ID": "12345",
      "PARTICIPANT_TIME": "1704240000218000000"
    },
    {
      "_symbol": "US_COMP_SAMPLE::AAPL",
      "_timestamp": "1704240000218560994",
      "EXCHANGE": "P",
      "COND": "@FTI",
      "PRICE": "185.300000",
      "SIZE": "100",
      "SEQ_NUM": "2"
    },
    {
      "_symbol": "US_COMP_SAMPLE::AAPL",
      "_timestamp": "1704240000220299709",
      "EXCHANGE": "P",
      "COND": "@FT ",
      "PRICE": "185.290000",
      "SIZE": "50",
      "SEQ_NUM": "3"
    }
  ],
  "metadata": {
    "callbackLabel": "DATA_EXPLORER",
    "tickType": "TRD",
    "fields": [
      {"name": "EXCHANGE", "type": "TYPE_STRING"},
      {"name": "COND", "type": "TYPE_STRING"},
      {"name": "PRICE", "type": "TYPE_DOUBLE"},
      {"name": "SIZE", "type": "TYPE_INT64"},
      {"name": "SEQ_NUM", "type": "TYPE_INT64"}
    ]
  }
}
```

**Trade Condition Codes (US):**

| Code | Meaning |
|------|---------|
| @ | Regular sale |
| F | Intermarket sweep |
| T | Extended hours |
| I | Odd lot |
| O | Opening print |
| 6 | Closing print |
| 4 | Derivatively priced |
| 5 | Re-opening print |

---

### get_ohlcv

Get OHLCV (Open, High, Low, Close, Volume) daily bars.

**Parameters:**
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| database | string | Yes | Database name |
| symbol | string | Yes | Single symbol |
| startTime | string | Yes | Start time |
| endTime | string | Yes | End time |
| timezone | string | No | Timezone |
| limit | number | No | Max records (default: 1000) |

**Example:**
```
Use get_ohlcv with database="LSE_SAMPLE" and symbol="VOD" and startTime="2024-01-01T00:00:00Z" and endTime="2024-03-31T00:00:00Z"
```

**Sample Output:**
```json
{
  "queryId": "1308",
  "symbols": ["OQD_DPRC_SAMPLE::1001120412"],
  "data": [
    {
      "_symbol": "OQD_DPRC_SAMPLE::1001120412",
      "_timestamp": "1704240000000000000",
      "EXCH": "GBXLON",
      "CURRENCY": "GBP",
      "OPEN": "0.700000",
      "HIGH": "0.710166",
      "LOW": "0.693800",
      "CLOSE": "0.695100",
      "VOLUME": "90161660.000000",
      "I": "1.000000"
    },
    {
      "_symbol": "OQD_DPRC_SAMPLE::1001120412",
      "_timestamp": "1704326400000000000",
      "EXCH": "GBXLON",
      "CURRENCY": "GBP",
      "OPEN": "0.694500",
      "HIGH": "0.702300",
      "LOW": "0.690100",
      "CLOSE": "0.698200",
      "VOLUME": "75432100.000000",
      "I": "2.000000"
    }
  ],
  "metadata": {
    "callbackLabel": "OHLCV",
    "tickType": "DPRC",
    "fields": [
      {"name": "EXCH", "type": "TYPE_STRING"},
      {"name": "CURRENCY", "type": "TYPE_STRING"},
      {"name": "OPEN", "type": "TYPE_DOUBLE"},
      {"name": "HIGH", "type": "TYPE_DOUBLE"},
      {"name": "LOW", "type": "TYPE_DOUBLE"},
      {"name": "CLOSE", "type": "TYPE_DOUBLE"},
      {"name": "VOLUME", "type": "TYPE_DOUBLE"}
    ]
  }
}
```

---

### get_trade_bars

Get aggregated trade bars (time bars).

**Parameters:**
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| database | string | Yes | Database name |
| symbols | string | Yes | Pipe-separated symbols |
| startTime | string | Yes | Start time |
| endTime | string | Yes | End time |
| timezone | string | No | Timezone |
| adjust | boolean | No | Adjust for corp actions (default: true) |
| limit | number | No | Max records (default: 1000) |

**Example:**
```
Use get_trade_bars with database="LSE_SAMPLE" and symbols="VOD" and startTime="2024-01-03T08:00:00Z" and endTime="2024-01-03T09:00:00Z" and limit=10
```

**Sample Output:**
```json
{
  "queryId": "1309",
  "symbols": ["LSE_SAMPLE_BARS::VOD"],
  "data": [
    {
      "_symbol": "LSE_SAMPLE_BARS::VOD",
      "_timestamp": "1704268860000000000",
      "FIRST_TIME": "1704268806232000000",
      "FIRST": "0.698500",
      "FIRST_SIZE": "1000",
      "HIGH_TIME": "1704268850000000000",
      "HIGH": "0.699200",
      "HIGH_SIZE": "500",
      "LOW_TIME": "1704268820000000000",
      "LOW": "0.697800",
      "LOW_SIZE": "2000",
      "LAST_TIME": "1704268858000000000",
      "LAST": "0.698900",
      "LAST_SIZE": "1500",
      "VWAP": "0.698450",
      "TWAP": "0.698500",
      "VOLUME": "125000.000000",
      "TRADE_CURRENCY": "GBP",
      "TRADE_TICK_COUNT": "45"
    }
  ],
  "metadata": {
    "callbackLabel": "TRADE_BARS",
    "tickType": "TRD_1M",
    "fields": [
      {"name": "FIRST", "type": "TYPE_DOUBLE"},
      {"name": "HIGH", "type": "TYPE_DOUBLE"},
      {"name": "LOW", "type": "TYPE_DOUBLE"},
      {"name": "LAST", "type": "TYPE_DOUBLE"},
      {"name": "VWAP", "type": "TYPE_DOUBLE"},
      {"name": "VOLUME", "type": "TYPE_DOUBLE"}
    ]
  }
}
```

---

### get_quote_bars

Get aggregated quote bars.

**Parameters:**
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| database | string | Yes | Database name |
| symbols | string | Yes | Pipe-separated symbols |
| startTime | string | Yes | Start time |
| endTime | string | Yes | End time |
| timezone | string | No | Timezone |
| adjust | boolean | No | Adjust for corp actions (default: true) |
| limit | number | No | Max records (default: 1000) |

**Example:**
```
Use get_quote_bars with database="LSE_SAMPLE" and symbols="VOD" and startTime="2024-01-03T08:00:00Z" and endTime="2024-01-03T09:00:00Z"
```

---

### get_trade_day_bars

Get daily trade summary bars.

**Parameters:**
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| database | string | Yes | Database name |
| symbols | string | Yes | Pipe-separated symbols |
| startTime | string | Yes | Start time |
| endTime | string | Yes | End time |
| timezone | string | No | Timezone |
| adjust | boolean | No | Adjust for corp actions (default: true) |
| limit | number | No | Max records (default: 1000) |

**Example:**
```
Use get_trade_day_bars with database="LSE_SAMPLE" and symbols="VOD|HSBA" and startTime="2024-01-01T00:00:00Z" and endTime="2024-01-31T00:00:00Z"
```

---

## Order Book Tools

### get_book_depth

Get order book depth (Level 2 data).

**Parameters:**
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| database | string | Yes | Database name |
| symbols | string | Yes | Pipe-separated symbols |
| startTime | string | Yes | Start time |
| endTime | string | Yes | End time |
| maxLevels | number | No | Price levels (default: 5) |
| timezone | string | No | Timezone |
| limit | number | No | Max records (default: 1000) |

**Example:**
```
Use get_book_depth with database="LSE_SAMPLE" and symbols="VOD" and startTime="2024-01-03T08:00:00Z" and endTime="2024-01-03T08:01:00Z" and maxLevels=5 and limit=10
```

**Sample Output:**
```json
{
  "queryId": "584058",
  "symbols": ["LSE_SAMPLE::VOD"],
  "data": [
    {
      "_symbol": "LSE_SAMPLE::VOD",
      "_timestamp": "1704240000000000000",
      "PRICE": "71.820000",
      "UPDATE_TIME": "1704171605772000000",
      "SIZE": "50000",
      "LEVEL": "1",
      "BUY_SELL_FLAG": "1",
      "I": "1.000000"
    },
    {
      "_symbol": "LSE_SAMPLE::VOD",
      "_timestamp": "1704240000000000000",
      "PRICE": "72.000000",
      "UPDATE_TIME": "1704216600058000000",
      "SIZE": "155000",
      "LEVEL": "2",
      "BUY_SELL_FLAG": "1",
      "I": "2.000000"
    },
    {
      "_symbol": "LSE_SAMPLE::VOD",
      "_timestamp": "1704240000000000000",
      "PRICE": "69.000000",
      "UPDATE_TIME": "1704215402568000000",
      "SIZE": "6400",
      "LEVEL": "1",
      "BUY_SELL_FLAG": "0",
      "I": "6.000000"
    },
    {
      "_symbol": "LSE_SAMPLE::VOD",
      "_timestamp": "1704240000000000000",
      "PRICE": "67.200000",
      "UPDATE_TIME": "1704171605772000000",
      "SIZE": "50000",
      "LEVEL": "2",
      "BUY_SELL_FLAG": "0",
      "I": "7.000000"
    }
  ],
  "metadata": {
    "callbackLabel": "out",
    "tickType": "PRL_FULL",
    "fields": [
      {"name": "PRICE", "type": "TYPE_DOUBLE"},
      {"name": "UPDATE_TIME", "type": "TYPE_TIME_NSEC64"},
      {"name": "SIZE", "type": "TYPE_INT64"},
      {"name": "LEVEL", "type": "TYPE_INT16"},
      {"name": "BUY_SELL_FLAG", "type": "TYPE_INT8"}
    ]
  }
}
```

**BUY_SELL_FLAG Values:**
- `0` = Bid (buy order)
- `1` = Ask (sell order)

---

### get_book_depth_wide

Get order book in wide format (all levels as columns).

**Parameters:** Same as `get_book_depth`

**Example:**
```
Use get_book_depth_wide with database="LSE_SAMPLE" and symbols="HSBA" and startTime="2024-01-03T08:00:00Z" and endTime="2024-01-03T08:01:00Z" and maxLevels=5
```

**Sample Output:**
```json
{
  "queryId": "584065",
  "data": [
    {
      "_symbol": "LSE_SAMPLE::HSBA",
      "_timestamp": "1704268800000000000",
      "BID_PRICE_1": "628.50",
      "BID_SIZE_1": "1000",
      "BID_PRICE_2": "628.40",
      "BID_SIZE_2": "2500",
      "BID_PRICE_3": "628.30",
      "BID_SIZE_3": "5000",
      "ASK_PRICE_1": "628.60",
      "ASK_SIZE_1": "800",
      "ASK_PRICE_2": "628.70",
      "ASK_SIZE_2": "1500",
      "ASK_PRICE_3": "628.80",
      "ASK_SIZE_3": "3000"
    }
  ]
}
```

---

### get_book_depth_flat

Get order book in flat format (one row per level).

**Parameters:** Same as `get_book_depth`

**Example:**
```
Use get_book_depth_flat with database="LSE_SAMPLE" and symbols="VOD" and startTime="2024-01-03T08:00:00Z" and endTime="2024-01-03T08:01:00Z" and maxLevels=3
```

---

## Index & Market Data Tools

### get_index_data

Get index values.

**Parameters:**
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| database | string | Yes | Database (TDI_IDX, DJ_INDICES, SP_INDICES) |
| symbols | string | Yes | Pipe-separated index symbols |
| startTime | string | Yes | Start time |
| endTime | string | Yes | End time |
| timezone | string | No | Timezone |
| limit | number | No | Max records (default: 1000) |

**Example:**
```
Use get_index_data with database="TDI_IDX" and symbols="DJ" and startTime="2024-01-03T00:00:00Z" and endTime="2024-01-04T00:00:00Z"
```

---

### get_indicative_data

Get indicative pricing (pre-market, auctions).

**Parameters:**
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| database | string | Yes | Database name |
| symbols | string | Yes | Pipe-separated symbols |
| startTime | string | Yes | Start time |
| endTime | string | Yes | End time |
| timezone | string | No | Timezone |
| limit | number | No | Max records (default: 1000) |

**Example:**
```
Use get_indicative_data with database="LSE_SAMPLE" and symbols="VOD" and startTime="2024-01-03T07:00:00Z" and endTime="2024-01-03T08:00:00Z"
```

---

### get_market_data

Get general market data.

**Parameters:**
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| database | string | Yes | Database name |
| symbols | string | Yes | Pipe-separated symbols (can be cross-database) |
| startTime | string | Yes | Start time |
| endTime | string | Yes | End time |
| timezone | string | No | Timezone |
| limit | number | No | Max records (default: 1000) |

**Example:**
```
Use get_market_data with database="LSE_SAMPLE" and symbols="US_COMP_SAMPLE::AAPL|VOD|HSBA" and startTime="2024-01-03T00:00:00Z" and endTime="2024-01-04T00:00:00Z"
```

This queries AAPL from US_COMP_SAMPLE and VOD, HSBA from LSE_SAMPLE.

---

### get_statistics

Get statistical summary data.

**Parameters:**
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| database | string | Yes | Database name |
| symbols | string | Yes | Pipe-separated symbols |
| startTime | string | Yes | Start time |
| endTime | string | Yes | End time |
| timezone | string | No | Timezone |
| limit | number | No | Max records (default: 1000) |

**Example:**
```
Use get_statistics with database="LSE_SAMPLE" and symbols="VOD" and startTime="2024-01-03T00:00:00Z" and endTime="2024-01-04T00:00:00Z"
```

---

## Corporate Actions Tools

### get_corporate_actions

Get corporate actions (dividends, splits, etc.).

**Parameters:**
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| database | string | Yes | Database name |
| symbols | string | No | Pipe-separated symbols (empty for all) |
| dateType | string | No | PAY_DATE, EX_DATE, RECORD_DATE, ANNOUNCE_DATE |
| startTime | string | Yes | Start time |
| endTime | string | Yes | End time |
| timezone | string | No | Timezone |

**Example:**
```
Use get_corporate_actions with database="LSE_SAMPLE" and dateType="EX_DATE" and startTime="2024-01-01T00:00:00Z" and endTime="2024-03-31T00:00:00Z"
```

**Sample Output:**
```json
{
  "queryId": "584080",
  "data": [
    {
      "_symbol": "LSE_SAMPLE::VOD",
      "ACTION_TYPE": "DIVIDEND",
      "EX_DATE": "20240215",
      "PAY_DATE": "20240301",
      "RECORD_DATE": "20240216",
      "AMOUNT": "0.0225",
      "CURRENCY": "GBP",
      "FREQUENCY": "SEMI-ANNUAL"
    },
    {
      "_symbol": "LSE_SAMPLE::HSBA",
      "ACTION_TYPE": "DIVIDEND",
      "EX_DATE": "20240222",
      "PAY_DATE": "20240328",
      "AMOUNT": "0.15",
      "CURRENCY": "USD"
    }
  ]
}
```

---

### get_corporate_actions_date_types

Get available date type options.

**Parameters:** None

**Example:**
```
Use get_corporate_actions_date_types
```

**Sample Output:**
```json
{
  "data": [
    {"DATE_TYPE": "PAY_DATE", "DESCRIPTION": "Payment date"},
    {"DATE_TYPE": "EX_DATE", "DESCRIPTION": "Ex-dividend date"},
    {"DATE_TYPE": "RECORD_DATE", "DESCRIPTION": "Record date"},
    {"DATE_TYPE": "ANNOUNCE_DATE", "DESCRIPTION": "Announcement date"}
  ]
}
```

---

## Condition Code Tools

### get_condition_codes

Get trade/quote condition code definitions.

**Parameters:**
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| database | string | Yes | Database name |
| tradeType | string | Yes | Trade type field (e.g., TRADE_TYPE, COND) |

**Example:**
```
Use get_condition_codes with database="LSE" and tradeType="TRADE_TYPE"
```

---

### get_condition_fields

Get available condition field types.

**Parameters:**
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| database | string | Yes | Database name |

**Example:**
```
Use get_condition_fields with database="LSE"
```

---

## ETF Tools

### get_etf_universe

Get list of available ETFs.

**Parameters:**
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| mask | string | No | Symbol pattern filter |
| limit | number | No | Max results (default: 1000) |
| startTime | string | No | Start time |
| endTime | string | No | End time |

**Example:**
```
Use get_etf_universe with mask="SP" and limit=20
```

---

### get_etf_pcf

Get ETF Portfolio Composition File.

**Parameters:**
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| symbol | string | Yes | ETF symbol |
| startTime | string | No | Start time |
| endTime | string | No | End time |

**Example:**
```
Use get_etf_pcf with symbol="U000002TF6"
```

---

### get_etf_constituents

Get ETF constituent holdings.

**Parameters:**
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| symbol | string | Yes | ETF symbol |
| startTime | string | No | Start time |
| endTime | string | No | End time |

**Example:**
```
Use get_etf_constituents with symbol="U000002TF6"
```

---

### get_etf_basket

Get ETF creation/redemption basket.

**Parameters:**
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| symbol | string | Yes | ETF symbol |
| startTime | string | No | Start time |
| endTime | string | No | End time |

**Example:**
```
Use get_etf_basket with symbol="U000002TF6"
```

---

## Advanced Tools

### execute_otq

Execute raw OTQ queries for advanced use cases.

**Parameters:**
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| otq | string | Yes | OTQ query name |
| otqParams | string | No | Comma-separated key=value parameters |
| startTime | string | Yes | Start time |
| endTime | string | Yes | End time |
| timezone | string | No | Timezone (default: UTC) |
| response | string | No | Format: json, csv, per_tick_json |

**Example:**
```
Use execute_otq with otq="quotes.otq::data" and otqParams="DB=LSE_SAMPLE,DELIM=|,SYM_LIST=VOD,SYMBOLOGY=,ADJUST=false,FIELDS=,LIMIT=100" and startTime="2024-01-03T00:00:00Z" and endTime="2024-01-04T00:00:00Z"
```

**Common OTQ Queries:**

| Query | Description |
|-------|-------------|
| `db_list.otq` | List databases |
| `entitled_db_list.otq` | List entitled databases |
| `quotes.otq::data` | Quote data |
| `nbbo.otq::data` | NBBO data |
| `data_explorer.otq::data` | Trade data |
| `ohlcv.otq::data` | OHLCV bars |
| `trade_bars.otq::data` | Trade time bars |
| `book_depth.otq::data` | Order book |
| `sym_lookup_for_db.otq` | Symbol lookup |
| `trading_hours.otq` | Trading hours |
| `mkt_calendar.otq` | Market calendar |

---

## Error Handling

### Error Response Format

```json
{
  "error": "Error message description"
}
```

### Common Errors

| Error | Cause | Solution |
|-------|-------|----------|
| Authentication failed | Invalid credentials | Check CLIENT_ID and CLIENT_SECRET |
| Invalid date format | Malformed date string | Use ISO 8601 or YYYYMMDDHHMMSS.mmm |
| Unknown database | Database doesn't exist | Use list_databases to find valid names |
| Symbol not found | Invalid symbol | Use search_symbols to find valid symbols |
| Rate limit exceeded | Too many requests | Add delays between requests |
| Query timeout | Query too large | Reduce date range or add limit |

### Handling Errors in Responses

Check the `errors` array in responses:

```json
{
  "queryId": "584048",
  "data": [],
  "errors": [
    {
      "symbol": "INVALID_SYMBOL",
      "message": "Symbol not found in database"
    }
  ]
}
```

---

## Best Practices

### 1. Use Sample Databases for Testing

Always test with sample databases first:
- `US_COMP_SAMPLE` - US equities sample
- `LSE_SAMPLE` - London Stock Exchange sample

### 2. Limit Query Size

Use the `limit` parameter to control response size:
```
Use get_trades with ... and limit=100
```

### 3. Use Appropriate Time Ranges

- Tick data: Query minutes to hours
- Daily bars: Query days to months
- Reference data: Any reasonable range

### 4. Handle Timestamps Correctly

Convert nanosecond timestamps:
```javascript
const timestampNs = "1704240000000000000";
const date = new Date(Number(timestampNs) / 1000000);
```

### 5. Use Correct Symbology

When using alternate identifiers:
- ISIN: `ISN`
- CUSIP: `CUS`
- SEDOL: `SED`
- FIGI: `FGV`
- Bloomberg: `BSYM`

### 6. Check Entitlements First

Always verify data access:
```
Use list_entitled_databases to check my subscriptions
```

### 7. Use Timezones for Local Market Data

For accurate market hours alignment:
```
Use get_trades with timezone="America/New_York" for US data
Use get_trades with timezone="Europe/London" for UK data
```

---

## Support

For additional help:
- OneTick Cloud Documentation
- Open an issue in the repository
- Contact OneTick support for data questions
