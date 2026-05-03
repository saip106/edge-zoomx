# Edge ZoomX

Edge ZoomX is a Microsoft Edge extension (Manifest V3) that provides granular, per-tab zoom control. It overrides Edge's default global zoom behavior, allowing you to set specific zoom levels for different tabs or define permanent rules for specific URLs and domains.

## Key Features

- **Per-Tab Isolation:** Zooming in one tab never affects other tabs, even if they are on the same website.
- **Permanent URL Rules:** Define custom zoom levels for specific URLs, domains, or wildcard patterns.
- **Rule Priorities:**
    1. **Manual Override:** If you manually adjust zoom in a tab, it stays until the tab is closed.
    2. **Exact Match:** Matches the full URL.
    3. **Domain Match:** Matches the hostname (e.g., `example.com`).
    4. **Pattern Match:** Supports wildcards (e.g., `*.google.com/*`).
- **Toolbar Badge:** See the current zoom level directly on the extension icon.
- **Keyboard Shortcuts:**
    - `Ctrl + Shift + Plus`: Zoom In
    - `Ctrl + Shift + Minus`: Zoom Out
    - `Ctrl + Shift + 0`: Reset Zoom

## Installation

1. Download or clone this repository to your local machine.
2. Open Microsoft Edge and navigate to `edge://extensions`.
3. Enable **Developer mode** in the bottom-left corner.
4. Click **Load unpacked** and select the folder containing the extension files.
5. The Edge ZoomX icon should now appear in your toolbar.

## Usage

### Popup UI
Click the extension icon to:
- See the current zoom level.
- Quickly zoom in, out, or reset to 100%.
- Enter a custom zoom percentage.
- Open the Settings page.

### Settings (Options Page)
Right-click the extension icon and select **Extension options** or click the gear icon in the popup to:
- Manage your list of permanent zoom rules.
- Add rules by Type (Exact, Domain, Pattern), Pattern string, and Zoom percentage.
- Delete existing rules.

## Technical Details

- **Manifest V3:** Built using the latest Chromium extension standards.
- **Storage:** Uses `chrome.storage.local` to persist rules across browser restarts.
- **Zoom Mode:** Employs `chrome.tabs.setZoomSettings({ mode: "manual", scope: "per-tab" })` for maximum control.

## License
MIT
