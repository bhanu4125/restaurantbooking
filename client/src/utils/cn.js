/**
 * Tiny class-name composer — joins strings, arrays and { className: boolean } maps.
 * Avoids pulling in clsx just for conditional Tailwind classes.
 */
export function cn(...inputs) {
  return inputs
    .flatMap((input) => {
      if (!input) {
        return [];
      }
      if (typeof input === 'string') {
        return [input];
      }
      if (Array.isArray(input)) {
        return [cn(...input)];
      }
      if (typeof input === 'object') {
        return Object.entries(input)
          .filter(([, enabled]) => Boolean(enabled))
          .map(([key]) => key);
      }
      return [];
    })
    .filter(Boolean)
    .join(' ');
}

export default cn;
