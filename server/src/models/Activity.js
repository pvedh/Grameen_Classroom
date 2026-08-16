import mongoose from 'mongoose';
const schema=new mongoose.Schema({user:{type:mongoose.Schema.Types.ObjectId,ref:'User',required:true,index:true},resource:{type:mongoose.Schema.Types.ObjectId,ref:'Resource'},action:{type:String,enum:['login','view','download','complete','quiz_attempt'],required:true},duration:{type:Number,min:0,default:0},metadata:{type:mongoose.Schema.Types.Mixed,default:{} }},{timestamps:true});
schema.index({user:1,createdAt:-1}); export default mongoose.model('Activity',schema);
