"use client";

export function ConfirmSubmit({
  action,
  label,
  message,
  hidden,
  tone = "danger",
}: {
  action: (formData: FormData) => void | Promise<void>;
  label: string;
  message: string;
  hidden: Record<string, string>;
  tone?: "danger" | "primary";
}) {
  return (
    <form
      action={action}
      onSubmit={(event) => {
        if (!window.confirm(message)) event.preventDefault();
      }}
    >
      {Object.entries(hidden).map(([name, value]) => <input key={name} type="hidden" name={name} value={value} />)}
      <button className={tone === "danger" ? "btn-danger" : "btn-primary"} type="submit">{label}</button>
    </form>
  );
}
