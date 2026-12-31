import AppError from '../utils/AppError.js';

const formatIssues = (issues, source) => issues.map((issue) => ({
  field: issue.path.length ? issue.path.join('.') : source,
  message: issue.message,
}));

/**
 * Reusable Zod validation middleware.
 *
 * Usage:
 *   router.post('/', validate(createReservationSchema), createReservation)
 *   router.get('/', validate(listQuerySchema, 'query'), listReservations)
 *
 * Unknown keys are stripped by Zod, which protects handlers from mass assignment.
 * On success the parsed/sanitized value replaces the request property.
 */
export const validate = (schema, source = 'body') => (req, _res, next) => {
  const result = schema.safeParse(req[source]);

  if (!result.success) {
    return next(new AppError('Validation failed', 400, {
      code: 'VALIDATION_ERROR',
      errors: formatIssues(result.error.issues, source),
    }));
  }

  if (source === 'body') {
    req.body = result.data;
  } else {
    // Express 5 exposes req.query as a getter, so redefine instead of assigning.
    Object.defineProperty(req, source, {
      value: result.data,
      writable: true,
      enumerable: true,
      configurable: true,
    });
  }

  req.validated = { ...(req.validated || {}), [source]: result.data };

  return next();
};

export default validate;
