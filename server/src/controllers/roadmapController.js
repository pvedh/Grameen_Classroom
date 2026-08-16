import User from '../models/User.js';
import { asyncHandler, fail, ok } from '../utils/api.js';
import { buildRoadmap } from '../services/roadmap.js';
export const me = asyncHandler(async (req,res)=>{ const profile=await User.findById(req.auth.sub).lean(); if(!profile) throw fail('User not found',404); return ok(res,{roadmap:await buildRoadmap(profile)}); });
