import { getRules, saveRules } from './utils.js';

document.addEventListener('DOMContentLoaded', async () => {
  const tableBody = document.getElementById('rules-table-body');
  const noRulesEl = document.getElementById('no-rules');
  const typeInput = document.getElementById('rule-type');
  const patternInput = document.getElementById('rule-pattern');
  const zoomInput = document.getElementById('rule-zoom');
  const addBtn = document.getElementById('add-btn');

  // Load and render rules
  let rules = await getRules();
  renderRules();

  // Add rule event
  addBtn.addEventListener('click', async () => {
    const type = typeInput.value;
    const pattern = patternInput.value.trim();
    const zoom = parseInt(zoomInput.value);

    if (!pattern) {
      alert('Please enter a pattern.');
      return;
    }

    if (isNaN(zoom) || zoom < 25 || zoom > 500) {
      alert('Please enter a zoom level between 25 and 500.');
      return;
    }

    const newRule = {
      id: Date.now().toString(),
      type,
      pattern,
      zoom,
      createdAt: new Date().toISOString()
    };

    rules.push(newRule);
    await saveRules(rules);
    
    // Clear form
    patternInput.value = '';
    zoomInput.value = '100';
    
    renderRules();
    
    // Notify background
    chrome.runtime.sendMessage({ type: 'REFRESH_ZOOM' });
  });

  function renderRules() {
    tableBody.innerHTML = '';
    
    if (rules.length === 0) {
      noRulesEl.classList.remove('hidden');
    } else {
      noRulesEl.classList.add('hidden');
      
      // Sort rules by type priority for display
      const sortedRules = [...rules].sort((a, b) => {
        const priorities = { exact: 0, domain: 1, pattern: 2 };
        return priorities[a.type] - priorities[b.type];
      });

      sortedRules.forEach(rule => {
        const tr = document.createElement('tr');
        
        tr.innerHTML = `
          <td><span class="type-badge">${rule.type.toUpperCase()}</span></td>
          <td title="${rule.pattern}" style="max-width: 300px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-weight: 500;">
            ${rule.pattern}
          </td>
          <td style="font-weight: 800; color: var(--accent);">${rule.zoom}%</td>
          <td style="text-align: right;">
            <button class="btn-danger delete-btn" data-id="${rule.id}">Remove</button>
          </td>
        `;
        
        tableBody.appendChild(tr);
      });

      // Add delete event listeners
      document.querySelectorAll('.delete-btn').forEach(btn => {
        btn.addEventListener('click', async (e) => {
          const id = e.target.getAttribute('data-id');
          rules = rules.filter(r => r.id !== id);
          await saveRules(rules);
          renderRules();
          chrome.runtime.sendMessage({ type: 'REFRESH_ZOOM' });
        });
      });
    }
  }
});
