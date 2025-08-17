const ANILIST_ENDPOINT = "https://graphql.anilist.co";

export default async (req, res) => {
  const { id, type } = req.query;

  try {
    if (!id || !type) {
      return res.status(400).json({ 
        success: false,
        error: "Missing ID or type parameter" 
      });
    }

    let mediaInfo;
    
    if (type === 'anime') {
      mediaInfo = await getAnimeInfo(id);
    } else if (type === 'manga') {
      mediaInfo = await getMangaInfo(id);
    } else {
      return res.status(400).json({ 
        success: false,
        error: "Invalid media type" 
      });
    }

    res.setHeader('Cache-Control', 's-maxage=86400, stale-while-revalidate=3600');
    res.json({
      success: true,
      data: mediaInfo
    });
  } catch (error) {
    res.status(500).json({ 
      success: false,
      error: "Info fetch failed",
      details: error.message 
    });
  }
};

async function getAnimeInfo(animeId) {
  // First try Jikan API
  try {
    const jikanResponse = await fetch(`https://api.jikan.moe/v4/anime/${animeId}/full`);
    const jikanData = await jikanResponse.json();
    
    if (jikanData.data) {
      return formatAnimeData(jikanData.data);
    }
  } catch (jikanError) {
    console.warn("Jikan API failed, trying AniList...");
  }

  // Fallback to AniList
  const anilistQuery = `
    query ($id: Int) {
      Media(id: $id, type: ANIME) {
        id
        title {
          romaji
          english
          native
        }
        description
        coverImage {
          extraLarge
          large
        }
        bannerImage
        episodes
        duration
        status
        averageScore
        startDate {
          year
          month
          day
        }
        endDate {
          year
          month
          day
        }
        genres
        studios {
          nodes {
            name
          }
        }
        characters {
          nodes {
            name {
              full
            }
            image {
              large
            }
          }
        }
        relations {
          edges {
            relationType
            node {
              id
              title {
                romaji
                english
              }
              type
              format
            }
          }
        }
      }
    }
  `;

  const response = await fetch(ANILIST_ENDPOINT, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Accept": "application/json"
    },
    body: JSON.stringify({
      query: anilistQuery,
      variables: { id: parseInt(animeId) }
    })
  });

  const { data } = await response.json();
  return formatAnimeData(data.Media, true);
}

function formatAnimeData(data, fromAnilist = false) {
  return {
    id: fromAnilist ? data.id : data.mal_id,
    title: fromAnilist ? (data.title.english || data.title.romaji) : data.title,
    type: 'anime',
    image: fromAnilist ? (data.coverImage?.extraLarge || data.coverImage?.large) : data.images?.jpg?.large_image_url,
    bannerImage: fromAnilist ? data.bannerImage : null,
    episodes: data.episodes,
    score: fromAnilist ? data.averageScore : data.score,
    year: fromAnilist ? data.startDate?.year : data.year,
    status: data.status,
    synopsis: fromAnilist ? data.description : data.synopsis,
    genres: data.genres || [],
    duration: data.duration,
    studios: fromAnilist 
      ? (data.studios?.nodes?.map(s => s.name) || [])
      : (data.studios?.map(s => s.name) || []),
    characters: fromAnilist
      ? (data.characters?.nodes?.map(c => ({
          name: c.name.full,
          image: c.image.large
        })) || [])
      : [],
    relations: fromAnilist
      ? (data.relations?.edges?.map(r => ({
          type: r.relationType,
          id: r.node.id,
          title: r.node.title.english || r.node.title.romaji,
          mediaType: r.node.type,
          format: r.node.format
        })) || [])
      : []
  };
}

async function getMangaInfo(mangaId) {
  const query = `
    query ($id: Int) {
      Media(id: $id, type: MANGA) {
        id
        title {
          romaji
          english
          native
        }
        description
        coverImage {
          extraLarge
          large
        }
        bannerImage
        chapters
        volumes
        status
        averageScore
        startDate {
          year
          month
          day
        }
        endDate {
          year
          month
          day
        }
        genres
        characters {
          nodes {
            name {
              full
            }
            image {
              large
            }
          }
        }
        relations {
          edges {
            relationType
            node {
              id
              title {
                romaji
                english
              }
              type
              format
            }
          }
        }
      }
    }
  `;

  const response = await fetch(ANILIST_ENDPOINT, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Accept": "application/json"
    },
    body: JSON.stringify({
      query,
      variables: { id: parseInt(mangaId) }
    })
  });

  const { data } = await response.json();
  
  return {
    id: data.Media.id,
    title: data.Media.title.english || data.Media.title.romaji || data.Media.title.native,
    type: 'manga',
    image: data.Media.coverImage.extraLarge || data.Media.coverImage.large,
    bannerImage: data.Media.bannerImage,
    chapters: data.Media.chapters,
    volumes: data.Media.volumes,
    score: data.Media.averageScore,
    year: data.Media.startDate?.year,
    status: data.Media.status,
    synopsis: data.Media.description,
    genres: data.Media.genres || [],
    characters: data.Media.characters?.nodes?.map(c => ({
      name: c.name.full,
      image: c.image.large
    })) || [],
    relations: data.Media.relations?.edges?.map(r => ({
      type: r.relationType,
      id: r.node.id,
      title: r.node.title.english || r.node.title.romaji,
      mediaType: r.node.type,
      format: r.node.format
    })) || []
  };
}