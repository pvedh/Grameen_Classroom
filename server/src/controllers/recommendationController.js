import User from '../models/User.js';
import Resource from '../models/Resource.js';
import { asyncHandler, fail, ok } from '../utils/api.js';
import { getAIStatus, recommendForProfile } from '../services/aiRecommendation.js';
import { searchOpenResources } from '../services/openResourceSearch.js';

export const me = asyncHandler(async (req, res) => {
  const { limit = 12, query = '' } = req.query;
  const profile = await User.findById(req.auth.sub).lean();
  if (!profile) throw fail('User not found', 404);
  const internal = await Resource.find({ published: true }).sort({ createdAt: -1 }).limit(150).lean();

  // If the classroom has not accumulated many internal resources yet,
  // enrich the candidate pool with live open educational resources. This
  // makes the AI recommendation panel useful immediately after signup.
  const profileQuery = [
    profile.grade,
    ...(profile.subjects || []).slice(0, 3),
    profile.learningGoal,
    profile.preferredLanguage
  ].filter(Boolean).join(' ');

  let external = [];
  let providerErrors = [];
  try {
    const result = await searchOpenResources(profileQuery || 'school education', {
      sources: ['ncert', 'open-library', 'open-textbook', 'wikipedia', 'gutenberg', 'internet-archive', 'openstax', 'mit-ocw', 'youtube'],
      limit: 5
    });
    external = result.resources.map(resource => ({
      ...resource,
      grade: resource.grade || profile.grade || '',
      language: resource.language || profile.preferredLanguage || '',
      subject: resource.subject || ((profile.subjects || [])[0] || 'General'),
      published: true
    }));
    providerErrors = result.errors;
  } catch (error) {
    console.warn('OER recommendation enrichment failed:', error.message);
  }

  const resources = [...internal, ...external];
  const ranked = await recommendForProfile({ profile, resources, query: String(query || '').trim() });
  return ok(res, {
    recommendations: ranked.slice(0, Math.min(Number(limit) || 12, 30)),
    providerErrors,
    ai: await getAIStatus(),
    profile: { grade: profile.grade, subjects: profile.subjects, learningGoal: profile.learningGoal, preferredLanguage: profile.preferredLanguage, learningPace: profile.learningPace }
  });
});

export const status = asyncHandler(async (_req, res) => ok(res, { ai: await getAIStatus() }));
