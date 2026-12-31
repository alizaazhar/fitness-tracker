import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 80 },
    username: { type: String, required: true, trim: true, minlength: 3, maxlength: 20, match: /^[a-zA-Z0-9_.]+$/ },
    email: { type: String, required: true, trim: true, lowercase: true, maxlength: 120 },
    password: { type: String, required: true, select: false },
    avatar: { type: String, default: '' }, // data URL (<= ~2MB) for now
    bio: { type: String, default: '', maxlength: 200 },
    age: { type: Number, min: 10, max: 100 },
    gender: { type: String, enum: ['', 'Male', 'Female', 'Other'], default: '' },
    height: { type: Number, min: 0, max: 300 }, // cm
    location: { type: String, default: '', maxlength: 80 },
    role: { type: String, enum: ['user', 'admin'], default: 'user' },
    blocked: { type: Boolean, default: false },
    nutritionGoals: {
      calories: { type: Number, min: 1, max: 20000 },
      protein: { type: Number, min: 1, max: 2000 },
      carbs: { type: Number, min: 1, max: 2000 },
      fat: { type: Number, min: 1, max: 2000 },
    },
    settings: { type: mongoose.Schema.Types.Mixed },
    goals: { workoutsPerWeek: { type: Number, min: 1, max: 14 }, targetWeight: { type: Number, min: 20, max: 400 } },
    lastLogin: { type: Date },
  },
  { timestamps: true }
);

// Case-insensitive uniqueness for username and email
userSchema.index({ username: 1 }, { unique: true, collation: { locale: 'en', strength: 2 } });
userSchema.index({ email: 1 }, { unique: true });

userSchema.pre('save', async function hash() {
  if (!this.isModified('password')) return;
  this.password = await bcrypt.hash(this.password, 12);
});

userSchema.methods.matchPassword = function matchPassword(plain) {
  return bcrypt.compare(plain, this.password);
};

userSchema.methods.toPublic = function toPublic() {
  return {
    id: this._id.toString(),
    name: this.name,
    username: this.username,
    email: this.email,
    avatar: this.avatar,
    bio: this.bio,
    age: this.age ?? '',
    gender: this.gender,
    height: this.height ?? '',
    location: this.location,
    role: this.role,
    blocked: this.blocked,
    joined: this.createdAt,
    lastLogin: this.lastLogin,
  };
};

export default mongoose.model('User', userSchema);
