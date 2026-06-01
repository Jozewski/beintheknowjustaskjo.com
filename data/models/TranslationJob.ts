import mongoose, { Schema, Document, Model } from 'mongoose';

export type TranslationStatus =
  | 'pending'
  | 'translated'
  | 'review'
  | 'approved'
  | 'rejected';

export interface ITranslationJob extends Document {
  legislativeSourceId: mongoose.Types.ObjectId;
  topicId:         string;
  stateCode:       string;
  status:          TranslationStatus;
  geminiDraft:     string;
  keyRight?:       string;
  isLaw?:          boolean;
  confidenceNote?: string;
  translatedAt?:   Date;
  reviewedBy?:     string;
  reviewedAt?:     Date;
  reviewNotes?:    string;
  legalContentId?: mongoose.Types.ObjectId;
  createdAt:       Date;
  updatedAt:       Date;
}

const TranslationJobSchema = new Schema<ITranslationJob>(
  {
    legislativeSourceId: {
      type:     Schema.Types.ObjectId,
      ref:      'LegislativeSource',
      required: true,
    },
    topicId:        { type: String, required: true },
    stateCode:      { type: String, required: true },
    status:         {
      type:    String,
      enum:    ['pending', 'translated', 'review', 'approved', 'rejected'],
      default: 'pending',
    },
    geminiDraft:    { type: String, default: '' },
    keyRight:       { type: String },
    isLaw:          { type: Boolean },
    confidenceNote: { type: String },
    translatedAt:   { type: Date },
    reviewedBy:     { type: String },
    reviewedAt:     { type: Date },
    reviewNotes:    { type: String },
    legalContentId: { type: Schema.Types.ObjectId, ref: 'LegalContent' },
  },
  { timestamps: true }
);

TranslationJobSchema.index({ status:    1 });
TranslationJobSchema.index({ stateCode: 1, topicId: 1 });

const TranslationJob: Model<ITranslationJob> =
  mongoose.models.TranslationJob ??
  mongoose.model<ITranslationJob>('TranslationJob', TranslationJobSchema);

export default TranslationJob;
