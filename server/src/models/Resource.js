import mongoose from 'mongoose';
const resourceSchema=new mongoose.Schema({
 title:{type:String,required:true,trim:true,maxlength:180}, description:{type:String,trim:true,maxlength:2000}, subject:{type:String,required:true,index:true}, grade:{type:String,index:true}, type:{type:String,enum:['pdf','notes','textbook','worksheet','video','link','other'],default:'notes'},
 source:{type:String,enum:['internal','ncert','youtube','open-library','open-textbook','openstax','mit-ocw','wikipedia','gutenberg','internet-archive','other'],default:'internal'}, url:{type:String,trim:true}, filePath:{type:String}, fileSize:{type:Number}, language:{type:String,default:'English'}, difficulty:{type:String,enum:['beginner','intermediate','advanced'],default:'beginner'}, tags:{type:[String],default:[]}, uploadedBy:{type:mongoose.Schema.Types.ObjectId,ref:'User'}, published:{type:Boolean,default:false,index:true}
},{timestamps:true});
resourceSchema.index({title:'text',description:'text',subject:'text',tags:'text'});
export default mongoose.model('Resource',resourceSchema);
