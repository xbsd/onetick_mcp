# OneTick MCP Server

A comprehensive Model Context Protocol (MCP) server for accessing OneTick Cloud REST API. This server provides tools for querying financial time-series data including quotes, trades, OHLCV bars, order book depth, and market reference data from 200+ global exchanges.

## Features

- **40+ Tools** for comprehensive market data access
- **200+ Global Exchanges** supported (equities, futures, options, FX, crypto)
- **Tick-Level Data** with nanosecond precision
- **Reference Data** including symbols, trading hours, market calendars
- **Corporate Actions** data (dividends, splits, etc.)
- **ETF Data** including PCF, constituents, and baskets
- **Order Book Depth** (Level 2 data) where available
- **Automatic OAuth2 Token Management** with refresh

## Quick Start

### Installation

```bash
# Clone the repository
git clone <repository-url>
cd onetick_mcp

# Install dependencies
npm install
```

### Configuration

Set the required environment variables:

```bash
export ONETICK_CLIENT_ID="your_client_id"
export ONETICK_CLIENT_SECRET="your_client_secret"
```

Or alternatively:

```bash
export CLIENT_ID="your_client_id"
export CLIENT_SECRET="your_client_secret"
```

### Running the Server

```bash
npm start
```

### Using with Claude Desktop

Add to your Claude Desktop configuration (`~/.claude/claude_desktop_config.json`):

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

## Available Tools

### Reference Data Tools

| Tool | Description |
|------|-------------|
| `list_databases` | List all available OneTick databases with metadata |
| `list_entitled_databases` | List databases the user is entitled to access |
| `list_timezones` | List available timezones for queries |
| `list_symbologies` | List symbology types (ISIN, CUSIP, SEDOL, FIGI, Bloomberg) |
| `list_futures_products` | List TDI futures products |
| `list_field_definitions` | List field definitions and tick types |
| `get_databases_for_mic` | Get databases for a Market Identifier Code (MIC) |

### Market Hours & Calendar Tools

| Tool | Description |
|------|-------------|
| `get_trading_hours` | Get trading hours for a database/exchange |
| `get_market_calendar` | Get market calendar (trading days, holidays) |
| `get_futures_trading_hours` | Get trading hours for futures products |
| `get_futures_market_calendar` | Get market calendar for futures products |

### Symbol Discovery Tools

| Tool | Description |
|------|-------------|
| `search_symbols` | Search for symbols by name pattern |
| `get_tick_types` | Get available tick types for a database |
| `lookup_symbol` | Look up symbols using alternate identifiers |
| `get_security_types` | Get security types for a database |

### Market Data Tools

| Tool | Description |
|------|-------------|
| `get_quotes` | Get quote (bid/ask) tick data |
| `get_nbbo` | Get NBBO data for US equities |
| `get_trades` | Get trade tick data |
| `get_ohlcv` | Get OHLCV daily bars |
| `get_trade_bars` | Get aggregated trade time bars |
| `get_quote_bars` | Get aggregated quote time bars |
| `get_trade_day_bars` | Get daily trade summary bars |

### Order Book Tools

| Tool | Description |
|------|-------------|
| `get_book_depth` | Get order book depth (Level 2) |
| `get_book_depth_wide` | Get order book in wide format |
| `get_book_depth_flat` | Get order book in flat format |

### Index & Market Data Tools

| Tool | Description |
|------|-------------|
| `get_index_data` | Get index values and constituents |
| `get_indicative_data` | Get indicative pricing data |
| `get_market_data` | Get general market data |
| `get_statistics` | Get statistical summary data |

### Corporate Actions Tools

| Tool | Description |
|------|-------------|
| `get_corporate_actions` | Get dividends, splits, etc. |
| `get_corporate_actions_date_types` | Get available date type options |

### Condition Code Tools

| Tool | Description |
|------|-------------|
| `get_condition_codes` | Get trade/quote condition definitions |
| `get_condition_fields` | Get available condition field types |

### ETF Tools

| Tool | Description |
|------|-------------|
| `get_etf_universe` | Get list of available ETFs |
| `get_etf_pcf` | Get ETF Portfolio Composition File |
| `get_etf_constituents` | Get ETF constituent holdings |
| `get_etf_basket` | Get ETF creation/redemption basket |

### Advanced Tools

| Tool | Description |
|------|-------------|
| `execute_otq` | Execute raw OTQ queries for advanced users |

## Usage Examples

### Get Available Databases

```
Use the list_databases tool to see all available databases
```

### Get Quote Data

```
Use the get_quotes tool with:
- database: "US_COMP_SAMPLE"
- symbols: "AAPL|MSFT|GOOGL"
- startTime: "2024-01-03T09:30:00Z"
- endTime: "2024-01-03T10:00:00Z"
- timezone: "America/New_York"
- limit: 100
```

### Get Trade Data

```
Use the get_trades tool with:
- database: "US_COMP_SAMPLE"
- symbols: "AAPL"
- startTime: "2024-01-03T09:30:00Z"
- endTime: "2024-01-03T16:00:00Z"
- limit: 1000
```

### Get OHLCV Daily Bars

```
Use the get_ohlcv tool with:
- database: "LSE_SAMPLE"
- symbol: "VOD"
- startTime: "2024-01-01T00:00:00Z"
- endTime: "2024-03-31T00:00:00Z"
```

### Get Order Book Depth

