/**
 * LLM Hint Validator - Ensures LLM responses don't contain SQL solutions
 */

const SQL_KEYWORDS = [
  'SELECT',
  'FROM',
  'WHERE',
  'JOIN',
  'GROUP BY',
  'HAVING',
  'ORDER BY',
  'INSERT',
  'UPDATE',
  'DELETE',
  'DROP',
  'ALTER',
  'CREATE'
];

const FORBIDDEN_PATTERNS = [
  /\bSELECT\s+/i,
  /\bFROM\s+/i,
  /\bWHERE\s+/i,
  /\bJOIN\s+/i,
  /\bGROUP\s+BY\b/i,
  /\bHAVING\s+/i,
  /\bORDER\s+BY\b/i,
  /\bINNER\s+JOIN\b/i,
  /\bLEFT\s+JOIN\b/i,
  /\bRIGHT\s+JOIN\b/i,
  /\bFULL\s+JOIN\b/i,
  /\sAS\s+\w+/i,
  /SELECT\s+\*/i
];

/**
 * Validates that LLM response doesn't contain SQL solutions
 * @param {string} response - LLM response to validate
 * @returns {boolean} - true if valid, false if it contains SQL
 */
export function validateHintResponse(response) {
  if (!response || typeof response !== 'string') {
    return true; // Safe to proceed
  }

  for (const pattern of FORBIDDEN_PATTERNS) {
    if (pattern.test(response)) {
      return false; // Contains SQL
    }
  }

  return true;
}

/**
 * Sanitizes LLM response by removing any SQL-like content
 * @param {string} response - LLM response
 * @returns {string} - Sanitized response
 */
export function sanitizeHintResponse(response) {
  let sanitized = response;

  // Remove any complete SQL keywords at word boundaries
  sanitized = sanitized.replace(/\b(SELECT|FROM|WHERE|JOIN|GROUP\s+BY|HAVING|ORDER\s+BY)\b/gi, '');

  // Remove multi-word SQL keywords
  sanitized = sanitized.replace(/\b(INNER\s+JOIN|LEFT\s+JOIN|RIGHT\s+JOIN|FULL\s+JOIN)\b/gi, '');

  return sanitized.trim();
}

/**
 * Regeneration instruction for hint system
 */
export function getRegenerationPrompt() {
  return `Your previous response contained SQL keywords or syntax. Please try again with conceptual guidance only, without mentioning specific SQL keywords, table names, or column names.`;
}
