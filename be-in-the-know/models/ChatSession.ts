import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IChatSession extends Document {
  userId?:      mongoose.Types.ObjectId;
  guestToken?:  string;
  jurisdiction: 'federal' | 'state';
  stateCode?:   string;
  createdAt:    Date;
  updatedAt:    Date;
}

const ChatSessionSchema = new Schema<IChatSession>(
  {
    userId:       { type: Schema.Types.ObjectId, ref: 'User' },
    guestToken:   { type: String },
    jurisdiction: { type: String, enum: ['federal', 'state'], default: 'federal' },
    stateCode:    { type: String },
  },
  { timestamps: true }
);

ChatSessionSchema.index({ userId:     1, updatedAt: -1 });
ChatSessionSchema.index({ guestToken: 1, createdAt: -1 });

const ChatSession: Model<IChatSession> =
  mongoose.models.ChatSession ??
  mongoose.model<IChatSession>('ChatSession', ChatSessionSchema);

export default ChatSession;
