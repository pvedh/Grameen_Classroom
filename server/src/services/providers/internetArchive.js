export async function searchInternetArchive(query, limit = 8) {
  const fields = 'identifier,title,description,creator,year,mediatype';
  const url = `https://archive.org/advancedsearch.php?q=${encodeURIComponent(query)}&fl[]=${fields.split(',').join('&fl[]=')}&rows=${limit}&page=1&output=json`;
  const res = await fetch(url, { headers: { 'User-Agent': 'GrameenClassroom/1.0' } });
  if (!res.ok) throw new Error(`Internet Archive: ${res.status}`);
  const data = await res.json();
  return (data.response?.docs || []).map((x) => ({
    externalId: x.identifier, title: x.title || 'Internet Archive item', description: Array.isArray(x.description) ? x.description[0] : (x.description || 'Digital library resource'),
    subject: 'General', type: x.mediatype === 'texts' ? 'textbook' : x.mediatype === 'movies' ? 'video' : x.mediatype === 'audio' ? 'link' : 'link', source: 'internet-archive',
    url: `https://archive.org/details/${x.identifier}`, thumbnail: null,
    metadata: { creator: x.creator || null, year: x.year || null, mediaType: x.mediatype || null }
  }));
}
