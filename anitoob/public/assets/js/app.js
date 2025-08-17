// Initialize the application
document.addEventListener('DOMContentLoaded', () => {
  // Set up event listeners
  document.getElementById('searchInput').addEventListener('keypress', (e) => {
    if (e.key === 'Enter') handleSearch();
  });
  
  document.getElementById('themeToggle').addEventListener('click', toggleTheme);
  
  // Initialize with dark theme
  document.body.classList.add('dark');
});

// Global state
const appState = {
  currentMedia: null,
  searchResults: [],
  theme: 'dark'
};

// Handle search functionality
async function handleSearch() {
  const query = document.getElementById('searchInput').value.trim();
  if (!query) return;

  try {
    showLoading('searchResults');
    const results = await searchContent(query);
    appState.searchResults = results;
    displaySearchResults(results);
  } catch (error) {
    showError('searchResults', 'Failed to search. Please try again.');
    console.error("Search error:", error);
  }
}

// Navigate to media detail view
async function showMediaDetail(mediaId, mediaType) {
  try {
    showLoading('streamPage');
    const mediaInfo = await getMediaInfo(mediaId, mediaType);
    appState.currentMedia = mediaInfo;
    displayMediaDetail(mediaInfo);
    
    if (mediaType === 'anime') {
      await playEpisode(mediaId, 1);
    } else {
      await showChapter(mediaId, 1);
    }
  } catch (error) {
    showError('streamPage', 'Failed to load media. Please try again.');
    console.error("Media detail error:", error);
  }
}

// Theme toggle function
function toggleTheme() {
  const newTheme = appState.theme === 'dark' ? 'light' : 'dark';
  document.body.classList.remove(appState.theme);
  document.body.classList.add(newTheme);
  appState.theme = newTheme;
  updateThemeIcon(newTheme);
  localStorage.setItem('anitub-theme', newTheme);
}

// Navigation functions
function showHomePage() {
  document.getElementById('homePage').style.display = 'block';
  document.getElementById('streamPage').style.display = 'none';
}

function showStreamPage() {
  document.getElementById('homePage').style.display = 'none';
  document.getElementById('streamPage').style.display = 'block';
}