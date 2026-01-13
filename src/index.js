#!/usr/bin/env node

/**
 * OneTick MCP Server
 *
 * A Model Context Protocol (MCP) server providing access to OneTick Cloud REST API
 * for financial time-series data including quotes, trades, OHLCV bars, order book depth,
 * and market reference data.
 *
 * Environment Variables Required:
 *   ONETICK_CLIENT_ID     - OAuth2 client ID for OneTick Cloud
 *   ONETICK_CLIENT_SECRET - OAuth2 client secret for OneTick Cloud
 *
 * Optional Environment Variables:
 *   CLIENT_ID     - Alternative name for ONETICK_CLIENT_ID
 *   CLIENT_SECRET - Alternative name for ONETICK_CLIENT_SECRET
 */

import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { OneTickClient } from './onetick-client.js';

// ============================================================
// Configuration
// ============================================================

const CLIENT_ID = process.env.ONETICK_CLIENT_ID || process.env.CLIENT_ID;
const CLIENT_SECRET = process.env.ONETICK_CLIENT_SECRET || process.env.CLIENT_SECRET;

if (!CLIENT_ID || !CLIENT_SECRET) {
  console.error('Error: ONETICK_CLIENT_ID and ONETICK_CLIENT_SECRET environment variables are required.');
  console.error('Alternatively, set CLIENT_ID and CLIENT_SECRET.');
  process.exit(1);
}

// ============================================================
// Helper Functions
// ============================================================

/**
 * Format date to OneTick format: YYYYMMDDHHMMSS.mmm
 */
function formatDate(dateStr) {
  // If already in correct format, return as-is
  if (/^\d{14}\.\d{3}$/.test(dateStr)) {
    return dateStr;
  }

  // Try to parse ISO date
  const date = new Date(dateStr);
  if (isNaN(date.getTime())) {
    throw new Error(`Invalid date format: ${dateStr}. Use ISO 8601 format (e.g., 2024-01-03T00:00:00Z) or YYYYMMDDHHMMSS.mmm`);
  }

  const year = date.getUTCFullYear();
  const month = String(date.getUTCMonth() + 1).padStart(2, '0');
  const day = String(date.getUTCDate()).padStart(2, '0');
  const hours = String(date.getUTCHours()).padStart(2, '0');
  const minutes = String(date.getUTCMinutes()).padStart(2, '0');
  const seconds = String(date.getUTCSeconds()).padStart(2, '0');
  const ms = String(date.getUTCMilliseconds()).padStart(3, '0');

  return `${year}${month}${day}${hours}${minutes}${seconds}.${ms}`;
}

/**
 * Get default date range (yesterday to today)
 */
function getDefaultDateRange() {
  const now = new Date();
  const yesterday = new Date(now);
  yesterday.setDate(yesterday.getDate() - 1);

  return {
    startTime: formatDate(yesterday.toISOString()),
    endTime: formatDate(now.toISOString()),
  };
}

/**
 * Format the response for MCP
 */
function formatResponse(result) {
  return {
    content: [
      {
        type: 'text',
        text: JSON.stringify(result, null, 2),
      },
    ],
  };
}

/**
 * Handle tool errors
 */
function handleError(error) {
  return {
    content: [
      {
        type: 'text',
        text: JSON.stringify({ error: error.message }, null, 2),
      },
    ],
    isError: true,
  };
}

// ============================================================
// MCP Server Setup
// ============================================================

const server = new McpServer({
  name: 'onetick-mcp-server',
  version: '1.0.0',
});

const client = new OneTickClient(CLIENT_ID, CLIENT_SECRET);

// ============================================================
// Tool Definitions - Reference Data
// ============================================================

server.tool(
  'list_databases',
  'List all available OneTick databases with their metadata including exchange, country, asset types, and data availability.',
  {
    type: 'object',
    properties: {
      startTime: {
        type: 'string',
        description: 'Start time in ISO 8601 format (e.g., 2024-01-03T00:00:00Z) or YYYYMMDDHHMMSS.mmm. Defaults to yesterday.',
      },
      endTime: {
        type: 'string',
        description: 'End time in ISO 8601 format (e.g., 2024-01-04T00:00:00Z) or YYYYMMDDHHMMSS.mmm. Defaults to today.',
      },
    },
  },
  async (args) => {
    try {
      const defaults = getDefaultDateRange();
      const startTime = args.startTime ? formatDate(args.startTime) : defaults.startTime;
      const endTime = args.endTime ? formatDate(args.endTime) : defaults.endTime;
      const result = await client.listDatabases(startTime, endTime);
      return formatResponse(result);
    } catch (error) {
      return handleError(error);
    }
  }
);

server.tool(
  'list_entitled_databases',
  'List databases the user is entitled to access based on their subscription.',
  {
    type: 'object',
    properties: {
      startTime: {
        type: 'string',
        description: 'Start time in ISO 8601 format or YYYYMMDDHHMMSS.mmm. Defaults to yesterday.',
      },
      endTime: {
        type: 'string',
        description: 'End time in ISO 8601 format or YYYYMMDDHHMMSS.mmm. Defaults to today.',
      },
    },
  },
  async (args) => {
    try {
      const defaults = getDefaultDateRange();
      const startTime = args.startTime ? formatDate(args.startTime) : defaults.startTime;
      const endTime = args.endTime ? formatDate(args.endTime) : defaults.endTime;
      const result = await client.listEntitledDatabases(startTime, endTime);
      return formatResponse(result);
    } catch (error) {
      return handleError(error);
    }
  }
);

