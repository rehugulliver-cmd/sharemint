"use client";

type ComingSoonLinkProps = React.ButtonHTMLAttributes<HTMLButtonElement>;

export function ComingSoonLink({
  children,
  className,
  onClick,
  ...props
}: ComingSoonLinkProps) {
  return (
    <button
      type="button"
      className={className}
      onClick={(event) => {
        event.preventDefault();
        window.alert("Coming soon — this feature is under development.");
        onClick?.(event);
      }}
      {...props}
    >
      {children}
    </button>
  );
}
