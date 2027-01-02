import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Camera, Loader2 } from "lucide-react";
import { useAuth } from "../hooks/use-auth";
import { deleteAvatar, uploadAvatar } from "../services/auth.service";
import { Avatar } from "./UserName";

const AvatarPicker = () => {
  const { user } = useAuth();
  const client = useQueryClient();
  const change = useMutation({
    mutationFn: (file: File | null) => (file ? uploadAvatar(file) : deleteAvatar()),
    onSuccess: (updated) => {
      client.setQueryData(["auth", "user"], updated);
      client.invalidateQueries({ queryKey: ["community"] });
    },
    onError: () => alert("Couldn't update your photo. Use an image under 5 MB."),
  });

  return (
    <div className="flex flex-col items-center gap-1">
      <label className="relative cursor-pointer">
        <Avatar name={user?.name || "U"} src={user?.avatarUrl} className="h-16 w-16 text-2xl" />
        <span className="absolute -bottom-1 -right-1 rounded-full bg-sky-500 p-1.5 text-white">
          {change.isPending ? <Loader2 size={12} className="animate-spin" /> : <Camera size={12} />}
        </span>
        <input type="file" accept="image/*" className="sr-only" aria-label="Change profile photo"
          disabled={change.isPending}
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) change.mutate(file);
            e.target.value = "";
          }} />
      </label>
      {user?.avatarUrl && (
        <button type="button" disabled={change.isPending} onClick={() => change.mutate(null)}
          className="text-xs text-zinc-500 hover:text-red-400">
          Remove
        </button>
      )}
    </div>
  );
};

export default AvatarPicker;