server.tool(
  'list_timezones',
  'List all available timezones that can be used for queries.',
  {
    type: 'object',
    properties: {},
  },
  async (args) => {
    try {
      const defaults = getDefaultDateRange();
      const result = await client.listTimezones(defaults.startTime, defaults.endTime);
      return formatResponse(result);
    } catch (error) {
      return handleError(error);
    }
  }
);

server.tool(
  'list_symbologies',
  'List all available symbology types (e.g., ISIN, CUSIP, Bloomberg, SEDOL, FIGI).',
  {
    type: 'object',
    properties: {},
  },
  async (args) => {
    try {
      const defaults = getDefaultDateRange();
      const result = await client.listSymbologies(defaults.startTime, defaults.endTime);
      return formatResponse(result);
    } catch (error) {
      return handleError(error);
    }
  }
);

server.tool(
  'list_futures_products',
  'List all TDI futures products with their descriptions, sectors, and exchanges.',
  {
    type: 'object',
    properties: {},
  },
  async (args) => {
    try {
      const defaults = getDefaultDateRange();
      const result = await client.listFuturesProducts(defaults.startTime, defaults.endTime);
      return formatResponse(result);
    } catch (error) {
      return handleError(error);
    }
  }
);

server.tool(
  'list_field_definitions',
  'List all available field definitions with their tick types and descriptions.',
  {
    type: 'object',
    properties: {},
  },
  async (args) => {
    try {
      const defaults = getDefaultDateRange();
      const result = await client.getFieldListing(defaults.startTime, defaults.endTime);
      return formatResponse(result);
    } catch (error) {
      return handleError(error);
    }
  }
);

server.tool(
  'get_databases_for_mic',
  'Get all databases associated with a specific Market Identifier Code (MIC).',
  {
    type: 'object',
    properties: {
      mic: {
        type: 'string',
        description: 'Market Identifier Code (e.g., XLON, XNYS, XNAS)',
      },
    },
    required: ['mic'],
  },
  async (args) => {
    try {
      const defaults = getDefaultDateRange();
      const result = await client.getDatabasesForMic(args.mic, defaults.startTime, defaults.endTime);
      return formatResponse(result);
    } catch (error) {
      return handleError(error);
    }
  }
);

// ============================================================
// Tool Definitions - Market Hours & Calendar
// ============================================================

server.tool(
  'get_trading_hours',
  'Get trading hours for a specific database/exchange.',
  {
    type: 'object',
    properties: {
      database: {
        type: 'string',
        description: 'Database name (e.g., LSE, NYSE_TAQ, US_COMP)',
      },
      startTime: {
        type: 'string',
        description: 'Start time in ISO 8601 format or YYYYMMDDHHMMSS.mmm',
      },
      endTime: {
        type: 'string',
        description: 'End time in ISO 8601 format or YYYYMMDDHHMMSS.mmm',
      },
    },
    required: ['database'],
  },
  async (args) => {
    try {
      const defaults = getDefaultDateRange();
      const startTime = args.startTime ? formatDate(args.startTime) : defaults.startTime;
      const endTime = args.endTime ? formatDate(args.endTime) : defaults.endTime;
      const result = await client.getTradingHours(args.database, startTime, endTime);
      return formatResponse(result);
    } catch (error) {
      return handleError(error);
    }
  }
);

server.tool(
  'get_market_calendar',
  'Get market calendar (trading days, holidays) for a specific database/exchange.',
  {
    type: 'object',
    properties: {
      database: {
        type: 'string',
        description: 'Database name (e.g., LSE, NYSE_TAQ, US_COMP)',
      },
      startTime: {
        type: 'string',
        description: 'Start time in ISO 8601 format or YYYYMMDDHHMMSS.mmm',
      },
      endTime: {
        type: 'string',
        description: 'End time in ISO 8601 format or YYYYMMDDHHMMSS.mmm',
      },
    },
    required: ['database'],
  },
  async (args) => {
    try {
      const defaults = getDefaultDateRange();
      const startTime = args.startTime ? formatDate(args.startTime) : defaults.startTime;
      const endTime = args.endTime ? formatDate(args.endTime) : defaults.endTime;
      const result = await client.getMarketCalendar(args.database, startTime, endTime);
      return formatResponse(result);
    } catch (error) {
      return handleError(error);
    }
  }
);

