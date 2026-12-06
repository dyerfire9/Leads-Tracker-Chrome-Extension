# Leads & Reference Tracker

Leads & Reference Tracker is a Chrome extension for collecting prospect links and research references. Save the current website or paste a link, then organize your list by stage.

- Track leads through **New**, **Reviewing**, and **Done**.
- Search saved titles and URLs, and filter by stage.
- Export every saved link as CSV for Excel or Power BI, or as a plain-text URL list.
- Remove individual links or clear the list after confirming.

## Run locally

1. Open `chrome://extensions` and enable **Developer mode**.
2. Select **Load unpacked** and choose the folder containing `manifest.json`.
3. Open an HTTP or HTTPS website and click the extension icon.

## Codebase

- `index.html` and `index.css` define the popup layout and styles.
- `index.js` handles rendering and user actions.
- `leads.js` handles URL validation, legacy link conversion, filtering, and CSV formatting.
- `leads-storage.js` reads and writes saved lead records.

## Implementation

The popup uses Manifest V3, JavaScript ES modules, and CSS Grid and Flexbox. The extension uses the `activeTab` permission to read the current page's URL and title when you save a tab. The popup stores leads in extension-local storage via the Web Storage API, and it reads links saved by the previous version when upgraded under the same extension ID.

The CSV includes the title, URL, stage, and UTC save time. Links carried over from the previous version have a blank save time because the original data did not record one.

[Chrome Web Store](https://tinyurl.com/leadstracker/)

## Author

Muhammad Abdul Mannan · [LinkedIn](https://www.linkedin.com/in/abdulmannancomp)
