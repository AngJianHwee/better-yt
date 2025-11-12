chrome.runtime.onInstalled.addListener(() => {
  chrome.storage.sync.set({
    itemsPerRow: 4,
    hideShorts: true,
    hideNews: true,
    hidePlayables: true,
    highlightUploadDate: true,
    highlightViewCounts: true
  });
});

chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
  if (changeInfo.status === 'complete' && tab.url && tab.url.includes('youtube.com')) {
    chrome.storage.sync.get([
      'itemsPerRow',
      'hideShorts',
      'hideNews',
      'hidePlayables',
      'highlightUploadDate',
      'highlightViewCounts'
    ], (settings) => {
      chrome.tabs.sendMessage(tabId, { action: 'updateSettings', settings });
    });
  }
});