server.tool(
  'get_futures_trading_hours',
  'Get trading hours for a specific futures product.',
  {
    type: 'object',
    properties: {
      product: {
        type: 'string',
        description: 'Futures product code (e.g., CL for Crude Oil, ES for E-mini S&P 500)',
      },
      startTime: {
        type: 'string',
        description: 'Start time in ISO 8601 format or YYYYMMDDHHMMSS.mmm',
      },
      endTime: {
        type: 'string',
        description: 'End time in ISO 8601 format or YYYYMMDDHHMMSS.mmm',
      },
    },
    required: ['product'],
  },
  async (args) => {
    try {
      const defaults = getDefaultDateRange();
      const startTime = args.startTime ? formatDate(args.startTime) : defaults.startTime;
      const endTime = args.endTime ? formatDate(args.endTime) : defaults.endTime;
      const result = await client.getFuturesTradingHours(args.product, startTime, endTime);
      return formatResponse(result);
    } catch (error) {
      return handleError(error);
    }
  }
);

server.tool(
  'get_futures_market_calendar',
  'Get market calendar for a specific futures product.',
  {
    type: 'object',
    properties: {
      product: {
        type: 'string',
        description: 'Futures product code (e.g., CL for Crude Oil, ES for E-mini S&P 500)',
      },
      startTime: {
        type: 'string',
        description: 'Start time in ISO 8601 format or YYYYMMDDHHMMSS.mmm',
      },
      endTime: {
        type: 'string',
        description: 'End time in ISO 8601 format or YYYYMMDDHHMMSS.mmm',
      },
    },
    required: ['product'],
  },
  async (args) => {
    try {
      const defaults = getDefaultDateRange();
      const startTime = args.startTime ? formatDate(args.startTime) : defaults.startTime;
      const endTime = args.endTime ? formatDate(args.endTime) : defaults.endTime;
      const result = await client.getFuturesMarketCalendar(args.product, startTime, endTime);
      return formatResponse(result);
    } catch (error) {
      return handleError(error);
    }
  }
);

// ============================================================
// Tool Definitions - Symbol Discovery
// ============================================================

server.tool(
  'search_symbols',
  'Search for symbols in a database by name pattern.',
  {
    type: 'object',
    properties: {
      database: {
        type: 'string',
        description: 'Database name (e.g., US_COMP, LSE, NYSE_TAQ)',
      },
      mask: {
        type: 'string',
        description: 'Symbol pattern to search for (e.g., "A" for symbols starting with A, "AAPL" for exact match)',
      },
      limit: {
        type: 'number',
        description: 'Maximum number of symbols to return (default: 100)',
      },
    },
    required: ['database'],
  },
  async (args) => {
    try {
      const defaults = getDefaultDateRange();
      const result = await client.getSymbols(
        args.database,
        args.mask || '',
        args.limit || 100,
        defaults.startTime,
        defaults.endTime
      );
      return formatResponse(result);
    } catch (error) {
      return handleError(error);
    }
  }
);

server.tool(
  'get_tick_types',
  'Get available tick types (data types) for a database.',
  {
    type: 'object',
    properties: {
      database: {
        type: 'string',
        description: 'Database name (e.g., US_COMP, LSE, NYSE_TAQ)',
      },
    },
    required: ['database'],
  },
  async (args) => {
    try {
      const defaults = getDefaultDateRange();
      const result = await client.getTickTypes(args.database, defaults.startTime, defaults.endTime);
      return formatResponse(result);
    } catch (error) {
      return handleError(error);
    }
  }
);

server.tool(
  'lookup_symbol',
  'Look up symbols using alternate identifiers (ISIN, CUSIP, SEDOL, FIGI, Bloomberg).',
  {
    type: 'object',
    properties: {
      database: {
        type: 'string',
        description: 'Database name to search in',
      },
      symbols: {
        type: 'string',
        description: 'Pipe-separated list of symbols to look up (e.g., "US0378331005|GB0001500809")',
      },
      symbology: {
        type: 'string',
        description: 'Symbology type: ISN (ISIN), CUS (CUSIP), SED (SEDOL), FGV (FIGI), BSYM (Bloomberg)',
      },
      startTime: {
        type: 'string',
        description: 'Start time in ISO 8601 format or YYYYMMDDHHMMSS.mmm',
      },
      endTime: {
        type: 'string',
        description: 'End time in ISO 8601 format or YYYYMMDDHHMMSS.mmm',
      },
    },
    required: ['database', 'symbols', 'symbology'],
  },
  async (args) => {
    try {
      const defaults = getDefaultDateRange();
      const startTime = args.startTime ? formatDate(args.startTime) : defaults.startTime;
      const endTime = args.endTime ? formatDate(args.endTime) : defaults.endTime;
      const result = await client.lookupSymbol(args.database, args.symbols, args.symbology, { startTime, endTime });
      return formatResponse(result);
    } catch (error) {
      return handleError(error);
    }
  }
);

server.tool(
  'get_security_types',
  'Get available security types for a database.',
  {
    type: 'object',
    properties: {
      database: {
        type: 'string',
        description: 'Database name',
      },
    },
    required: ['database'],
  },
  async (args) => {
    try {
      const defaults = getDefaultDateRange();
      const result = await client.getSecurityTypes(args.database, defaults.startTime, defaults.endTime);
      return formatResponse(result);
    } catch (error) {
      return handleError(error);
    }
  }
);

// ============================================================
// Tool Definitions - Market Data
// ============================================================

