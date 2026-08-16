import { verifyAccessToken } from '../utils/tokens.js';
export function authenticate(req,res,next){
  const header=req.get('authorization');
  if(!header?.startsWith('Bearer ')) return res.status(401).json({success:false,message:'Authentication required'});
  try { req.auth=verifyAccessToken(header.slice(7)); next(); }
  catch { return res.status(401).json({success:false,message:'Invalid or expired access token'}); }
}
export const authorize = (...roles) => (req,res,next) => roles.includes(req.auth.role) ? next() : res.status(403).json({success:false,message:'Insufficient permissions'});
