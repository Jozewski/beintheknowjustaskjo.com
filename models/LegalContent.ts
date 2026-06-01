import mongoose, { Schema, Document, Model } from 'mongoose';

export type ContentReviewStatus =
  | 'draft'
  | 'legal-review'
  | 'approved'
  | 'expired'
  | 'reviewed';

export interface ILegalContent extends Document {
  topicId:      string;
  jurisdiction: 'federal' | 'state';
  stateCode?:   string;
  label:        string;
  keywords:     string;
  summary:      string;
  resources:    Array<{ label: string; url?: string }>;
  learnMoreUrl?: string;
  reviewStatus: ContentReviewStatus;
  reviewedAt?:  Date;
  reviewedBy?:  string;
  expiresAt?:   Date;
  // Track 2: vector embedding for RAG
  embedding?:   number[];
  // LegiScan source tracking
  legiScanBillId?:     number;
  legiScanBillNumber?: string;
  lastSyncedAt?:       Date;
  reviewHistory?: Array<{
    reviewer:   string;
    reviewedAt: Date;
    notes:      string;
    status:     string;
  }>;
  createdAt: Date;
  updatedAt: Date;
}

const LegalContentSchema = new Schema<ILegalContent>(
  {
    topicId:      { type: String, required: true },
    jurisdiction: { type: String, enum: ['federal', 'state'], required: true },
    stateCode:    { type: String },
    label:        { type: String, default: 'State Law' },
    keywords:     { type: String, default: '' },
    summary:      { type: String, required: true },
    resources:    [{ label: String, url: String }],
    learnMoreUrl: { type: String },
    reviewStatus: {
      type:    String,
      enum:    ['draft', 'legal-review', 'approved', 'expired', 'reviewed'],
      default: 'draft',
    },
    reviewedAt:  { type: Date },
    reviewedBy:  { type: String },
    expiresAt:   { type: Date },
    embedding:   [{ type: Number }],
    legiScanBillId:     { type: Number },
    legiScanBillNumber: { type: String },
    lastSyncedAt:       { type: Date },
    reviewHistory: [
      {
        reviewer:   { type: String },
        reviewedAt: { type: Date },
        notes:      { type: String },
        status:     { type: String },
      },
    ],
  },
  { timestamps: true }
);

LegalContentSchema.index({ topicId: 1, jurisdiction: 1, stateCode: 1 });
LegalContentSchema.index({ reviewStatus: 1 });
LegalContentSchema.index({ expiresAt: 1 });

const LegalContent: Model<ILegalContent> =
  mongoose.models.LegalContent ??
  mongoose.model<ILegalContent>('LegalContent', LegalContentSchema);

export default LegalContent;