server.tool(
  'get_quotes',
  'Get quote (bid/ask) tick data for symbols.',
  {
    type: 'object',
    properties: {
      database: {
        type: 'string',
        description: 'Database name (e.g., LSE_SAMPLE, US_COMP_SAMPLE)',
      },
      symbols: {
        type: 'string',
        description: 'Pipe-separated list of symbols (e.g., "VOD|HSBA" or "AAPL|MSFT")',
      },
      startTime: {
        type: 'string',
        description: 'Start time in ISO 8601 format (e.g., 2024-01-03T09:30:00Z)',
      },
      endTime: {
        type: 'string',
        description: 'End time in ISO 8601 format (e.g., 2024-01-03T16:00:00Z)',
      },
      timezone: {
        type: 'string',
        description: 'Timezone (default: UTC). Options: UTC, America/New_York, Europe/London, etc.',
      },
      symbology: {
        type: 'string',
        description: 'Symbology type if using alternate identifiers',
      },
      adjust: {
        type: 'boolean',
        description: 'Adjust for corporate actions (default: false)',
      },
      limit: {
        type: 'number',
        description: 'Maximum number of records (default: 1000)',
      },
    },
    required: ['database', 'symbols', 'startTime', 'endTime'],
  },
  async (args) => {
    try {
      const result = await client.getQuotes(args.database, args.symbols, {
        startTime: formatDate(args.startTime),
        endTime: formatDate(args.endTime),
        timezone: args.timezone,
        symbology: args.symbology,
        adjust: args.adjust ? 'true' : 'false',
        limit: args.limit,
      });
      return formatResponse(result);
    } catch (error) {
      return handleError(error);
    }
  }
);

server.tool(
  'get_nbbo',
  'Get NBBO (National Best Bid and Offer) data for US equities.',
  {
    type: 'object',
    properties: {
      database: {
        type: 'string',
        description: 'Database name (e.g., US_COMP_SAMPLE, US_COMP)',
      },
      symbols: {
        type: 'string',
        description: 'Pipe-separated list of symbols (e.g., "AAPL|MSFT|GOOGL")',
      },
      startTime: {
        type: 'string',
        description: 'Start time in ISO 8601 format',
      },
      endTime: {
        type: 'string',
        description: 'End time in ISO 8601 format',
      },
      timezone: {
        type: 'string',
        description: 'Timezone (default: UTC)',
      },
      adjust: {
        type: 'boolean',
        description: 'Adjust for corporate actions (default: false)',
      },
      limit: {
        type: 'number',
        description: 'Maximum number of records (default: 1000)',
      },
    },
    required: ['database', 'symbols', 'startTime', 'endTime'],
  },
  async (args) => {
    try {
      const result = await client.getNbbo(args.database, args.symbols, {
        startTime: formatDate(args.startTime),
        endTime: formatDate(args.endTime),
        timezone: args.timezone,
        adjust: args.adjust ? 'true' : 'false',
        limit: args.limit,
      });
      return formatResponse(result);
    } catch (error) {
      return handleError(error);
    }
  }
);

server.tool(
  'get_trades',
  'Get trade tick data for symbols.',
  {
    type: 'object',
    properties: {
      database: {
        type: 'string',
        description: 'Database name (e.g., US_COMP_SAMPLE, LSE_SAMPLE)',
      },
      symbols: {
        type: 'string',
        description: 'Pipe-separated list of symbols (e.g., "AAPL|MSFT")',
      },
      startTime: {
        type: 'string',
        description: 'Start time in ISO 8601 format',
      },
      endTime: {
        type: 'string',
        description: 'End time in ISO 8601 format',
      },
      timezone: {
        type: 'string',
        description: 'Timezone (default: UTC)',
      },
      tickType: {
        type: 'string',
        description: 'Tick type (default: TRD). Use get_tick_types to see available options.',
      },
      limit: {
        type: 'number',
        description: 'Maximum number of records (default: 1000)',
      },
    },
    required: ['database', 'symbols', 'startTime', 'endTime'],
  },
  async (args) => {
    try {
      const result = await client.getTrades(args.database, args.symbols, {
        startTime: formatDate(args.startTime),
        endTime: formatDate(args.endTime),
        timezone: args.timezone,
        tickType: args.tickType,
        limit: args.limit,
      });
      return formatResponse(result);
    } catch (error) {
      return handleError(error);
    }
  }
);

server.tool(
  'get_ohlcv',
  'Get OHLCV (Open, High, Low, Close, Volume) daily bars.',
  {
    type: 'object',
    properties: {
      database: {
        type: 'string',
        description: 'Database name (e.g., LSE_SAMPLE, US_COMP)',
      },
      symbol: {
        type: 'string',
        description: 'Symbol (e.g., VOD, AAPL)',
      },
      startTime: {
        type: 'string',
        description: 'Start time in ISO 8601 format',
      },
      endTime: {
        type: 'string',
        description: 'End time in ISO 8601 format',
      },
      timezone: {
        type: 'string',
        description: 'Timezone (default: UTC)',
      },
      limit: {
        type: 'number',
        description: 'Maximum number of records (default: 1000)',
      },
    },
    required: ['database', 'symbol', 'startTime', 'endTime'],
  },
  async (args) => {
    try {
      const result = await client.getOhlcv(args.database, args.symbol, {
        startTime: formatDate(args.startTime),
        endTime: formatDate(args.endTime),
        timezone: args.timezone,
        limit: args.limit,
      });
      return formatResponse(result);
    } catch (error) {
      return handleError(error);
    }
  }
);

