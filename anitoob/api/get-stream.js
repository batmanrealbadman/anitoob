import axios from 'axios';

// Cache for stream URLs to reduce API calls
const streamCache = new Map();
const CACHE_TTL = 60 * 60 * 1000; // 1 hour cache

export default async (req, res) => {
  const { id, type, episode } = req.query;
  
  try {
    // Validate input
    if (!id || !type || !episode) {
      return res.status(400).json({ 
        success: false,
        error: "Missing required parameters" 
      });
    }

    const cacheKey = `${type}-${id}-${episode}`;
    
    // Check cache first
    if (streamCache.has(cacheKey)) {
      const cachedData = streamCache.get(cacheKey);
      if (Date.now() - cachedData.timestamp < CACHE_TTL) {
        return res.json(cachedData.data);
      }
    }

    let responseData;
    
    if (type === 'anime') {
      responseData = await getAnimeStream(id, episode);
    } else if (type === 'manga') {
      responseData = await getMangaPages(id, episode);
    } else {
      return res.status(400).json({ 
        success: false,
        error: "Invalid media type" 
      });
    }

    // Cache the response
    streamCache.set(cacheKey, {
      data: responseData,
      timestamp: Date.now()
    });

    res.json(responseData);
  } catch (error) {
    res.status(500).json({ 
      success: false,
      error: "Stream failed",
      details: error.message 
    });
  }
};

async function getAnimeStream(animeId, episodeNumber) {
  try {
    // Try Gogoanime first
    const gogoResponse = await axios.get(
      `https://api.consumet.org/anime/gogoanime/watch/${animeId}-episode-${episodeNumber}`,
      { timeout: 5000 }
    );

    if (gogoResponse.data?.sources?.length > 0) {
      return {
        success: true,
        type: 'anime',
        sources: gogoResponse.data.sources.map(source => ({
          url: source.url,
          quality: source.quality,
          isM3U8: source.isM3U8
        })),
        subtitles: gogoResponse.data.subtitles || [],
        headers: {
          Referer: 'https://gogoanime3.net/',
          'User-Agent': 'Mozilla/5.0'
        }
      };
    }
  } catch (gogoError) {
    console.warn("Gogoanime failed, trying Zoro...");
  }

  // Fallback to Zoro if Gogoanime fails
  try {
    const zoroResponse = await axios.get(
      `https://api.consumet.org/anime/zoro/watch?episodeId=${animeId}-episode-${episodeNumber}`,
      { timeout: 5000 }
    );

    return {
      success: true,
      type: 'anime',
      sources: zoroResponse.data.sources?.map(source => ({
        url: source.url,
        quality: source.quality,
        isM3U8: source.isM3U8
      })) || [],
      subtitles: zoroResponse.data.subtitles || [],
      headers: {
        Referer: 'https://zoro.to/',
        'User-Agent': 'Mozilla/5.0'
      }
    };
  } catch (zoroError) {
    throw new Error("All streaming providers failed");
  }
}

async function getMangaPages(mangaId, chapterNumber) {
  // In a production app, you would fetch from a manga API
  // This is a simulation with placeholder pages
  
  return {
    success: true,
    type: 'manga',
    pages: Array.from({ length: 20 }, (_, i) => ({
      url: `https://placeholder.manga.site/${mangaId}/${chapterNumber}/${i+1}.jpg`,
      page: i+1,
      width: 800,
      height: 1200,
      fallbackUrl: `https://via.placeholder.com/800x1200?text=${mangaId}+Ch${chapterNumber}+Pg${i+1}`
    })),
    totalPages: 20
  };
}