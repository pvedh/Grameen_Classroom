import mongoose from 'mongoose';
const schema=new mongoose.Schema({student:{type:mongoose.Schema.Types.ObjectId,ref:'User',required:true,index:true},summary:String,strengths:[String],weakAreas:[String],recommendations:[String],usageInsights:[String],generatedBy:{type:String,enum:['rule-based','ai'],default:'rule-based'}},{timestamps:true}); export default mongoose.model('Report',schema);
