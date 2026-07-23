/**
 * In-memory user storage (replace with database in production)
 * 
 * User Structure:
 * {
 *   id: number,
 *   email: string,
 *   password: string (hashed),
 *   name: string,
 *   profile: {
 *     age: number,
 *     state: string (Andhra Pradesh, Telangana, etc.),
 *     category: string (General, SC, ST, OBC, EWS),
 *     annualIncome: number,
 *     occupation: string,
 *     gender: string,
 *     phone: string
 *   },
 *   createdAt: Date
 * }
 */
export const users = [];

// TODO: Replace with MongoDB/PostgreSQL in production
// Suggested schema for MongoDB:
/*
const UserSchema = new mongoose.Schema({
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  name: { type: String, required: true },
  profile: {
    age: Number,
    state: String,
    category: String,
    annualIncome: Number,
    occupation: String,
    gender: String,
    phone: String
  },
  createdAt: { type: Date, default: Date.now }
});
*/
