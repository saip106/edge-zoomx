import { saveTabOverride } from './utils.js';

document.addEventListener('DOMContentLoaded', async () => {
  const zoomLevelEl = document.getElementById('zoom-level');
  const customZoomInput = document.getElementById('custom-zoom');
  const urlLabel = document.getElementById('url-label');
  const [activeTab] = await chrome.tabs.query({ active: true, currentWindow: true });

  if (!activeTab || !activeTab.id) return;

  let currentZoomFactor = 1.0;

  if (activeTab.url) {
    try {
      const url = new URL(activeTab.url);
      urlLabel.textContent = url.hostname;
    } catch (e) {
      urlLabel.textContent = activeTab.url;
    }
  }

  // Initial zoom display
  try {
    currentZoomFactor = await chrome.tabs.getZoom(activeTab.id);
    updateUI(currentZoomFactor);
  } catch (err) {
    console.warn('Cannot access zoom for this tab:', err);
    urlLabel.textContent = 'Restricted Page';
    document.querySelector('.controls').style.opacity = '0.5';
    document.querySelector('.controls').style.pointerEvents = 'none';
    document.getElementById('reset-zoom').disabled = true;
    return;
  }

  // Event Listeners
  document.getElementById('zoom-in').addEventListener('click', () => {
    changeZoom(0.1);
  });
  
  document.getElementById('zoom-out').addEventListener('click', () => {
    changeZoom(-0.1);
  });
  
  document.getElementById('reset-zoom').addEventListener('click', () => {
    setZoom(1.0);
  });
  
  customZoomInput.addEventListener('input', () => {
    const val = parseInt(customZoomInput.value);
    if (!isNaN(val) && val >= 25 && val <= 500) {
      setZoom(val / 100);
    }
  });

  document.getElementById('open-options').addEventListener('click', () => {
    chrome.runtime.openOptionsPage();
  });

  async function changeZoom(delta) {
    // Use local state if possible to avoid rapid-click race conditions
    currentZoomFactor = Math.max(0.25, Math.min(5.0, currentZoomFactor + delta));
    await setZoom(currentZoomFactor);
  }

  async function setZoom(zoomFactor) {
    currentZoomFactor = Math.max(0.25, Math.min(5.0, zoomFactor));
    
    try {
      // 1. Apply zoom immediately for instant feedback
      await chrome.tabs.setZoom(activeTab.id, currentZoomFactor);
      
      // 2. Save the override
      await saveTabOverride(activeTab.id, currentZoomFactor);
      
      // 3. Notify background to update the badge
      chrome.runtime.sendMessage({ type: 'REFRESH_ZOOM' });
      
      updateUI(currentZoomFactor);
    } catch (err) {
      console.error('Failed to set zoom:', err);
    }
  }

  function updateUI(zoomFactor) {
    const percent = Math.round(zoomFactor * 100);
    zoomLevelEl.textContent = percent;
    customZoomInput.value = percent;
  }
});
