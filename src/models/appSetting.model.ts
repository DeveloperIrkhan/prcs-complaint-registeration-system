import mongoose from "mongoose";

const targetSchema = new mongoose.Schema(
  {
    value: { type: Number, required: true },
    unit: { type: String, enum: ["hours", "days"], required: true }
  },
  { _id: false }
);

const complaintTypeSchema = new mongoose.Schema(
  {
    id: { type: String, required: true },
    label: { type: String, required: true },
    enabled: { type: Boolean, required: true, default: true }
  },
  { _id: false }
);

const appSettingSchema = new mongoose.Schema(
  {
    key: { type: String, required: true, unique: true, default: "global" },
    sla: {
      targets: {
        critical: { type: targetSchema, required: true },
        high: { type: targetSchema, required: true },
        medium: { type: targetSchema, required: true },
        low: { type: targetSchema, required: true }
      },
      atRiskPercent: { type: Number, required: true, default: 75 },
      startPoint: {
        type: String,
        enum: ["registration", "approval"],
        required: true,
        default: "registration"
      }
    },
    notifications: {
      notifyOnRegistered: { type: Boolean, required: true, default: true },
      notifyOnApprovedRejected: { type: Boolean, required: true, default: true },
      notifyOnAssigned: { type: Boolean, required: true, default: true },
      notifyOnStatusChanged: { type: Boolean, required: true, default: true },
      complaintFromEmail: { type: String, required: true, default: "mongo.db@ihra.gov.pk" }
    },
    complaintTypes: {
      type: [complaintTypeSchema],
      default: undefined
    }
  },
  { timestamps: true }
);

const AppSetting =
  mongoose.models.AppSetting || mongoose.model("AppSetting", appSettingSchema);

export default AppSetting;
