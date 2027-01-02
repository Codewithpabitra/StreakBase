import { getCloudinary } from "../config/cloudinary.js";
import User from "../models/user.model.js";

const publicId = (userId: string) => `streakbase/avatars/${userId}`;

export const saveAvatar = async (userId: string, file: Buffer) => {
  const url = await new Promise<string>((resolve, reject) => {
    getCloudinary().uploader
      .upload_stream(
        {
          public_id: publicId(userId),
          overwrite: true,
          invalidate: true,
          allowed_formats: ["jpg", "jpeg", "png", "webp", "heic"],
          transformation: [{ width: 400, height: 400, crop: "fill", gravity: "face" }],
        },
        (error, result) =>
          result ? resolve(result.secure_url) : reject(new Error(error?.message ?? "Upload failed")),
      )
      .end(file);
  });
  await User.updateOne({ _id: userId }, { avatarUrl: url });
};

export const removeAvatar = async (userId: string) => {
  await getCloudinary().uploader.destroy(publicId(userId), { invalidate: true });
  await User.updateOne({ _id: userId }, { avatarUrl: null });
};