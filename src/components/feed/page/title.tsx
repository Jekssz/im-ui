import { cn } from "../../../lib/utils";

export interface Props extends React.HTMLAttributes<HTMLHeadingElement> {}

export const Title: React.FC<Props> = ({ children, className, ...props }) => {
  return (
    <h2 className={cn(className, 'text-sm font-semibold text-neutral-800')} {...props}>
      {children}
    </h2>
  );
};