server.tool(
  'get_trade_bars',
  'Get aggregated trade bars (time bars with OHLCV data from trades).',
  {
    type: 'object',
    properties: {
      database: {
        type: 'string',
        description: 'Database name',
      },
      symbols: {
        type: 'string',
        description: 'Pipe-separated list of symbols',
      },
      startTime: {
        type: 'string',
        description: 'Start time in ISO 8601 format',
      },
      endTime: {
        type: 'string',
        description: 'End time in ISO 8601 format',
      },
      timezone: {
        type: 'string',
        description: 'Timezone (default: UTC)',
      },
      adjust: {
        type: 'boolean',
        description: 'Adjust for corporate actions (default: true)',
      },
      limit: {
        type: 'number',
        description: 'Maximum number of records (default: 1000)',
      },
    },
    required: ['database', 'symbols', 'startTime', 'endTime'],
  },
  async (args) => {
    try {
      const result = await client.getTradeBars(args.database, args.symbols, {
        startTime: formatDate(args.startTime),
        endTime: formatDate(args.endTime),
        timezone: args.timezone,
        adjust: args.adjust !== false ? 'true' : 'false',
        limit: args.limit,
      });
      return formatResponse(result);
    } catch (error) {
      return handleError(error);
    }
  }
);

server.tool(
  'get_quote_bars',
  'Get aggregated quote bars (time bars with bid/ask summary data).',
  {
    type: 'object',
    properties: {
      database: {
        type: 'string',
        description: 'Database name',
      },
      symbols: {
        type: 'string',
        description: 'Pipe-separated list of symbols',
      },
      startTime: {
        type: 'string',
        description: 'Start time in ISO 8601 format',
      },
      endTime: {
        type: 'string',
        description: 'End time in ISO 8601 format',
      },
      timezone: {
        type: 'string',
        description: 'Timezone (default: UTC)',
      },
      adjust: {
        type: 'boolean',
        description: 'Adjust for corporate actions (default: true)',
      },
      limit: {
        type: 'number',
        description: 'Maximum number of records (default: 1000)',
      },
    },
    required: ['database', 'symbols', 'startTime', 'endTime'],
  },
  async (args) => {
    try {
      const result = await client.getQuoteBars(args.database, args.symbols, {
        startTime: formatDate(args.startTime),
        endTime: formatDate(args.endTime),
        timezone: args.timezone,
        adjust: args.adjust !== false ? 'true' : 'false',
        limit: args.limit,
      });
      return formatResponse(result);
    } catch (error) {
      return handleError(error);
    }
  }
);

server.tool(
  'get_trade_day_bars',
  'Get daily trade summary bars.',
  {
    type: 'object',
    properties: {
      database: {
        type: 'string',
        description: 'Database name',
      },
      symbols: {
        type: 'string',
        description: 'Pipe-separated list of symbols',
      },
      startTime: {
        type: 'string',
        description: 'Start time in ISO 8601 format',
      },
      endTime: {
        type: 'string',
        description: 'End time in ISO 8601 format',
      },
      timezone: {
        type: 'string',
        description: 'Timezone (default: UTC)',
      },
      adjust: {
        type: 'boolean',
        description: 'Adjust for corporate actions (default: true)',
      },
      limit: {
        type: 'number',
        description: 'Maximum number of records (default: 1000)',
      },
    },
    required: ['database', 'symbols', 'startTime', 'endTime'],
  },
  async (args) => {
    try {
      const result = await client.getTradeDayBars(args.database, args.symbols, {
        startTime: formatDate(args.startTime),
        endTime: formatDate(args.endTime),
        timezone: args.timezone,
        adjust: args.adjust !== false ? 'true' : 'false',
        limit: args.limit,
      });
      return formatResponse(result);
    } catch (error) {
      return handleError(error);
    }
  }
);

// ============================================================
// Tool Definitions - Order Book Data
// ============================================================

server.tool(
  'get_book_depth',
  'Get order book depth data (Level 2 data).',
  {
    type: 'object',
    properties: {
      database: {
        type: 'string',
        description: 'Database name',
      },
      symbols: {
        type: 'string',
        description: 'Pipe-separated list of symbols',
      },
      startTime: {
        type: 'string',
        description: 'Start time in ISO 8601 format',
      },
      endTime: {
        type: 'string',
        description: 'End time in ISO 8601 format',
      },
      maxLevels: {
        type: 'number',
        description: 'Maximum number of price levels (default: 5)',
      },
      timezone: {
        type: 'string',
        description: 'Timezone (default: UTC)',
      },
      limit: {
        type: 'number',
        description: 'Maximum number of records (default: 1000)',
      },
    },
    required: ['database', 'symbols', 'startTime', 'endTime'],
  },
  async (args) => {
    try {
      const result = await client.getBookDepth(args.database, args.symbols, {
        startTime: formatDate(args.startTime),
        endTime: formatDate(args.endTime),
        maxLevels: args.maxLevels,
        timezone: args.timezone,
        limit: args.limit,
      });
      return formatResponse(result);
    } catch (error) {
      return handleError(error);
    }
  }
);

