// Web stub — react-native-purchases is native-only
const Purchases = {
  setLogLevel: () => {},
  configure: () => {},
  getOfferings: async () => ({}),
  setAttributes: async () => {},
  logIn: async () => {},
  purchasePackage: async () => { throw new Error('Purchases not available on web'); },
};

export const LOG_LEVEL = { INFO: 'INFO', DEBUG: 'DEBUG', WARN: 'WARN', ERROR: 'ERROR', VERBOSE: 'VERBOSE' };
export const PRODUCT_CATEGORY = { SUBSCRIPTION: 'SUBSCRIPTION', NON_SUBSCRIPTION: 'NON_SUBSCRIPTION', UNKNOWN: 'UNKNOWN' };

export default Purchases;
