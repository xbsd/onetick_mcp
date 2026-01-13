/**
 * OneTick Cloud REST API Client
 *
 * This client handles authentication and API calls to the OneTick Cloud REST API.
 * It manages OAuth2 token refresh and provides methods for all supported queries.
 */

import { ProxyAgent, fetch as undiciFetch } from 'undici';

const TOKEN_URL = 'https://cloud-auth.parent.onetick.com/realms/OMD/protocol/openid-connect/token';
const API_URL = 'https://rest.cloud.onetick.com/omdwebapi/rest/';

// Get proxy from environment
const HTTPS_PROXY = process.env.https_proxy || process.env.HTTPS_PROXY;

export class OneTickClient {
  constructor(clientId, clientSecret) {
    this.clientId = clientId;
    this.clientSecret = clientSecret;
    this.accessToken = null;
    this.tokenExpiry = null;

    // Configure proxy agent if proxy is set
    this.dispatcher = HTTPS_PROXY ? new ProxyAgent(HTTPS_PROXY) : undefined;
  }

  /**
   * Internal fetch wrapper that handles proxy
   */
  async _fetch(url, options = {}) {
    if (this.dispatcher) {
      options.dispatcher = this.dispatcher;
    }
    return undiciFetch(url, options);
  }

  /**
   * Get a valid access token, refreshing if necessary
   */
  async getAccessToken() {
    // Check if we have a valid token (with 30 second buffer)
    if (this.accessToken && this.tokenExpiry && Date.now() < this.tokenExpiry - 30000) {
      return this.accessToken;
    }

    // Fetch new token
    const response = await this._fetch(TOKEN_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: `grant_type=client_credentials&client_id=${encodeURIComponent(this.clientId)}&client_secret=${encodeURIComponent(this.clientSecret)}`,
    });

    if (!response.ok) {
      const error = await response.text();
      throw new Error(`Authentication failed: ${response.status} - ${error}`);
    }

    const data = await response.json();
    this.accessToken = data.access_token;
    this.tokenExpiry = Date.now() + (data.expires_in * 1000);