```
Use the get_book_depth tool with:
- database: "LSE_SAMPLE"
- symbols: "VOD"
- startTime: "2024-01-03T08:00:00Z"
- endTime: "2024-01-03T09:00:00Z"
- maxLevels: 5
```

### Search for Symbols

```
Use the search_symbols tool with:
- database: "US_COMP_SAMPLE"
- mask: "A"
- limit: 50
```

### Look Up Symbol by ISIN

```
Use the lookup_symbol tool with:
- database: "US_COMP"
- symbols: "US0378331005|GB0001500809"
- symbology: "ISN"
```

## Supported Databases

The OneTick Cloud provides access to 200+ databases covering:

### Americas
- **US**: NYSE, NASDAQ, BATS, IEX, US Options (OPRA), OTC Markets
- **Canada**: TSX, TSX Venture, Alpha, NEO, CSE
- **Brazil**: B3 Equities, B3 Derivatives
- **Mexico**: BMV, BIVA
- **Chile**: Santiago Stock Exchange
- **Colombia**: Colombia Stock Exchange
- **Peru**: Lima Stock Exchange

### Europe
- **UK**: LSE, Turquoise, Aquis, CBOE Europe
- **Germany**: Xetra, Frankfurt, Regional Exchanges
- **France/NL/BE/PT**: Euronext
- **Nordic**: Nasdaq Nordic (Stockholm, Copenhagen, Helsinki, Iceland)
- **Switzerland**: SIX Swiss Exchange
- **Italy**: Borsa Italiana (Euronext Milan)
- **Spain**: Madrid Stock Exchange (BME)
- And 20+ more European markets

### Asia-Pacific
- **Japan**: Tokyo Stock Exchange, Osaka Exchange, Japannext
- **China**: Shanghai, Shenzhen Stock Exchanges
- **Hong Kong**: HKSE, HKFE
- **Australia**: ASX, Cboe Australia
- **Singapore**: SGX
- **Korea**: Korea Exchange (KOSPI, KOSDAQ)
- **India**: NSE, BSE
- And 15+ more APAC markets

### Middle East & Africa
- **Saudi Arabia**: Tadawul
- **UAE**: Abu Dhabi, Dubai, Nasdaq Dubai
- **Israel**: Tel Aviv Stock Exchange
- **South Africa**: JSE
- **Egypt**: Egyptian Exchange
- And more

### Derivatives
- **CME Group**: CME, CBOT, NYMEX, COMEX
- **ICE**: ICE US, ICE Europe, ICE Endex
- **Eurex**: European Derivatives
- **LME**: London Metal Exchange
- And many more

### Crypto
- Binance, Coinbase, OKX, Bybit, Gate.io, Bitfinex

## Date/Time Formats

The server accepts dates in two formats:

1. **ISO 8601**: `2024-01-03T09:30:00Z`
2. **OneTick Format**: `20240103093000.000` (YYYYMMDDHHMMSS.mmm)

## Timezone Options

Common timezone values:
- `UTC` - Coordinated Universal Time
- `America/New_York` - US Eastern
- `America/Chicago` - US Central
- `Europe/London` - UK
- `Europe/Paris` - Central European
- `Asia/Tokyo` - Japan
- `Asia/Hong_Kong` - Hong Kong
- `Asia/Singapore` - Singapore

Use `list_timezones` to get the complete list.

## Symbology Types

Supported symbology codes for `lookup_symbol`:

| Code | Description |
|------|-------------|
| `ISN` | ISIN |
| `CUS` | CUSIP |
| `SED` | SEDOL |
| `FGV` | FIGI |
| `BSYM` | Bloomberg Symbol |
| `BTKR` | Bloomberg Ticker |
| `CTA` | CTA Code |
| `DTKR` | Database Ticker |
| `OID` | OneTick Symbol ID |
| `OTKR` | OneTick Ticker |
| `TAQ` | TAQ Symbol |
| `TKR` | Ticker |

Use `list_symbologies` to see all available options.

## Response Format

All tools return data in JSON format with the following structure:

```json
{
  "queryId": "12345",
  "symbols": ["DB::SYMBOL"],
  "data": [
    {
      "_symbol": "DB::SYMBOL",
      "_timestamp": "1704240000000000000",
      "FIELD1": "value1",
      "FIELD2": "value2"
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

Timestamps are in nanoseconds since Unix epoch.

## Error Handling

Errors are returned in the following format:

```json
{
  "error": "Error message description"
}
```

Common errors:
- Authentication failures (invalid credentials)
- Invalid date formats
- Unknown databases or symbols
- Rate limiting
- Query timeouts

## Environment Variables

| Variable | Description | Required |
|----------|-------------|----------|
| `ONETICK_CLIENT_ID` | OAuth2 Client ID | Yes* |
| `ONETICK_CLIENT_SECRET` | OAuth2 Client Secret | Yes* |
| `CLIENT_ID` | Alternative Client ID name | Yes* |
| `CLIENT_SECRET` | Alternative Client Secret name | Yes* |

*Either `ONETICK_*` or standard `CLIENT_*` variables must be set.

## Security Notes

- Never commit credentials to version control
- Use environment variables or secure secret management
- The server automatically refreshes OAuth2 tokens
- Tokens expire after 5 minutes and are refreshed automatically

## License

MIT License

## Support

For issues and questions:
- OneTick Cloud documentation and support
- Open an issue in this repository
