"use client";

import { useFormStatus } from "react-dom";
import { Button } from "@/components/ui/Button";

type ConfirmSubmitButtonProps = {
  confirmMessage: string;
  children: React.ReactNode;
  variant?: "primary" | "secondary" | "outline" | "danger";
  size?: "sm" | "md" | "lg";
};

function InnerButton({
  confirmMessage,
  children,
  variant = "danger",
  size = "sm",
}: ConfirmSubmitButtonProps) {
  const { pending } = useFormStatus();
  return (
    <Button
      type="submit"
      variant={variant}
      size={size}
      disabled={pending}
      onClick={(event) => {
        if (!window.confirm(confirmMessage)) {
          event.preventDefault();
        }
      }}
    >
      {pending ? "Working…" : children}
    </Button>
  );
}

export function ConfirmSubmitButton(props: ConfirmSubmitButtonProps) {
  return <InnerButton {...props} />;
}
