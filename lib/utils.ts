import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"
import { toast } from "@/hooks/use-toast"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

/**
 * Shows a notification using the toast system
 * @param title - The title of the notification
 * @param description - The description/message of the notification
 * @param type - The type of notification (success, error, warning)
 */
export function showNotification(
  title: string,
  description: string,
  type: "success" | "error" | "warning" = "default"
) {
  toast({
    title,
    description,
    variant: type === "error" ? "destructive" : "default",
  })
}
