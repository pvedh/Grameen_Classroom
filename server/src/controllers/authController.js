import bcrypt from 'bcryptjs';
import User from '../models/User.js';
import { asyncHandler, fail, ok } from '../utils/api.js';
import { signAccessToken, signRefreshToken, verifyRefreshToken, refreshCookieOptions } from '../utils/tokens.js';
const publicUser=u=>({id:u._id,name:u.name,email:u.email,role:u.role,grade:u.grade,subjects:u.subjects,learningPace:u.learningPace,learningGoal:u.learningGoal,preferredLanguage:u.preferredLanguage,weeklyStudyGoal:u.weeklyStudyGoal});
function setRefresh(res,user){res.cookie('refreshToken',signRefreshToken(user),{...refreshCookieOptions,maxAge:7*24*60*60*1000});}
export const register=asyncHandler(async(req,res)=>{
 const {name,email,password,grade,subjects,learningPace,learningGoal,preferredLanguage,weeklyStudyGoal}=req.body;
 if(!name||!email||!password) throw fail('Name, email and password are required');
 if(password.length<8) throw fail('Password must contain at least 8 characters');
 if(await User.exists({email:email.toLowerCase()})) throw fail('Email is already registered',409);
 const passwordHash=await bcrypt.hash(password,12); const user=await User.create({name,email,passwordHash,grade,subjects,learningPace,learningGoal,preferredLanguage,weeklyStudyGoal}); setRefresh(res,user);
 return ok(res,{user:publicUser(user),accessToken:signAccessToken(user)},201);
});
export const login=asyncHandler(async(req,res)=>{const {email,password}=req.body;if(!email||!password) throw fail('Email and password are required'); const user=await User.findOne({email:email.toLowerCase()}).select('+passwordHash'); if(!user||!user.isActive||!(await bcrypt.compare(password,user.passwordHash))) throw fail('Invalid email or password',401); setRefresh(res,user); return ok(res,{user:publicUser(user),accessToken:signAccessToken(user)});});
export const refresh=asyncHandler(async(req,res)=>{const token=req.cookies.refreshToken;if(!token) throw fail('Refresh token missing',401);let payload;try{payload=verifyRefreshToken(token)}catch{throw fail('Refresh token expired or invalid',401)} const user=await User.findById(payload.sub);if(!user||!user.isActive) throw fail('User account unavailable',401);setRefresh(res,user);return ok(res,{accessToken:signAccessToken(user),user:publicUser(user)});});
export const logout=asyncHandler(async(req,res)=>{res.clearCookie('refreshToken',refreshCookieOptions);return ok(res,{message:'Logged out'});});
