export async function searchGutendex(query, limit = 8) {
  const url = `https://gutendex.com/books/?search=${encodeURIComponent(query)}&page=1`;
  const res = await fetch(url, { headers: { 'User-Agent': 'GrameenClassroom/1.0' } });
  if (!res.ok) throw new Error(`Gutendex: ${res.status}`);
  const data = await res.json();
  return (data.results || []).slice(0, limit).map((b) => ({
    externalId: String(b.id), title: b.title, description: b.subjects?.slice(0, 3)?.join(', ') || 'Project Gutenberg public-domain ebook',
    subject: b.subjects?.[0] || 'General', type: 'textbook', source: 'gutenberg',
    url: b.formats?.['text/html'] || b.formats?.['application/epub+zip'] || `https://www.gutenberg.org/ebooks/${b.id}`,
    thumbnail: b.formats?.['image/jpeg'] || null,
    metadata: { authors: b.authors || [], languages: b.languages || [], downloads: b.download_count || 0 }
  }));
}
