// Show loading state
export function showLoading(elementId) {
  const element = document.getElementById(elementId);
  if (element) {
    element.innerHTML = '<div class="loading"><i class="fas fa-spinner fa-spin"></i> Loading...</div>';
  }
}

// Show error message
export function showError(elementId, message) {
  const element = document.getElementById(elementId);
  if (element) {
    element.innerHTML = `<div class="error"><i class="fas fa-exclamation-triangle"></i> ${message}</div>`;
  }
}

// Display search results
export function displaySearchResults(results) {
  const container = document.getElementById('searchResults');
  if (!container) return;

  if (!results || results.length === 0) {
    container.innerHTML = '<div class="empty">No results found</div>';
    return;
  }

  container.innerHTML = results.map(result => `
    <div class="result-card" onclick="showMediaDetail('${result.id}', '${result.type}')">
      <img src="${result.image}" alt="${result.title}" class="result-image">
      <div class="result-content">
        <h3>${result.title}</h3>
        <div class="meta">
          <span>${result.type === 'anime' ? 'Anime' : 'Manga'}</span>
          <span><i class="fas fa-star"></i> ${result.score || 'N/A'}</span>
        </div>
      </div>
    </div>
  `).join('');
}

// Display media detail view
export function displayMediaDetail(media) {
  // Update basic info
  document.getElementById('mediaTitle').textContent = media.title;
  document.getElementById('mediaPoster').src = media.image;
  document.getElementById('mediaDescription').textContent = media.synopsis || 'No description available';

  // Update metadata
  const metaElement = document.getElementById('mediaMeta');
  if (metaElement) {
    metaElement.innerHTML = `
      <span><i class="fas fa-star"></i> ${media.score || 'N/A'}</span>
      <span>${media.year || 'N/A'}</span>
      <span>${media.status || 'Unknown'}</span>
      <span>${media.type === 'anime' ? `${media.episodes || '?'} Episodes` : `${media.chapters || '?'} Chapters`}</span>
    `;
  }

  // Show the stream page
  showStreamPage();
}

// Update theme icon
export function updateThemeIcon(theme) {
  const icon = document.querySelector('#themeToggle i');
  if (icon) {
    icon.className = theme === 'dark' ? 'fas fa-sun' : 'fas fa-moon';
  }
}