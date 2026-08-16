export const asyncHandler = (fn) => (req,res,next) => Promise.resolve(fn(req,res,next)).catch(next);
export const ok = (res, data, status=200) => res.status(status).json({ success:true, data });
export const fail = (message, status=400, details) => { const e = new Error(message); e.status=status; e.details=details; return e; };
