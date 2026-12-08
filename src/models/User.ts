import { Schema, model, models, type InferSchemaType, type Model } from "mongoose";

export const USER_LEVELS = ["beginner", "intermediate", "advanced"] as const;

const UserSchema = new Schema(
  {
    email: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
      maxlength: 254,
    },
    name: { type: String, required: true, trim: true, maxlength: 30 },
    /** scrypt 雜湊，格式見 src/lib/password.ts；永遠不要回傳給前端 */
    passwordHash: { type: String, required: true, select: false },
    level: { type: String, enum: USER_LEVELS, default: "intermediate" }, // 自評英文程度
    goals: { type: [String], default: [] }, // 想練習的目標（工作、面試⋯）
  },
  { timestamps: true },
);

export type UserDoc = InferSchemaType<typeof UserSchema>;

export const User: Model<UserDoc> =
  (models.User as Model<UserDoc>) || model<UserDoc>("User", UserSchema);
