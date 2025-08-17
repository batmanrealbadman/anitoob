const ANILIST_ENDPOINT = "https://graphql.anilist.co";

const SEARCH_QUERY = `
  query ($search: String, $page: Int) {
    Page(page: $page, perPage: 12) {
      pageInfo {
        total
        currentPage
        lastPage
        hasNextPage
      }
      media(search: $search, type: MANGA) {
        id
        title {
          romaji
          english
          native
        }
        coverImage {
          extraLarge
          large
        }
        chapters
        status
        averageScore
        startDate {
          year
        }
        description
        genres
        siteUrl
      }
    }
  }
`;

export default async (req, res) => {
  const { query, page = 1 } = req.query;

  try {
    const response = await fetch(ANILIST_ENDPOINT, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Accept": "application/json"
      },
      body: JSON.stringify({
        query: SEARCH_QUERY,
        variables: { 
          search: query,
          page: parseInt(page)
        }
      })
    });
    
    const { data } = await response.json();
    
    res.setHeader('Cache-Control', 's-maxage=3600, stale-while-revalidate=1800');
    res.json({
      success: true,
      results: data.Page.media.map(item => ({
        id: item.id,
        title: item.title.english || item.title.romaji || item.title.native,
        image: item.coverImage.extraLarge || item.coverImage.large,
        type: 'manga',
        chapters: item.chapters,
        score: item.averageScore,
        year: item.startDate?.year,
        url: item.siteUrl,
        synopsis: item.description,
        status: item.status,
        genres: item.genres || []
      })),
      pagination: data.Page.pageInfo
    });
    
  } catch (error) {
    res.status(500).json({ 
      success: false,
      error: "Manga search failed",
      details: error.message 
    });
  }
};