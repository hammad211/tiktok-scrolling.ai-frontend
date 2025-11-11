import React from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogClose,
} from "./dialog";

interface DeleteConfirmDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: () => void;
  onCancel?: () => void;
  confirmationText: string;
  setConfirmationText: (text: string) => void;
  title?: string;
  description?: string;
  confirmLabel?: string;
  cancelLabel?: string;
}

export const DeleteConfirmDialog: React.FC<DeleteConfirmDialogProps> = ({
  open,
  onOpenChange,
  onConfirm,
  onCancel,
  confirmationText,
  setConfirmationText,
  title = "Delete Image",
  description = 'Are you sure you want to delete this image? Type "delete" to confirm.',
  confirmLabel = "Delete Image",
  cancelLabel = "Cancel",
}) => {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
        </DialogHeader>
        <p className="text-sm text-gray-700 mb-4">{description}</p>
        <input
          type="text"
          className="w-full px-3 py-2 border border-gray-300 rounded mb-4 focus:outline-none focus:ring focus:ring-blue-200 text-sm"
          placeholder='Type "delete" to confirm'
          value={confirmationText}
          onChange={(e) => setConfirmationText(e.target.value)}
        />
        <DialogFooter>
          <DialogClose asChild>
            <button
              type="button"
              className="px-4 py-2 bg-gray-200 text-gray-800 rounded hover:bg-gray-300"
              onClick={() => {
                onOpenChange(false);
                setConfirmationText("");
                if (onCancel) onCancel();
              }}
            >
              {cancelLabel}
            </button>
          </DialogClose>
          <button
            type="button"
            disabled={confirmationText.toLowerCase() !== "delete"}
            onClick={() => {
              onConfirm();
              onOpenChange(false);
              setConfirmationText("");
            }}
            className={`px-4 py-2 rounded text-white ${
              confirmationText.toLowerCase() === "delete"
                ? "bg-red-600 hover:bg-red-700"
                : "bg-red-300 cursor-not-allowed"
            }`}
          >
            {confirmLabel}
          </button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}; 