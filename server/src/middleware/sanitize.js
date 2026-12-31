const DANGEROUS_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

/**
 * Recursively strips MongoDB operator keys (`$...`) and dotted keys (`a.b`)
 * from plain objects and arrays in place (safe for Express 5 getter properties).
 */
export function sanitizeValue(target) {
  if (Array.isArray(target)) {
    target.forEach(sanitizeValue);
    return target;
  }

  if (target && typeof target === 'object') {
    Object.keys(target).forEach((key) => {
      if (key.startsWith('$') || key.includes('.') || DANGEROUS_KEYS.has(key)) {
        delete target[key];
      } else {
        sanitizeValue(target[key]);
      }
    });
  }

  return target;
}

export const sanitizeRequest = () => (req, _res, next) => {
  if (req.body) sanitizeValue(req.body);
  if (req.query) sanitizeValue(req.query);
  if (req.params) sanitizeValue(req.params);
  next();
};

export default sanitizeRequest;
