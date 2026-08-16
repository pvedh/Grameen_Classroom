export async function searchWikipedia(query, limit = 8) {
  const searchUrl = `https://en.wikipedia.org/w/rest.php/v1/search/page?q=${encodeURIComponent(query)}&limit=${limit}`;
  const res = await fetch(searchUrl, { headers: { 'User-Agent': 'GrameenClassroom/1.0 (educational project)' } });
  if (!res.ok) throw new Error(`Wikipedia: ${res.status}`);
  const data = await res.json();
  return (data.pages || []).map((p) => ({
    externalId: String(p.id), title: p.title, description: p.description || p.excerpt?.replace(/<[^>]+>/g, '') || 'Wikipedia educational article',
    subject: p.description || 'General', type: 'link', source: 'wikipedia',
    url: p.content_urls?.desktop?.page || `https://en.wikipedia.org/wiki/${encodeURIComponent(p.key || p.title)}`,
    thumbnail: p.thumbnail?.url || null, metadata: { key: p.key || null }
  }));
}
