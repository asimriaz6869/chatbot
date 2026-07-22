import { cn } from "@/lib/utils";

type AdminAvatarProps = {
  name?: string | null;
  avatarUrl?: string | null;
  className?: string;
  textClassName?: string;
};

export function AdminAvatar({ name, avatarUrl, className, textClassName }: AdminAvatarProps) {
  const initial = name?.charAt(0).toUpperCase() || "A";

  if (avatarUrl) {
    return (
      <img
        src={avatarUrl}
        alt={name || "Admin"}
        className={cn("object-cover", className)}
      />
    );
  }

  return (
    <div className={cn("flex items-center justify-center font-semibold text-primary", className, textClassName)}>
      {initial}
    </div>
  );
}
