import { cn } from "../../../lib/utils";

export interface Props extends React.HTMLAttributes<HTMLParagraphElement> {}

export const Description: React.FC<Props> = ({ children, className, ...props }) => {
  return (
    <p className={cn(className, 'mt-2 text-xs text-neutral-500')} {...props}>
      {children}
    </p>
  );
};