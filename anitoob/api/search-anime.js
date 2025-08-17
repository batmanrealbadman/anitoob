export default async (req, res) => {
  const { query } = req.query;

  try {
    const response = await fetch(
      `https://api.jikan.moe/v4/anime?q=${encodeURIComponent(query)}&limit=12`
    );
    
    const data = await response.json();
    
    res.setHeader('Cache-Control', 's-maxage=3600, stale-while-revalidate=1800');
    res.json({
      success: true,
      results: data.data.map(item => ({
        id: item.mal_id,
        title: item.title,
        image: item.images.jpg.large_image_url,
        type: 'anime',
        episodes: item.episodes,
        score: item.score,
        year: item.year,
        url: item.url,
        synopsis: item.synopsis,
        status: item.status,
        rating: item.rating,
        genres: item.genres?.map(g => g.name) || []
      })),
      pagination: data.pagination
    });
    
  } catch (error) {
    res.status(500).json({ 
      success: false,
      error: "Anime search failed",
      details: error.message 
    });
  }
};