import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IChatMessage extends Document {
  sessionId:       mongoose.Types.ObjectId;
  role:            'user' | 'assistant';
  content:         string;
  citations?:      string[];
  confidence?:     'high' | 'medium' | 'low';
  flagged?:        boolean;
  responseTimeMs?: number;
  createdAt:       Date;
}

const ChatMessageSchema = new Schema<IChatMessage>(
  {
    sessionId:       { type: Schema.Types.ObjectId, ref: 'ChatSession', required: true },
    role:            { type: String, enum: ['user', 'assistant'], required: true },
    content:         { type: String, required: true },
    citations:       [{ type: String }],
    confidence:      { type: String, enum: ['high', 'medium', 'low'] },
    flagged:         { type: Boolean, default: false },
    responseTimeMs:  { type: Number },
  },
  { timestamps: true }
);

ChatMessageSchema.index({ sessionId: 1, createdAt: 1  });
ChatMessageSchema.index({ flagged:   1 });

const ChatMessage: Model<IChatMessage> =
  mongoose.models.ChatMessage ??
  mongoose.model<IChatMessage>('ChatMessage', ChatMessageSchema);

export default ChatMessage;
