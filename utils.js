/**
 * Utility functions for rule matching and storage management
 */

export const RULE_TYPES = {
  EXACT: 'exact',
  DOMAIN: 'domain',
  PATTERN: 'pattern'
};

/**
 * Matches a URL against a set of rules.
 * Priority: Exact > Domain > Pattern
 */
export function findMatchingRule(url, rules) {
  if (!url || !rules || !Array.isArray(rules)) return null;

  try {
    const urlObj = new URL(url);
    const rulesByType = {
      [RULE_TYPES.EXACT]: [],
      [RULE_TYPES.DOMAIN]: [],
      [RULE_TYPES.PATTERN]: []
    };

    rules.forEach(rule => {
      if (rulesByType[rule.type]) {
        rulesByType[rule.type].push(rule);
      }
    });

    // 1. Exact Match
    const exactMatch = rulesByType[RULE_TYPES.EXACT].find(r => r.pattern === url);
    if (exactMatch) return exactMatch;

    // 2. Domain Match
    const domainMatch = rulesByType[RULE_TYPES.DOMAIN].find(r => {
      const pattern = r.pattern.toLowerCase();
      const host = urlObj.hostname.toLowerCase();
      return host === pattern || host.endsWith('.' + pattern);
    });
    if (domainMatch) return domainMatch;

    // 3. Pattern Match (Wildcard to Regex)
    const patternMatch = rulesByType[RULE_TYPES.PATTERN].find(r => {
      const regex = new RegExp('^' + r.pattern.replace(/[.+^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*') + '$', 'i');
      return regex.test(url);
    });
    if (patternMatch) return patternMatch;

  } catch (e) {
    console.error('Invalid URL for matching:', url);
  }

  return null;
}

/**
 * Storage wrappers
 */
export async function getRules() {
  const data = await chrome.storage.local.get('rules');
  return data.rules || [];
}

export async function saveRules(rules) {
  await chrome.storage.local.set({ rules });
}

export async function getTabOverrides() {
  const data = await chrome.storage.local.get('tabOverrides');
  return data.tabOverrides || {};
}

export async function saveTabOverride(tabId, zoomLevel) {
  const overrides = await getTabOverrides();
  if (zoomLevel === null) {
    delete overrides[tabId];
  } else {
    overrides[tabId] = zoomLevel;
  }
  await chrome.storage.local.set({ tabOverrides: overrides });
}

export async function clearTabOverride(tabId) {
  await saveTabOverride(tabId, null);
}

export async function resetTabOverrides() {
  await chrome.storage.local.set({ tabOverrides: {} });
}
