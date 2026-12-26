import { cn } from "../../../lib/utils";

export interface Props extends React.HTMLAttributes<HTMLDivElement> {
    name: string;
}

export const Grid: React.FC<Props> = ({ children, name, className, ...props }) => {
  return (
        <div 
            aria-label={name} 
            className={cn(className, "grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-3 2xl:grid-cols-5")} 
            {...props}>
                {children}
        </div>
  );
};