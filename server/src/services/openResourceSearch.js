import { env } from '../config/env.js';
import { searchOpenLibrary } from './providers/openLibrary.js';
import { searchOpenTextbooks } from './providers/openTextbook.js';
import { searchWikipedia } from './providers/wikipedia.js';
import { searchGutendex } from './providers/gutendex.js';
import { searchInternetArchive } from './providers/internetArchive.js';
import { searchYouTube } from './providers/youtube.js';
import { openCatalogLinks } from './providers/openWebCatalogs.js';
import { searchNCERT } from './providers/ncert.js';

const providers = [
  ['ncert', searchNCERT], ['open-library', searchOpenLibrary], ['open-textbook', searchOpenTextbooks], ['wikipedia', searchWikipedia],
  ['gutenberg', searchGutendex], ['internet-archive', searchInternetArchive]
];

export const providerInfo = [
  { id: 'internal', name: 'Grameen Classroom', requiresKey: false },
  { id: 'ncert', name: 'NCERT Official Textbooks', requiresKey: false },
  { id: 'open-library', name: 'Open Library', requiresKey: false },
  { id: 'open-textbook', name: 'Open Textbook Library', requiresKey: false },
  { id: 'openstax', name: 'OpenStax', requiresKey: false },
  { id: 'mit-ocw', name: 'MIT OpenCourseWare', requiresKey: false },
  { id: 'wikipedia', name: 'Wikipedia / Wikimedia', requiresKey: false },
  { id: 'gutenberg', name: 'Project Gutenberg', requiresKey: false },
  { id: 'internet-archive', name: 'Internet Archive', requiresKey: false },
  { id: 'youtube', name: 'YouTube Education', requiresKey: true }
];

export async function searchOpenResources(query, { sources = [], limit = 8, includeVideos = true } = {}) {
  const selected = sources.length ? new Set(sources) : new Set(providerInfo.map(p => p.id));
  const jobs = providers.filter(([id]) => selected.has(id)).map(async ([id, fn]) => {
    try { return await fn(query, limit); }
    catch (error) { return { __error: { source: id, message: error.message } }; }
  });
  if (selected.has('youtube') && includeVideos) jobs.push(searchYouTube(query, env.youtubeApiKey, limit));
  const results = (await Promise.all(jobs)).flat();
  if (selected.has('openstax') || selected.has('mit-ocw')) {
    const links = openCatalogLinks(query).filter(x => selected.has(x.source));
    results.push(...links);
  }
  return { resources: results.filter(x => !x.__error), errors: results.filter(x => x.__error).map(x => x.__error) };
}