server.tool(
  'get_book_depth_wide',
  'Get order book depth in wide format (all levels as columns).',
  {
    type: 'object',
    properties: {
      database: {
        type: 'string',
        description: 'Database name',
      },
      symbols: {
        type: 'string',
        description: 'Pipe-separated list of symbols',
      },
      startTime: {
        type: 'string',
        description: 'Start time in ISO 8601 format',
      },
      endTime: {
        type: 'string',
        description: 'End time in ISO 8601 format',
      },
      maxLevels: {
        type: 'number',
        description: 'Maximum number of price levels (default: 5)',
      },
      timezone: {
        type: 'string',
        description: 'Timezone (default: UTC)',
      },
      limit: {
        type: 'number',
        description: 'Maximum number of records (default: 1000)',
      },
    },
    required: ['database', 'symbols', 'startTime', 'endTime'],
  },
  async (args) => {
    try {
      const result = await client.getBookDepthWide(args.database, args.symbols, {
        startTime: formatDate(args.startTime),
        endTime: formatDate(args.endTime),
        maxLevels: args.maxLevels,
        timezone: args.timezone,
        limit: args.limit,
      });
      return formatResponse(result);
    } catch (error) {
      return handleError(error);
    }
  }
);

server.tool(
  'get_book_depth_flat',
  'Get order book depth in flat format (one row per level).',
  {
    type: 'object',
    properties: {
      database: {
        type: 'string',
        description: 'Database name',
      },
      symbols: {
        type: 'string',
        description: 'Pipe-separated list of symbols',
      },
      startTime: {
        type: 'string',
        description: 'Start time in ISO 8601 format',
      },
      endTime: {
        type: 'string',
        description: 'End time in ISO 8601 format',
      },
      maxLevels: {
        type: 'number',
        description: 'Maximum number of price levels (default: 5)',
      },
      timezone: {
        type: 'string',
        description: 'Timezone (default: UTC)',
      },
      limit: {
        type: 'number',
        description: 'Maximum number of records (default: 1000)',
      },
    },
    required: ['database', 'symbols', 'startTime', 'endTime'],
  },
  async (args) => {
    try {
      const result = await client.getBookDepthFlat(args.database, args.symbols, {
        startTime: formatDate(args.startTime),
        endTime: formatDate(args.endTime),
        maxLevels: args.maxLevels,
        timezone: args.timezone,
        limit: args.limit,
      });
      return formatResponse(result);
    } catch (error) {
      return handleError(error);
    }
  }
);

// ============================================================
// Tool Definitions - Index & Market Data
// ============================================================

server.tool(
  'get_index_data',
  'Get index values and constituents data.',
  {
    type: 'object',
    properties: {
      database: {
        type: 'string',
        description: 'Database name (e.g., TDI_IDX, DJ_INDICES, SP_INDICES)',
      },
      symbols: {
        type: 'string',
        description: 'Pipe-separated list of index symbols (e.g., "DJ|SPX")',
      },
      startTime: {
        type: 'string',
        description: 'Start time in ISO 8601 format',
      },
      endTime: {
        type: 'string',
        description: 'End time in ISO 8601 format',
      },
      timezone: {
        type: 'string',
        description: 'Timezone (default: UTC)',
      },
      limit: {
        type: 'number',
        description: 'Maximum number of records (default: 1000)',
      },
    },
    required: ['database', 'symbols', 'startTime', 'endTime'],
  },
  async (args) => {
    try {
      const result = await client.getIndex(args.database, args.symbols, {
        startTime: formatDate(args.startTime),
        endTime: formatDate(args.endTime),
        timezone: args.timezone,
        limit: args.limit,
      });
      return formatResponse(result);
    } catch (error) {
      return handleError(error);
    }
  }
);

server.tool(
  'get_indicative_data',
  'Get indicative pricing data (pre-market, auction prices, etc.).',
  {
    type: 'object',
    properties: {
      database: {
        type: 'string',
        description: 'Database name',
      },
      symbols: {
        type: 'string',
        description: 'Pipe-separated list of symbols',
      },
      startTime: {
        type: 'string',
        description: 'Start time in ISO 8601 format',
      },
      endTime: {
        type: 'string',
        description: 'End time in ISO 8601 format',
      },
      timezone: {
        type: 'string',
        description: 'Timezone (default: UTC)',
      },
      limit: {
        type: 'number',
        description: 'Maximum number of records (default: 1000)',
      },
    },
    required: ['database', 'symbols', 'startTime', 'endTime'],
  },
  async (args) => {
    try {
      const result = await client.getIndicative(args.database, args.symbols, {
        startTime: formatDate(args.startTime),
        endTime: formatDate(args.endTime),
        timezone: args.timezone,
        limit: args.limit,
      });
      return formatResponse(result);
    } catch (error) {
      return handleError(error);
    }
  }
);

