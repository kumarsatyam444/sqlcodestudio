/**
 * Query Validation - Ensures only SELECT queries are allowed
 * Prevents SQL injection and malicious queries
 */

const FORBIDDEN_KEYWORDS = [
  'INSERT',
  'UPDATE',
  'DELETE',
  'DROP',
  'ALTER',
  'CREATE',
  'TRUNCATE',
  'GRANT',
  'REVOKE',
  'EXEC',
  'EXECUTE',
  'PRAGMA'
];

const ALLOWED_KEYWORDS = [
  'SELECT',
  'FROM',
  'WHERE',
  'JOIN',
  'INNER',
  'LEFT',
  'RIGHT',
  'FULL',
  'OUTER',
  'ON',
  'GROUP',
  'BY',
  'HAVING',
  'ORDER',
  'LIMIT',
  'OFFSET',
  'DISTINCT',
  'AND',
  'OR',
  'NOT',
  'IN',
  'BETWEEN',
  'LIKE',
  'IS',
  'NULL',
  'CASE',
  'WHEN',
  'THEN',
  'ELSE',
  'END',
  'AS',
  'WITH',
  'UNION',
  'INTERSECT',
  'EXCEPT',
  'CROSS',
  'USING',
  'WINDOW',
  'OVER',
  'PARTITION',
  'ROWS',
  'RANGE',
  'UNBOUNDED',
  'PRECEDING',
  'FOLLOWING',
  'CURRENT',
  'ROW'
];

export function validateQuery(sql) {
  if (!sql || typeof sql !== 'string') {
    throw {
      status: 400,
      message: 'Query must be a non-empty string'
    };
  }

  const trimmedSql = sql.trim();
  
  // Check if it starts with SELECT
  if (!trimmedSql.toUpperCase().startsWith('SELECT')) {
    throw {
      status: 403,
      message: 'Only SELECT queries are allowed'
    };
  }

  // Check for forbidden keywords
  const upperSql = trimmedSql.toUpperCase();
  for (const keyword of FORBIDDEN_KEYWORDS) {
    const regex = new RegExp(`\\b${keyword}\\b`);
    if (regex.test(upperSql)) {
      throw {
        status: 403,
        message: `SQL keyword "${keyword}" is not allowed. Only SELECT queries are permitted.`
      };
    }
  }

  // Check query length (prevent DOS)
  if (trimmedSql.length > 5000) {
    throw {
      status: 413,
      message: 'Query is too long (max 5000 characters)'
    };
  }

  return true;
}

export function sanitizeQuery(sql) {
  // Remove multiple spaces and normalize whitespace
  return sql.replace(/\s+/g, ' ').trim();
}
