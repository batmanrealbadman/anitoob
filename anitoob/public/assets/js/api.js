// Base API URL (change if using a different backend)
const API_BASE_URL = '/api';

// Search for anime/manga
export async function searchContent(query) {
  try {
    const [animeRes, mangaRes] = await Promise.all([
      fetch(`${API_BASE_URL}/search-anime?query=${encodeURIComponent(query)}`),
      fetch(`${API_BASE_URL}/search-manga?query=${encodeURIComponent(query)}`)
    ]);
    
    const [animeData, mangaData] = await Promise.all([
      animeRes.json(),
      mangaRes.json()
    ]);

    return [...animeData.results, ...mangaData.results];
  } catch (error) {
    console.error("API search error:", error);
    throw error;
  }
}

// Get detailed media info
export async function getMediaInfo(id, type) {
  try {
    const response = await fetch(`${API_BASE_URL}/get-info?id=${id}&type=${type}`);
    const { data } = await response.json();
    return data;
  } catch (error) {
    console.error("API info error:", error);
    throw error;
  }
}

// Get stream data for anime
export async function getStream(id, type, episode) {
  try {
    const response = await fetch(`${API_BASE_URL}/get-stream?id=${id}&type=${type}&episode=${episode}`);
    return await response.json();
  } catch (error) {
    console.error("API stream error:", error);
    throw error;
  }
}

// Play specific episode
export async function playEpisode(animeId, episodeNumber) {
  try {
    const streamData = await getStream(animeId, 'anime', episodeNumber);
    const videoPlayer = document.getElementById('mediaPlayer');
    
    videoPlayer.innerHTML = '';
    const source = document.createElement('source');
    source.src = streamData.sources[0].url;
    source.type = streamData.sources[0].isM3U8 ? 'application/x-mpegURL' : 'video/mp4';
    videoPlayer.appendChild(source);
    
    videoPlayer.load();
    await videoPlayer.play();
    
    return true;
  } catch (error) {
    console.error("Playback error:", error);
    throw error;
  }
}

// Show manga chapter
export async function showChapter(mangaId, chapterNumber) {
  try {
    const { pages } = await getStream(mangaId, 'manga', chapterNumber);
    return pages;
  } catch (error) {
    console.error("Manga load error:", error);
    throw error;
  }
}