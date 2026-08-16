export async function searchOpenLibrary(query, limit = 8) {
  const url = `https://openlibrary.org/search.json?q=${encodeURIComponent(query)}&limit=${limit}&fields=key,title,author_name,first_publish_year,cover_i,subject`;
  const res = await fetch(url, { headers: { 'User-Agent': 'GrameenClassroom/1.0 (educational project)' } });
  if (!res.ok) throw new Error(`Open Library: ${res.status}`);
  const data = await res.json();
  return (data.docs || []).map((b) => ({
    externalId: b.key,
    title: b.title || 'Untitled book',
    description: b.subject?.slice(0, 3)?.join(', ') || 'Open Library book',
    subject: b.subject?.[0] || 'General',
    type: 'textbook', source: 'open-library',
    url: b.key ? `https://openlibrary.org${b.key}` : 'https://openlibrary.org/',
    thumbnail: b.cover_i ? `https://covers.openlibrary.org/b/id/${b.cover_i}-M.jpg` : null,
    metadata: { authors: b.author_name || [], year: b.first_publish_year || null }
  }));
}
