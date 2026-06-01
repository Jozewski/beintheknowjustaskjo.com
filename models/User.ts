import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IUser extends Document {
  email:                   string;
  passwordHash:            string;
  plan:                    'guest' | 'registered';
  preferredLanguage:       string;
  statePreference?:        string;
  jurisdictionPreference?: 'federal' | 'state';
  createdAt:               Date;
  updatedAt:               Date;
}

const UserSchema = new Schema<IUser>(
  {
    email:                   { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash:            { type: String, required: true },
    plan:                    { type: String, enum: ['guest', 'registered'], default: 'registered' },
    preferredLanguage:       { type: String, default: 'en' },
    statePreference:         { type: String },
    jurisdictionPreference:  { type: String, enum: ['federal', 'state'] },
  },
  { timestamps: true }
);

const User: Model<IUser> =
  mongoose.models.User ?? mongoose.model<IUser>('User', UserSchema);

export default User;
