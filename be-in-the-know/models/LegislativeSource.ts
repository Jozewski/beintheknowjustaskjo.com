import mongoose, { Schema, Document, Model } from 'mongoose';

export interface ILegislativeSource extends Document {
  billId:         number;
  stateCode:      string;
  topicId:        string;
  billNumber:     string;
  title:          string;
  status:         number;
  statusLabel:    string;
  lastAction:     string;
  lastActionDate: string;
  changeHash:     string;
  rawText?:       string;
  textDate?:      string;
  legiScanUrl:    string;
  sessionId:      number;
  syncedAt:       Date;
  createdAt:      Date;
  updatedAt:      Date;
}

const LegislativeSourceSchema = new Schema<ILegislativeSource>(
  {
    billId:         { type: Number, required: true, unique: true },
    stateCode:      { type: String, required: true },
    topicId:        { type: String, required: true },
    billNumber:     { type: String, required: true },
    title:          { type: String, required: true },
    status:         { type: Number, required: true },
    statusLabel:    { type: String, required: true },
    lastAction:     { type: String, default: '' },
    lastActionDate: { type: String, default: '' },
    changeHash:     { type: String, required: true },
    rawText:        { type: String },
    textDate:       { type: String },
    legiScanUrl:    { type: String, required: true },
    sessionId:      { type: Number, required: true },
    syncedAt:       { type: Date, default: Date.now },
  },
  { timestamps: true }
);

LegislativeSourceSchema.index({ stateCode:  1, topicId: 1 });
LegislativeSourceSchema.index({ changeHash: 1 });

const LegislativeSource: Model<ILegislativeSource> =
  mongoose.models.LegislativeSource ??
  mongoose.model<ILegislativeSource>('LegislativeSource', LegislativeSourceSchema);

export default LegislativeSource;