server.tool(
  'get_market_data',
  'Get general market data for symbols.',
  {
    type: 'object',
    properties: {
      database: {
        type: 'string',
        description: 'Database name',
      },
      symbols: {
        type: 'string',
        description: 'Pipe-separated list of symbols (can include cross-database like "US_COMP_SAMPLE::AAPL|LSE_SAMPLE::VOD")',
      },
      startTime: {
        type: 'string',
        description: 'Start time in ISO 8601 format',
      },
      endTime: {
        type: 'string',
        description: 'End time in ISO 8601 format',
      },
      timezone: {
        type: 'string',
        description: 'Timezone (default: UTC)',
      },
      limit: {
        type: 'number',
        description: 'Maximum number of records (default: 1000)',
      },
    },
    required: ['database', 'symbols', 'startTime', 'endTime'],
  },
  async (args) => {
    try {
      const result = await client.getMarketData(args.database, args.symbols, {
        startTime: formatDate(args.startTime),
        endTime: formatDate(args.endTime),
        timezone: args.timezone,
        limit: args.limit,
      });
      return formatResponse(result);
    } catch (error) {
      return handleError(error);
    }
  }
);

server.tool(
  'get_statistics',
  'Get statistical summary data for symbols.',
  {
    type: 'object',
    properties: {
      database: {
        type: 'string',
        description: 'Database name',
      },
      symbols: {
        type: 'string',
        description: 'Pipe-separated list of symbols',
      },
      startTime: {
        type: 'string',
        description: 'Start time in ISO 8601 format',
      },
      endTime: {
        type: 'string',
        description: 'End time in ISO 8601 format',
      },
      timezone: {
        type: 'string',
        description: 'Timezone (default: UTC)',
      },
      limit: {
        type: 'number',
        description: 'Maximum number of records (default: 1000)',
      },
    },
    required: ['database', 'symbols', 'startTime', 'endTime'],
  },
  async (args) => {
    try {
      const result = await client.getStats(args.database, args.symbols, {
        startTime: formatDate(args.startTime),
        endTime: formatDate(args.endTime),
        timezone: args.timezone,
        limit: args.limit,
      });
      return formatResponse(result);
    } catch (error) {
      return handleError(error);
    }
  }
);

// ============================================================
// Tool Definitions - Corporate Actions
// ============================================================

server.tool(
  'get_corporate_actions',
  'Get corporate actions (dividends, splits, etc.) for symbols.',
  {
    type: 'object',
    properties: {
      database: {
        type: 'string',
        description: 'Database name',
      },
      symbols: {
        type: 'string',
        description: 'Pipe-separated list of symbols (optional, empty for all)',
      },
      dateType: {
        type: 'string',
        description: 'Date type filter: PAY_DATE, EX_DATE, RECORD_DATE, ANNOUNCE_DATE (default: PAY_DATE)',
      },
      startTime: {
        type: 'string',
        description: 'Start time in ISO 8601 format',
      },
      endTime: {
        type: 'string',
        description: 'End time in ISO 8601 format',
      },
      timezone: {
        type: 'string',
        description: 'Timezone (default: UTC)',
      },
    },
    required: ['database', 'startTime', 'endTime'],
  },
  async (args) => {
    try {
      const result = await client.getCorporateActions(args.database, args.symbols, {
        dateType: args.dateType,
        startTime: formatDate(args.startTime),
        endTime: formatDate(args.endTime),
        timezone: args.timezone,
      });
      return formatResponse(result);
    } catch (error) {
      return handleError(error);
    }
  }
);

server.tool(
  'get_corporate_actions_date_types',
  'Get available date type options for corporate actions queries.',
  {
    type: 'object',
    properties: {},
  },
  async (args) => {
    try {
      const defaults = getDefaultDateRange();
      const result = await client.getCorporateActionsDateTypes(defaults.startTime, defaults.endTime);
      return formatResponse(result);
    } catch (error) {
      return handleError(error);
    }
  }
);

// ============================================================
// Tool Definitions - Trade/Quote Conditions
// ============================================================

server.tool(
  'get_condition_codes',
  'Get trade/quote condition code definitions for a database.',
  {
    type: 'object',
    properties: {
      database: {
        type: 'string',
        description: 'Database name (e.g., LSE, NYSE_TAQ)',
      },
      tradeType: {
        type: 'string',
        description: 'Trade type field (e.g., TRADE_TYPE, COND)',
      },
    },
    required: ['database', 'tradeType'],
  },
  async (args) => {
    try {
      const defaults = getDefaultDateRange();
      const result = await client.getConditionList(args.database, args.tradeType, defaults.startTime, defaults.endTime);
      return formatResponse(result);
    } catch (error) {
      return handleError(error);
    }
  }
);

server.tool(
  'get_condition_fields',
  'Get available condition field types for a database.',
  {
    type: 'object',
    properties: {
      database: {
        type: 'string',
        description: 'Database name',
      },
    },
    required: ['database'],
  },
  async (args) => {
    try {
      const defaults = getDefaultDateRange();
      const result = await client.getConditionFieldList(args.database, defaults.startTime, defaults.endTime);
      return formatResponse(result);
    } catch (error) {
      return handleError(error);
    }
  }
);

