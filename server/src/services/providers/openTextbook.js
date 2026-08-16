export async function searchOpenTextbooks(query, limit = 8) {
  const url = `https://open.umn.edu/opentextbooks/textbooks.json?q=${encodeURIComponent(query)}&page=1`;
  const res = await fetch(url, { headers: { 'User-Agent': 'GrameenClassroom/1.0' } });
  if (!res.ok) throw new Error(`Open Textbook Library: ${res.status}`);
  const data = await res.json();
  const books = Array.isArray(data) ? data : (data.textbooks || data.results || []);
  return books.slice(0, limit).map((b) => ({
    externalId: String(b.id ?? b.uuid ?? b.slug ?? b.title),
    title: b.title || 'Open textbook',
    description: b.description || b.short_description || 'Open textbook from the Open Textbook Library',
    subject: b.subjects?.[0]?.name || b.subject || 'General',
    type: 'textbook', source: 'open-textbook',
    url: b.url || b.link || (b.id ? `https://open.umn.edu/opentextbooks/textbooks/${b.id}` : 'https://open.umn.edu/opentextbooks/'),
    thumbnail: b.cover_url || b.image_url || null,
    metadata: { license: b.license || null, publisher: b.publisher || null }
  }));
}
