import 'dotenv/config';
import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import User from '../src/models/User.js';

async function main() {
  const { MONGO_URI, MANAGER_NAME, MANAGER_EMAIL, MANAGER_PASSWORD } = process.env;
  if (!MONGO_URI || !MANAGER_EMAIL || !MANAGER_PASSWORD || MANAGER_PASSWORD.length < 12) {
    throw new Error('Set MONGO_URI, MANAGER_EMAIL and a MANAGER_PASSWORD of at least 12 characters in backend/.env.');
  }
  await mongoose.connect(MONGO_URI);
  const email = MANAGER_EMAIL.toLowerCase().trim();
  const password = await bcrypt.hash(MANAGER_PASSWORD, 12);
  await User.findOneAndUpdate(
    { email },
    { name: MANAGER_NAME || 'Restaurant Manager', email, password, role: 'manager' },
    { upsert: true, new: true, runValidators: true, setDefaultsOnInsert: true }
  );
  console.log(`Manager account ready for ${email}.`);
  await mongoose.disconnect();
}
main().catch(async (error) => {
  console.error(error.message);
  await mongoose.disconnect().catch(() => {});
  process.exit(1);
});
