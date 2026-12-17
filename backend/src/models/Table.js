import mongoose from 'mongoose';
const tableSchema = new mongoose.Schema({
  hotel_id: { type: mongoose.Schema.Types.ObjectId, ref:'Hotel' },
  capacity: Number,
  status: { type:String, enum:['Available','Reserved'], default:'Available' }
});
export default mongoose.model('Table', tableSchema);