// ============================================================
// Tool Definitions - ETF Data
// ============================================================

server.tool(
  'get_etf_universe',
  'Get list of available ETFs.',
  {
    type: 'object',
    properties: {
      mask: {
        type: 'string',
        description: 'Symbol pattern to filter ETFs',
      },
      limit: {
        type: 'number',
        description: 'Maximum number of results (default: 1000)',
      },
      startTime: {
        type: 'string',
        description: 'Start time in ISO 8601 format',
      },
      endTime: {
        type: 'string',
        description: 'End time in ISO 8601 format',
      },
    },
  },
  async (args) => {
    try {
      const defaults = getDefaultDateRange();
      const result = await client.getEtfUniverse({
        mask: args.mask,
        limit: args.limit,
        startTime: args.startTime ? formatDate(args.startTime) : defaults.startTime,
        endTime: args.endTime ? formatDate(args.endTime) : defaults.endTime,
      });
      return formatResponse(result);
    } catch (error) {
      return handleError(error);
    }
  }
);

server.tool(
  'get_etf_pcf',
  'Get ETF Portfolio Composition File (PCF) data.',
  {
    type: 'object',
    properties: {
      symbol: {
        type: 'string',
        description: 'ETF symbol',
      },
      startTime: {
        type: 'string',
        description: 'Start time in ISO 8601 format',
      },
      endTime: {
        type: 'string',
        description: 'End time in ISO 8601 format',
      },
    },
    required: ['symbol'],
  },
  async (args) => {
    try {
      const defaults = getDefaultDateRange();
      const result = await client.getEtfPcf(args.symbol, {
        startTime: args.startTime ? formatDate(args.startTime) : defaults.startTime,
        endTime: args.endTime ? formatDate(args.endTime) : defaults.endTime,
      });
      return formatResponse(result);
    } catch (error) {
      return handleError(error);
    }
  }
);

server.tool(
  'get_etf_constituents',
  'Get ETF constituent holdings.',
  {
    type: 'object',
    properties: {
      symbol: {
        type: 'string',
        description: 'ETF symbol',
      },
      startTime: {
        type: 'string',
        description: 'Start time in ISO 8601 format',
      },
      endTime: {
        type: 'string',
        description: 'End time in ISO 8601 format',
      },
    },
    required: ['symbol'],
  },
  async (args) => {
    try {
      const defaults = getDefaultDateRange();
      const result = await client.getEtfConstituents(args.symbol, {
        startTime: args.startTime ? formatDate(args.startTime) : defaults.startTime,
        endTime: args.endTime ? formatDate(args.endTime) : defaults.endTime,
      });
      return formatResponse(result);
    } catch (error) {
      return handleError(error);
    }
  }
);

server.tool(
  'get_etf_basket',
  'Get ETF creation/redemption basket.',
  {
    type: 'object',
    properties: {
      symbol: {
        type: 'string',
        description: 'ETF symbol',
      },
      startTime: {
        type: 'string',
        description: 'Start time in ISO 8601 format',
      },
      endTime: {
        type: 'string',
        description: 'End time in ISO 8601 format',
      },
    },
    required: ['symbol'],
  },
  async (args) => {
    try {
      const defaults = getDefaultDateRange();
      const result = await client.getEtfBasket(args.symbol, {
        startTime: args.startTime ? formatDate(args.startTime) : defaults.startTime,
        endTime: args.endTime ? formatDate(args.endTime) : defaults.endTime,
      });
      return formatResponse(result);
    } catch (error) {
      return handleError(error);
    }
  }
);

// ============================================================
// Tool Definitions - Raw Query
// ============================================================

server.tool(
  'execute_otq',
  'Execute a raw OTQ (OneTick Query) for advanced users. Use this for custom queries not covered by other tools.',
  {
    type: 'object',
    properties: {
      otq: {
        type: 'string',
        description: 'OTQ query name (e.g., "quotes.otq::data", "db_list.otq")',
      },
      otqParams: {
        type: 'string',
        description: 'OTQ parameters as comma-separated key=value pairs (e.g., "DB=US_COMP,SYM_LIST=AAPL,LIMIT=100")',
      },
      startTime: {
        type: 'string',
        description: 'Start time in ISO 8601 format',
      },
      endTime: {
        type: 'string',
        description: 'End time in ISO 8601 format',
      },
      timezone: {
        type: 'string',
        description: 'Timezone (default: UTC)',
      },
      response: {
        type: 'string',
        description: 'Response format: json, csv, per_tick_json (default: json)',
      },
    },
    required: ['otq', 'startTime', 'endTime'],
  },
  async (args) => {
    try {
      const result = await client.executeQuery({
        otq: args.otq,
        startTime: formatDate(args.startTime),
        endTime: formatDate(args.endTime),
        timezone: args.timezone,
        response: args.response,
        otqParams: args.otqParams || '=',
      });
      return formatResponse(result);
    } catch (error) {
      return handleError(error);
    }
  }
);

// ============================================================
// Start Server
// ============================================================

async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error('OneTick MCP Server started successfully');
}

main().catch((error) => {
  console.error('Failed to start OneTick MCP Server:', error);
  process.exit(1);
});
