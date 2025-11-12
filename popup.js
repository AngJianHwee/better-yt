document.addEventListener('DOMContentLoaded', () => {
  const itemsPerRow = document.getElementById('itemsPerRow');
  const itemsPerRowValue = document.getElementById('itemsPerRowValue');
  const hideShorts = document.getElementById('hideShorts');
  const hideNews = document.getElementById('hideNews');
  const hidePlayables = document.getElementById('hidePlayables');
  const highlightUploadDate = document.getElementById('highlightUploadDate');
  const highlightViewCounts = document.getElementById('highlightViewCounts');
  const refreshButton = document.getElementById('refreshButton');

  // Load settings from storage
  chrome.storage.sync.get([
    'itemsPerRow',
    'hideShorts',
    'hideNews',
    'hidePlayables',
    'highlightUploadDate',
    'highlightViewCounts'
  ], (result) => {
    itemsPerRow.value = result.itemsPerRow || 4;
    itemsPerRowValue.textContent = result.itemsPerRow || 4;
    hideShorts.checked = result.hideShorts === undefined ? true : result.hideShorts;
    hideNews.checked = result.hideNews === undefined ? true : result.hideNews;
    hidePlayables.checked = result.hidePlayables === undefined ? true : result.hidePlayables;
    highlightUploadDate.checked = result.highlightUploadDate === undefined ? true : result.highlightUploadDate;
    highlightViewCounts.checked = result.highlightViewCounts === undefined ? true : result.highlightViewCounts;
  });

  function enableRefreshButton() {
    refreshButton.disabled = false;
  }

  itemsPerRow.addEventListener('input', () => {
    itemsPerRowValue.textContent = itemsPerRow.value;
    enableRefreshButton();
  });

  hideShorts.addEventListener('change', enableRefreshButton);
  hideNews.addEventListener('change', enableRefreshButton);
  hidePlayables.addEventListener('change', enableRefreshButton);
  highlightUploadDate.addEventListener('change', enableRefreshButton);
  highlightViewCounts.addEventListener('change', enableRefreshButton);

  refreshButton.addEventListener('click', () => {
    const settings = {
      itemsPerRow: itemsPerRow.value,
      hideShorts: hideShorts.checked,
      hideNews: hideNews.checked,
      hidePlayables: hidePlayables.checked,
      highlightUploadDate: highlightUploadDate.checked,
      highlightViewCounts: highlightViewCounts.checked
    };
    chrome.storage.sync.set(settings, () => {
      chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
        chrome.tabs.reload(tabs[0].id);
        refreshButton.disabled = true;
      });
    });
  });
});
