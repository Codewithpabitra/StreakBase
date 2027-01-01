import { isValidObjectId } from "mongoose";
import { getCloudinary } from "../config/cloudinary.js";
import { Memory } from "../models/memory.model.js";

const toDto = (m: { _id: unknown; publicId: string; caption: string; date: string }) => ({
    id: String(m._id),
    caption: m.caption,
    date: m.date,
    imageUrl: getCloudinary().url(m.publicId, {
        type: "authenticated",
        sign_url: true,
        secure: true,
        width: 1200,
        crop: "limit",
        quality: "auto",
        fetch_format: "auto",
    }),
});

export const listMemories = async (userId: string) =>
    (await Memory.find({ user: userId }).sort({ date: 1 })).map(toDto);

export const createMemory = async (
    userId: string,
    file: Buffer,
    data: { caption: string; date: string },
) => {
    const cloudinary = getCloudinary();

    const publicId = await new Promise<string>((resolve, reject) => {
        cloudinary.uploader
            .upload_stream(
                {
                    folder: `streakbase/${userId}`,
                    type: "authenticated",
                    allowed_formats: ["jpg", "jpeg", "png", "webp", "heic"],
                },
                (error, result) => {
                    if (result) return resolve(result.public_id);
                    console.error("Cloudinary upload failed:", error);
                    reject(new Error(error?.message ?? "Photo upload failed"));
                },
            )
            .end(file);
    });

    try {
        return toDto(await Memory.create({ ...data, publicId, user: userId }));
    } catch (error) {
        await cloudinary.uploader.destroy(publicId, { type: "authenticated" });
        throw error;
    }
};

export const removeMemory = async (userId: string, id: string) => {
    if (!isValidObjectId(id)) return false;

    const memory = await Memory.findOne({ _id: id, user: userId });
    if (!memory) return false;

    await getCloudinary().uploader.destroy(memory.publicId, {
        type: "authenticated",
        invalidate: true,
    });
    await memory.deleteOne();
    return true;
};