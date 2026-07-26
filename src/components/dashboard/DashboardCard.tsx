import { Card } from "@/components/ui/Card";
import { cn } from "@/lib/utils";

type DashboardCardProps = {
  children: React.ReactNode;
  className?: string;
  title?: string;
  description?: string;
  action?: React.ReactNode;
};

export function DashboardCard({
  children,
  className,
  title,
  description,
  action,
}: DashboardCardProps) {
  return (
    <Card
      as="section"
      className={cn("dark:bg-slate-900 dark:ring-slate-800", className)}
      title={title}
      description={description}
      action={action}
    >
      {children}
    </Card>
  );
}
