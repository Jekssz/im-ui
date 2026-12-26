import { cn } from "../../../lib/utils";

export interface Props extends React.HTMLAttributes<HTMLParagraphElement> {}

export const Alert: React.FC<Props> = ({ children, className, ...props }) => {
  return (
    <p role='alert' className={cn(className, "mt-4 border border-red-200 bg-red-50 p-3 text-sm text-red-800")} {...props}>
      {children}
    </p>
  );
};