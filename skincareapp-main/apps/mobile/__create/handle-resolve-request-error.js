const path = require('path');

const VIRTUAL_ROOT = path.join(__dirname, '..', '.metro-virtual', 'root');
const VIRTUAL_ROOT_UNRESOLVED = path.join(__dirname, '..', '.metro-virtual', 'unresolved');

function handleResolveRequestError({ error, context, platform, moduleName }) {
  throw error;
}

module.exports = { handleResolveRequestError, VIRTUAL_ROOT, VIRTUAL_ROOT_UNRESOLVED };
