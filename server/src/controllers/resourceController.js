import Resource from '../models/Resource.js';
import Activity from '../models/Activity.js';
import User from '../models/User.js';
import { asyncHandler, fail, ok } from '../utils/api.js';
import { rankResources } from '../services/recommendation.js';
import { searchOpenResources, providerInfo } from '../services/openResourceSearch.js';
import { recommendForProfile } from '../services/aiRecommendation.js';

export const list = asyncHandler(async (req, res) => {
  const { subject, grade, type, language, source, q } = req.query;
  const filter = { published: true };
  if (subject) filter.subject = subject;
  if (grade) filter.grade = grade;
  if (type) filter.type = type;
  if (language) filter.language = language;
  if (source) filter.source = source;
  if (q) filter.$text = { $search: q };
  const resources = await Resource.find(filter).sort({ createdAt: -1 }).limit(100);
  return ok(res, { resources });
});

export const providers = asyncHandler(async (_req, res) => ok(res, { providers: providerInfo.map(p => p.id === 'youtube' ? { ...p, configured: Boolean(process.env.YOUTUBE_API_KEY) } : p) }));

export const search = asyncHandler(async (req, res) => {
  const { query = '', sources = [], limit = 8, includeVideos = true } = req.body;
  const cleanQuery = String(query).trim();
  if (!cleanQuery) throw fail('Search query is required');
  const profile = await User.findById(req.auth.sub).lean();
  const internal = await Resource.find({ published: true }).limit(250).lean();
  const rankedInternal = rankResources(internal, profile, cleanQuery).slice(0, 20).map(r => ({ ...r, external: false }));
  const external = await searchOpenResources(cleanQuery, { sources: Array.isArray(sources) ? sources : [], limit: Math.min(Number(limit) || 8, 12), includeVideos: includeVideos !== false });
  const all = [...rankedInternal, ...external.resources.map(r => ({ ...r, external: true }))];
  const aiRanked = await recommendForProfile({ profile, resources: all, query: cleanQuery });

  // Pick one YouTube video to feature inside Grameen Classroom. This is a
  // transparent heuristic, not a claim that it is objectively the world's best video.
  const youtubeCandidates = aiRanked.filter(r => r.source === 'youtube' && r.externalId && !String(r.externalId).startsWith('youtube-search:'));
  const bestVideo = youtubeCandidates.length
    ? youtubeCandidates
        .map((v, index) => {
          const views = Number(v.metadata?.views || 0);
          const likes = Number(v.metadata?.likes || 0);
          const duration = Number(v.metadata?.durationSeconds || 0);
          const viewScore = Math.min(12, Math.log10(views + 1) * 2.2);
          const engagementScore = views > 0 ? Math.min(8, (likes / views) * 100 * 0.8) : 0;
          const durationScore = duration >= 180 && duration <= 1800 ? 5 : duration > 0 ? 2 : 0;
          const classroomScore = Math.min(75, Number(v.aiScore || 0) * 0.75);
          return { ...v, featuredScore: Math.round((classroomScore + viewScore + engagementScore + durationScore + Math.max(0, 3-index*0.5))*100)/100 };
        })
        .sort((a,b)=>b.featuredScore-a.featuredScore)[0]
    : null;

  const resources = aiRanked.map(r => ({ ...r, featuredVideo: Boolean(bestVideo && r.externalId === bestVideo.externalId && r.source === 'youtube') }));
  return ok(res, {
    query: cleanQuery,
    resources,
    featuredVideo: bestVideo ? { ...bestVideo, featuredVideo: true } : null,
    providerErrors: external.errors,
    ai: { enabled: true, rankedBy: 'profile + semantic similarity + learning history', youtubeSelection: 'AI relevance + engagement + useful duration' }
  });
});

export const create = asyncHandler(async (req, res) => {
  const { title, description, subject, grade, type, source, url, language, difficulty, tags, published } = req.body;
  if (!title || !subject) throw fail('Title and subject are required');
  const r = await Resource.create({ title, description, subject, grade, type, source, url, language, difficulty, tags, uploadedBy: req.auth.sub, published: Boolean(published) });
  return ok(res, { resource: r }, 201);
});

export const publish = asyncHandler(async (req, res) => {
  const r = await Resource.findByIdAndUpdate(req.params.id, { published: true }, { new: true });
  if (!r) throw fail('Resource not found', 404);
  return ok(res, { resource: r });
});

export const track = asyncHandler(async (req, res) => {
  const { action, duration, metadata } = req.body;
  const r = await Resource.findById(req.params.id);
  if (!r) throw fail('Resource not found', 404);
  await Activity.create({ user: req.auth.sub, resource: r._id, action, duration, metadata });
  return ok(res, { message: 'Activity recorded' });
});
