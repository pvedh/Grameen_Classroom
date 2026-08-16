import mongoose from 'mongoose';
const userSchema=new mongoose.Schema({
  name:{type:String,required:true,trim:true,minlength:2,maxlength:80}, email:{type:String,required:true,unique:true,lowercase:true,trim:true,index:true},
  passwordHash:{type:String,required:true,select:false}, role:{type:String,enum:['student','teacher','admin'],default:'student',index:true},
  grade:{type:String,trim:true,default:''}, subjects:{type:[String],default:[]}, learningPace:{type:String,enum:['slow','medium','fast'],default:'medium'},
  learningGoal:{type:String,trim:true,maxlength:200,default:''}, preferredLanguage:{type:String,trim:true,default:'English'}, weeklyStudyGoal:{type:Number,min:0,max:168,default:5},
  isActive:{type:Boolean,default:true}
},{timestamps:true});
export default mongoose.model('User',userSchema);
