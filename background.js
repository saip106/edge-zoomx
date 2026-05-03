import { findMatchingRule, getRules, getTabOverrides, resetTabOverrides, saveTabOverride, clearTabOverride } from './utils.js';

/**
 * Initialize extension state on startup
 */
chrome.runtime.onInstalled.addListener(() => {
  resetTabOverrides();
});

chrome.runtime.onStartup.addListener(() => {
  resetTabOverrides();
});

/**
 * Main zoom application logic
 */
async function applyZoom(tabId, url) {
  if (!url || url.startsWith('edge://') || url.startsWith('chrome://') || url.startsWith('about:') || url.startsWith('view-source:')) {
    chrome.action.setBadgeText({ tabId, text: '' });
    return;
  }

  try {
    // 1. Force automatic per-tab zoom mode
    // Note: 'automatic' allows the browser to handle the rendering of the zoom,
    // while 'per-tab' scope ensures it doesn't leak to other tabs/origins.
    await chrome.tabs.setZoomSettings(tabId, { mode: 'automatic', scope: 'per-tab' });

    // 2. Determine target zoom level
    const tabOverrides = await getTabOverrides();
    const rules = await getRules();
    
    let zoomFactor = 1.0; // 100%

    if (tabOverrides[tabId]) {
      zoomFactor = tabOverrides[tabId];
    } else {
      const matchingRule = findMatchingRule(url, rules);
      if (matchingRule) {
        zoomFactor = matchingRule.zoom / 100;
      }
    }

    // 3. Apply zoom and wait
    await chrome.tabs.setZoom(tabId, zoomFactor);
    
    // 4. Update badge based on current actual zoom
    const actualZoom = await chrome.tabs.getZoom(tabId);
    updateBadge(tabId, actualZoom);
  } catch (err) {
    console.error('Zoom error:', err);
  }
}

function updateBadge(tabId, zoomFactor) {
  const percent = Math.round(zoomFactor * 100).toString();
  chrome.action.setBadgeText({ tabId, text: percent });
  // Use a bright Amber color for the badge background
  chrome.action.setBadgeBackgroundColor({ tabId, color: '#fbbf24' });
  // Set badge text color to dark for high contrast (Note: setBadgeTextColor is not supported in all Chrome versions, but let's try or use contrast)
  if (chrome.action.setBadgeTextColor) {
    chrome.action.setBadgeTextColor({ tabId, color: '#000000' });
  }
}

/**
 * Listeners for tab lifecycle
 */
chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
  // Trigger on 'loading' to catch navigation early and apply rules
  if (changeInfo.status === 'loading' && (tab.url || tab.pendingUrl)) {
    applyZoom(tabId, tab.url || tab.pendingUrl);
  }
  // Re-verify on 'complete' to ensure the zoom stuck
  if (changeInfo.status === 'complete' && tab.url) {
    applyZoom(tabId, tab.url);
  }
});

chrome.tabs.onActivated.addListener(async (activeInfo) => {
  const tab = await chrome.tabs.get(activeInfo.tabId);
  // Re-apply on activation to ensure correct zoom for the current tab
  if (tab.url) {
    applyZoom(activeInfo.tabId, tab.url);
  }
});

chrome.tabs.onRemoved.addListener((tabId) => {
  clearTabOverride(tabId);
});

/**
 * Keyboard shortcuts
 */
chrome.commands.onCommand.addListener(async (command) => {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (!tab || !tab.id) return;

  const currentZoom = await chrome.tabs.getZoom(tab.id);
  let newZoom = currentZoom;

  if (command === 'zoom-in') {
    newZoom = Math.min(currentZoom + 0.1, 5.0);
  } else if (command === 'zoom-out') {
    newZoom = Math.max(currentZoom - 0.1, 0.25);
  } else if (command === 'zoom-reset') {
    newZoom = 1.0;
  }

  if (newZoom !== currentZoom) {
    await saveTabOverride(tab.id, newZoom);
    await applyZoom(tab.id, tab.url);
  }
});

/**
 * Communication with popup
 */
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.type === 'REFRESH_ZOOM') {
    chrome.tabs.query({ active: true, currentWindow: true }, ([tab]) => {
      if (tab && tab.id && tab.url) {
        applyZoom(tab.id, tab.url);
      }
    });
  }
});
