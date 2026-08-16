export function openCatalogLinks(query) {
  const q = encodeURIComponent(query);
  return [
    { externalId: `openstax:${q}`, title: `Search OpenStax for “${query}”`, description: 'Free, openly licensed textbooks and learning resources.', subject: 'General', type: 'link', source: 'openstax', url: `https://openstax.org/search?query=${q}`, thumbnail: null, metadata: {} },
    { externalId: `mitocw:${q}`, title: `Search MIT OpenCourseWare for “${query}”`, description: 'Free and open MIT course materials, lectures, assignments and exams.', subject: 'General', type: 'link', source: 'mit-ocw', url: `https://ocw.mit.edu/search/?q=${q}`, thumbnail: null, metadata: {} }
  ];
}
