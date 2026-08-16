export function notFound(req,res){ res.status(404).json({success:false,message:`Route not found: ${req.method} ${req.originalUrl}`}); }
export function errorHandler(err,req,res,next){
  console.error(err);
  if(err.code===11000) return res.status(409).json({success:false,message:'A record with this value already exists'});
  if(err.name==='ValidationError') return res.status(400).json({success:false,message:'Validation failed',details:Object.values(err.errors).map(e=>e.message)});
  if(err.name==='MulterError') return res.status(400).json({success:false,message:err.message});
  res.status(err.status||500).json({success:false,message:err.message||'Internal server error'});
}
