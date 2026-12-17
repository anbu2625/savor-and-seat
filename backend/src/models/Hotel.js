import mongoose from 'mongoose';
const hotelSchema = new mongoose.Schema({
  name: { type: String, required: true },
  location: String,
  inside_image: String,
  outside_image: String,
  menu: [String],
}, { timestamps: true });
export default mongoose.model('Hotel', hotelSchema);
