import { getYouTubeCache, setYouTubeCache, isYouTubeQuotaBlocked, blockYouTubeQuota } from '../youtubeCache.js';

function fallback(query, reason = null) {
  return [{
    externalId: `youtube-search:${encodeURIComponent(query)}`,
    title: `Find educational videos for “${query}”`,
    description: reason ? 'Live YouTube API results are unavailable.' : 'Search educational videos on YouTube.',
    subject: 'General', type: 'video', source: 'youtube',
    url: `https://www.youtube.com/results?search_query=${encodeURIComponent(`${query} educational tutorial`)}`,
    thumbnail: null,
    metadata: { fallback: true, apiAvailable: false, reason }
  }];
}

function durationSeconds(iso = '') {
  const m = String(iso).match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/);
  if (!m) return 0;
  return Number(m[1]||0)*3600 + Number(m[2]||0)*60 + Number(m[3]||0);
}

export async function searchYouTube(query, apiKey, limit = 8) {
  const cached = getYouTubeCache(query);
  if (cached) return cached.slice(0, limit).map(v => ({ ...v, metadata: { ...(v.metadata || {}), cacheReason: 'cached-for-fast-learning' } }));
  if (!apiKey) return fallback(query, 'YOUTUBE_API_KEY is not configured');
  if (isYouTubeQuotaBlocked()) return fallback(query, 'YouTube quota temporarily exhausted; no cached result for this topic');
  try {
    const searchUrl = new URL('https://www.googleapis.com/youtube/v3/search');
    searchUrl.searchParams.set('part','snippet');
    searchUrl.searchParams.set('type','video');
    searchUrl.searchParams.set('videoEmbeddable','true');
    searchUrl.searchParams.set('safeSearch','strict');
    searchUrl.searchParams.set('order','relevance');
    searchUrl.searchParams.set('maxResults',String(Math.min(Math.max(Number(limit)||8,1),12)));
    searchUrl.searchParams.set('q',`${query} educational`);
    searchUrl.searchParams.set('key',apiKey);
    const searchRes = await fetch(searchUrl);
    const searchData = await searchRes.json().catch(() => ({}));
    if (!searchRes.ok) {
      const reason = searchData?.error?.errors?.[0]?.reason || searchData?.error?.status || `HTTP ${searchRes.status}`;
      if (reason === 'rateLimitExceeded' || searchData?.error?.errors?.some(e => e.reason === 'quotaExceeded' || e.reason === 'dailyLimitExceeded')) blockYouTubeQuota();
      console.warn(`YouTube API unavailable (${reason}); using cached/fallback result.`);
      return getYouTubeCache(query) || fallback(query, reason);
    }
    const ids = (searchData.items||[]).map(x=>x.id?.videoId).filter(Boolean);
    if (!ids.length) return fallback(query, 'No live YouTube results');

    const detailsUrl = new URL('https://www.googleapis.com/youtube/v3/videos');
    detailsUrl.searchParams.set('part','snippet,statistics,contentDetails');
    detailsUrl.searchParams.set('id',ids.join(','));
    detailsUrl.searchParams.set('key',apiKey);
    const detailsRes = await fetch(detailsUrl);
    const detailsData = await detailsRes.json().catch(() => ({}));
    const details = new Map((detailsData.items||[]).map(v=>[v.id,v]));

    const mapped = (searchData.items||[]).map((v,index)=>{
      const id=v.id.videoId; const d=details.get(id); const stats=d?.statistics||{};
      const views=Number(stats.viewCount||0); const likes=Number(stats.likeCount||0);
      const duration=durationSeconds(d?.contentDetails?.duration);
      const snippet=d?.snippet||v.snippet||{};
      return {
        externalId:id,title:snippet.title||'Educational video',description:snippet.description||'Educational video',
        subject:'General',type:'video',source:'youtube',url:`https://www.youtube.com/watch?v=${id}`,
        embedUrl:`https://www.youtube.com/embed/${id}?rel=0&modestbranding=1`,
        thumbnail:snippet.thumbnails?.high?.url||snippet.thumbnails?.medium?.url||snippet.thumbnails?.default?.url||null,
        metadata:{channel:snippet.channelTitle||null,publishedAt:snippet.publishedAt||null,views,likes,durationSeconds:duration,searchPosition:index+1,live:true}
      };
    });
    setYouTubeCache(query, mapped);
    return mapped;
  } catch (error) {
    console.warn(`YouTube request failed (${error.message}); using cached/fallback result.`);
    return getYouTubeCache(query) || fallback(query,error.message);
  }
}