    return this.accessToken;
  }

  /**
   * Execute an OTQ query against the OneTick REST API
   *
   * @param {Object} options Query options
   * @param {string} options.otq - OTQ query name (e.g., 'db_list.otq', 'quotes.otq::data')
   * @param {string} options.startTime - Start time in format YYYYMMDDHHMMSS.mmm
   * @param {string} options.endTime - End time in format YYYYMMDDHHMMSS.mmm
   * @param {string} [options.timezone='UTC'] - Timezone for the query
   * @param {string} [options.response='json'] - Response format: json, csv, per_tick_json
   * @param {string} [options.compression='none'] - Compression: none, gzip, zstd
   * @param {boolean} [options.showTimesAsNanos=true] - Show timestamps as nanoseconds
   * @param {boolean} [options.outputOnlyOneHeader=true] - Output only one header
   * @param {boolean} [options.outputTypesInHeaders=false] - Include types in headers
   * @param {boolean} [options.runningQuery=false] - Running query mode
   * @param {string} [options.otqParams='='] - OTQ parameters string
   * @returns {Promise<Object>} Parsed query results
   */
  async executeQuery(options) {
    const token = await this.getAccessToken();

    const requestBody = {
      query_type: 'otq',
      otq: options.otq,
      s: options.startTime,
      e: options.endTime,
      timezone: options.timezone || 'UTC',
      response: options.response || 'json',
      compression: options.compression || 'none',
      show_times_as_nanos: String(options.showTimesAsNanos !== false),
      output_only_one_header: String(options.outputOnlyOneHeader !== false),
      output_types_in_headers: String(options.outputTypesInHeaders === true),
      running_query: String(options.runningQuery === true),
      otq_params: options.otqParams || '=',
    };

    const response = await this._fetch(API_URL, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(requestBody),
    });

    if (!response.ok) {
      const error = await response.text();
      throw new Error(`API request failed: ${response.status} - ${error}`);
    }

    const text = await response.text();
    return this.parseResponse(text, options.response || 'json');
  }

  /**
   * Parse the OneTick response format
   */
  parseResponse(text, format) {
    if (format === 'csv') {
      return { raw: text, format: 'csv' };
    }

    // Parse NDJSON response
    const lines = text.trim().split('\n').filter(line => line.trim());
    const messages = lines.map(line => {
      try {
        return JSON.parse(line);
      } catch (e) {
        return { raw: line, parseError: true };
      }
    });

    // Extract data from PROCESS_EVENT messages
    const result = {
      queryId: null,
      symbols: [],
      data: [],
      errors: [],
      metadata: {},
    };

    let currentSymbol = null;
    let currentTickType = null;
    let fieldNames = [];
    let fieldTypes = [];

    for (const msg of messages) {
      switch (msg.MSG_TYPE) {
        case 'QUERY_BEGIN':
          result.queryId = msg.ID;
          break;
        case 'PROCESS_SYMBOL_NAME':
          currentSymbol = msg._SYMBOL_NAME;
          if (!result.symbols.includes(currentSymbol)) {
            result.symbols.push(currentSymbol);
          }
          break;
        case 'PROCESS_TICK_TYPE':
          currentTickType = msg.TICK_TYPE_SPEC;
          result.metadata.tickType = currentTickType;
          break;
        case 'PROCESS_TICK_DESCRIPTOR':
          fieldNames = msg.FIELD_NAMES || [];
          fieldTypes = msg.FIELD_TYPES || [];
          result.metadata.fields = fieldNames.map((name, i) => ({
            name,
            type: fieldTypes[i],
          }));
          break;
        case 'PROCESS_EVENT':
          // Convert columnar data to row format
          const timestamps = msg.TIMESTAMP || [];
          const rowCount = timestamps.length;

          for (let i = 0; i < rowCount; i++) {
            const row = {
              _symbol: currentSymbol,
              _timestamp: timestamps[i],
            };
            for (const field of fieldNames) {
              if (msg[field] && msg[field][i] !== undefined) {
                row[field] = msg[field][i];
              }
            }
            result.data.push(row);
          }
          break;
        case 'ERROR':
          result.errors.push({
            symbol: msg._SYMBOL_NAME,
            message: msg.MSG,
          });
          break;
        case 'PROCESS_CALLBACK_LABEL':
          result.metadata.callbackLabel = msg.CALLBACK_LABEL;
          break;
      }
    }

    return result;
  }

  // ============================================================
  // Convenience Methods for Common Queries
  // ============================================================

  /**
   * List all available databases
   */
  async listDatabases(startTime, endTime) {
    return this.executeQuery({
      otq: 'db_list.otq',
      startTime,
      endTime,
    });
  }

  /**
   * List databases the user is entitled to access
   */
  async listEntitledDatabases(startTime, endTime) {
    return this.executeQuery({
      otq: 'entitled_db_list.otq',
      startTime,
      endTime,
    });
  }

  /**
   * List available timezones
   */
  async listTimezones(startTime, endTime) {
    return this.executeQuery({
      otq: 'time_zone_list.otq',
      startTime,
      endTime,
    });
  }

  /**
   * List available symbologies
   */
  async listSymbologies(startTime, endTime) {
    return this.executeQuery({
      otq: 'symbology_list.otq',
      startTime,
      endTime,
    });
  }

  /**
   * List TDI futures products
   */
  async listFuturesProducts(startTime, endTime) {
    return this.executeQuery({
      otq: 'tdi_fut_prod_list.otq',
      startTime,
      endTime,
    });
  }

  /**
   * Get field listing
   */
  async getFieldListing(startTime, endTime) {
    return this.executeQuery({
      otq: 'field_listing.otq',
      startTime,
      endTime,
    });
  }

  /**
   * Get databases for a specific MIC code
   */
  async getDatabasesForMic(mic, startTime, endTime) {
    return this.executeQuery({
      otq: 'dbs_for_mic.otq',
      startTime,
      endTime,
      otqParams: `MIC=${mic}`,
    });
  }

  /**
   * Get trading hours for a database
   */
  async getTradingHours(db, startTime, endTime) {
    return this.executeQuery({
      otq: 'trading_hours.otq',
      startTime,
      endTime,
      otqParams: `DB=${db}`,
    });
  }

  /**
   * Get market calendar for a database
   */
  async getMarketCalendar(db, startTime, endTime) {
    return this.executeQuery({
      otq: 'mkt_calendar.otq',
      startTime,
      endTime,
      otqParams: `DB=${db}`,
    });
  }

  /**
   * Get trading hours for futures product
   */
  async getFuturesTradingHours(product, startTime, endTime) {
    return this.executeQuery({
      otq: 'trading_hours_futures.otq',
      startTime,
      endTime,
      otqParams: `PRODUCT=${product}`,
    });
  }

  /**
   * Get market calendar for futures product
   */
  async getFuturesMarketCalendar(product, startTime, endTime) {
    return this.executeQuery({
      otq: 'mkt_calendar_futures.otq',
      startTime,
      endTime,
      otqParams: `PRODUCT=${product}`,
    });
  }

  /**
   * Get symbols in a database
   */
  async getSymbols(db, mask, limit, startTime, endTime) {
    return this.executeQuery({
      otq: 'data_explorer.otq::db_symbol_list',
      startTime,
      endTime,
      otqParams: `DB=${db},MASK=${mask || ''},LIMIT=${limit || 1000}`,
    });
  }

  /**
   * Get tick types for a database
   */
  async getTickTypes(db, startTime, endTime) {
    return this.executeQuery({
      otq: 'data_explorer.otq::tick_type_list',
      startTime,
      endTime,
      otqParams: `DB=${db}`,
    });
  }

  /**
   * Get quotes data
   */
  async getQuotes(db, symbols, options = {}) {
    const params = [
      `DB=${db}`,
      `DELIM=|`,
      `SYM_LIST=${symbols}`,
      `SYMBOLOGY=${options.symbology || ''}`,
      `ADJUST=${options.adjust || 'false'}`,
      `FIELDS=${options.fields || ''}`,
      `LIMIT=${options.limit || 1000}`,
    ].join(',');

    return this.executeQuery({
      otq: 'quotes.otq::data',
      startTime: options.startTime,
      endTime: options.endTime,
      timezone: options.timezone,
      otqParams: params,
    });
  }

  /**
   * Get NBBO (National Best Bid and Offer) data
   */
  async getNbbo(db, symbols, options = {}) {
    const params = [
      `DB=${db}`,
      `DELIM=|`,
      `SYM_LIST=${symbols}`,
      `SYMBOLOGY=${options.symbology || ''}`,
      `ADJUST=${options.adjust || 'false'}`,
      `FIELDS=${options.fields || ''}`,
      `LIMIT=${options.limit || 1000}`,
    ].join(',');

    return this.executeQuery({
      otq: 'nbbo.otq::data',
      startTime: options.startTime,
      endTime: options.endTime,
      timezone: options.timezone,
      otqParams: params,
    });
  }

  /**
   * Get trades data from data explorer
   */
  async getTrades(db, symbols, options = {}) {
    const params = [
      `DB=${db}`,
      `TICK_TYPE=${options.tickType || 'TRD'}`,
      `DELIM=|`,
      `SYM_LIST=${symbols}`,
      `LIMIT=${options.limit || 1000}`,
    ].join(',');

    return this.executeQuery({
      otq: 'data_explorer.otq::data',
      startTime: options.startTime,
      endTime: options.endTime,
      timezone: options.timezone,
      otqParams: params,
    });
  }

  /**
   * Get OHLCV daily bars
   */
  async getOhlcv(db, symbol, options = {}) {
    const params = [
      `DB=${db}`,
      `SYM=${symbol}`,
      `LIMIT=${options.limit || 1000}`,
    ].join(',');

    return this.executeQuery({
      otq: 'ohlcv.otq::data',
      startTime: options.startTime,
      endTime: options.endTime,
      timezone: options.timezone,
      otqParams: params,
    });
  }

  /**
   * Get trade bars (time bars)
   */
  async getTradeBars(db, symbols, options = {}) {
    const params = [
      `DB=${db}`,
      `DELIM=|`,
      `SYM_LIST=${symbols}`,
      `SYMBOLOGY=${options.symbology || ''}`,
      `ADJUST=${options.adjust || 'true'}`,
      `FIELDS=${options.fields || ''}`,
      `LIMIT=${options.limit || 1000}`,
    ].join(',');

    return this.executeQuery({
      otq: 'trade_bars.otq::data',
      startTime: options.startTime,
      endTime: options.endTime,
      timezone: options.timezone,
      otqParams: params,
    });
  }

  /**
   * Get quote bars
   */
  async getQuoteBars(db, symbols, options = {}) {
    const params = [
      `DB=${db}`,
      `DELIM=|`,
      `SYM_LIST=${symbols}`,
      `SYMBOLOGY=${options.symbology || ''}`,
      `ADJUST=${options.adjust || 'true'}`,
      `FIELDS=${options.fields || ''}`,
      `LIMIT=${options.limit || 1000}`,
    ].join(',');

    return this.executeQuery({
      otq: 'quote_bars.otq::data',
      startTime: options.startTime,
      endTime: options.endTime,
      timezone: options.timezone,
      otqParams: params,
    });
  }

  /**
   * Get trade day bars (daily summary)
   */
  async getTradeDayBars(db, symbols, options = {}) {
    const params = [
      `DB=${db}`,
      `DELIM=|`,
      `SYM_LIST=${symbols}`,
      `SYMBOLOGY=${options.symbology || ''}`,
      `EXCHANGE=${options.exchange || ''}`,
      `ADJUST=${options.adjust || 'true'}`,
      `LIMIT=${options.limit || 1000}`,
    ].join(',');

    return this.executeQuery({
      otq: 'trade_day_bars.otq::data',
      startTime: options.startTime,
      endTime: options.endTime,
      timezone: options.timezone,
      otqParams: params,
    });
  }

  /**
   * Get book depth data
   */
  async getBookDepth(db, symbols, options = {}) {
    const params = [
      `DB=${db}`,
      `DELIM=|`,
      `SYM_LIST=${symbols}`,
      `SYMBOLOGY=${options.symbology || ''}`,
      `MAX_LEVELS=${options.maxLevels || 5}`,
      `FIELDS=${options.fields || ''}`,
      `LIMIT=${options.limit || 1000}`,
    ].join(',');

    return this.executeQuery({
      otq: 'book_depth.otq::data',
      startTime: options.startTime,
      endTime: options.endTime,
      timezone: options.timezone,
      otqParams: params,
    });
  }

  /**
   * Get book depth wide format
   */
  async getBookDepthWide(db, symbols, options = {}) {
    const params = [
      `DB=${db}`,
      `DELIM=|`,
      `SYM_LIST=${symbols}`,
      `SYMBOLOGY=${options.symbology || ''}`,
      `MAX_LEVELS=${options.maxLevels || 5}`,
      `FIELDS=${options.fields || ''}`,
      `LIMIT=${options.limit || 1000}`,
    ].join(',');

    return this.executeQuery({
      otq: 'book_depth_wide.otq::data',
      startTime: options.startTime,
      endTime: options.endTime,
      timezone: options.timezone,
      otqParams: params,
    });
  }

  /**
   * Get book depth flat format
   */
  async getBookDepthFlat(db, symbols, options = {}) {
    const params = [
      `DB=${db}`,
      `DELIM=|`,
      `SYM_LIST=${symbols}`,
      `SYMBOLOGY=${options.symbology || ''}`,
      `MAX_LEVELS=${options.maxLevels || 5}`,
      `FIELDS=${options.fields || ''}`,
      `LIMIT=${options.limit || 1000}`,
    ].join(',');

    return this.executeQuery({
      otq: 'book_depth_flat.otq::data',
      startTime: options.startTime,
      endTime: options.endTime,
      timezone: options.timezone,
      otqParams: params,
    });
  }

  /**
   * Get index data
   */
  async getIndex(db, symbols, options = {}) {
    const params = [
      `DB=${db}`,
      `DELIM=|`,
      `SYM_LIST=${symbols}`,
      `FIELDS=${options.fields || ''}`,
      `LIMIT=${options.limit || 1000}`,
    ].join(',');

    return this.executeQuery({
      otq: 'index.otq::data',
      startTime: options.startTime,
      endTime: options.endTime,
      timezone: options.timezone,
      otqParams: params,
    });
  }

  /**
   * Get indicative data
   */
  async getIndicative(db, symbols, options = {}) {
    const params = [
      `DB=${db}`,
      `DELIM=|`,
      `SYM_LIST=${symbols}`,
      `SYMBOLOGY=${options.symbology || ''}`,
      `ADJUST=${options.adjust || 'false'}`,
      `FIELDS=${options.fields || ''}`,
      `LIMIT=${options.limit || 1000}`,
    ].join(',');

    return this.executeQuery({
      otq: 'indicative.otq::data',
      startTime: options.startTime,
      endTime: options.endTime,
      timezone: options.timezone,
      otqParams: params,
    });
  }

  /**
   * Get market data
   */
  async getMarketData(db, symbols, options = {}) {
    const params = [
      `DB=${db}`,
      `DELIM=|`,
      `SYM_LIST=${symbols}`,
      `SYMBOLOGY=${options.symbology || ''}`,
      `FIELDS=${options.fields || ''}`,
      `LIMIT=${options.limit || 1000}`,
    ].join(',');

    return this.executeQuery({
      otq: 'mkt.otq::data',
      startTime: options.startTime,
      endTime: options.endTime,
      timezone: options.timezone,
      otqParams: params,
    });
  }

  /**
   * Get statistics
   */
  async getStats(db, symbols, options = {}) {
    const params = [
      `DB=${db}`,
      `DELIM=|`,
      `SYM_LIST=${symbols}`,
      `LIMIT=${options.limit || 1000}`,
    ].join(',');

    return this.executeQuery({
      otq: 'stat.otq::data',
      startTime: options.startTime,
      endTime: options.endTime,
      timezone: options.timezone,
      otqParams: params,
    });
  }

  /**
   * Get corporate actions
   */
  async getCorporateActions(db, symbols, options = {}) {
    const params = [
      `DATE_TYPE=${options.dateType || 'PAY_DATE'}`,
      `DB=${db}`,
      `SYM_LIST=${symbols || ''}`,
    ].join(',');

    return this.executeQuery({
      otq: 'corp_actions.otq::data',
      startTime: options.startTime,
      endTime: options.endTime,
      timezone: options.timezone,
      otqParams: params,
    });
  }

  /**
   * Get corporate actions date type list
   */
  async getCorporateActionsDateTypes(startTime, endTime) {
    return this.executeQuery({
      otq: 'corp_actions.otq::date_type_list',
      startTime,
      endTime,
    });
  }

  /**
   * Symbol lookup for a database
   */
  async lookupSymbol(db, symbols, symbology, options = {}) {
    const params = [
      `SYMBOLOGY=${symbology}`,
      `SYM_LIST=${symbols}`,
      `DELIM=|`,
      `DB=${db}`,
    ].join(',');

    return this.executeQuery({
      otq: 'sym_lookup_for_db.otq',
      startTime: options.startTime,
      endTime: options.endTime,
      timezone: options.timezone,
      otqParams: params,
    });
  }

  /**
   * Get symbol universe
   */
  async getSymbolUniverse(db, options = {}) {
    const params = [
      `DB=${db}`,
      `MASK=${options.mask || ''}`,
      `LIMIT=${options.limit || 1000}`,
      `SEC_TYPE=${options.secType || ''}`,
      `CURRENCY=${options.currency || ''}`,
      `CALL_PUT_IND=${options.callPutInd || ''}`,
      `PRODUCT_CODE=${options.productCode || ''}`,
      `STRIKE_PRICE=${options.strikePrice || ''}`,
    ].join(',');

    return this.executeQuery({
      otq: 'symbol_universe.otq::symbol_list',
      startTime: options.startTime,
      endTime: options.endTime,
      timezone: options.timezone,
      otqParams: params,
    });
  }

  /**
   * Get security types for a database
   */
  async getSecurityTypes(db, startTime, endTime) {
    return this.executeQuery({
      otq: 'symbol_universe.otq::sec_type_list',
      startTime,
      endTime,
      otqParams: `DB=${db}`,
    });
  }

  /**
   * Get trade/quote condition list
   */
  async getConditionList(db, tradeType, startTime, endTime) {
    return this.executeQuery({
      otq: 'trade_quote_condition_list.otq::field_value_list',
      startTime,
      endTime,
      otqParams: `DB=${db},TRADE_TYPE=${tradeType}`,
    });
  }

  /**
   * Get trade/quote field list
   */
  async getConditionFieldList(db, startTime, endTime) {
    return this.executeQuery({
      otq: 'trade_quote_condition_list.otq::field_list',
      startTime,
      endTime,
      otqParams: `DB=${db}`,
    });
  }

  /**
   * Get ETF universe
   */
  async getEtfUniverse(options = {}) {
    const params = [
      `LIMIT=${options.limit || 1000}`,
      `MASK=${options.mask || ''}`,
    ].join(',');

    return this.executeQuery({
      otq: 'etf.otq::etf_universe',
      startTime: options.startTime,
      endTime: options.endTime,
      timezone: options.timezone,
      otqParams: params,
    });
  }

  /**
   * Get ETF PCF (Portfolio Composition File)
   */
  async getEtfPcf(symbol, options = {}) {
    return this.executeQuery({
      otq: 'etf.otq::etf_pcf',
      startTime: options.startTime,
      endTime: options.endTime,
      timezone: options.timezone,
      otqParams: `SYM=${symbol}`,
    });
  }

  /**
   * Get ETF constituents
   */
  async getEtfConstituents(symbol, options = {}) {
    return this.executeQuery({
      otq: 'etf.otq::etf_constituents',
      startTime: options.startTime,
      endTime: options.endTime,
      timezone: options.timezone,
      otqParams: `SYM=${symbol}`,
    });
  }

  /**
   * Get ETF basket
   */
  async getEtfBasket(symbol, options = {}) {
    return this.executeQuery({
      otq: 'etf.otq::etf_basket',
      startTime: options.startTime,
      endTime: options.endTime,
      timezone: options.timezone,
      otqParams: `SYM=${symbol}`,
    });
  }
}
