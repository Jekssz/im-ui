import { cn } from "../../../lib/utils";

export interface Props extends React.HTMLAttributes<HTMLDivElement> {
    name: string;
}

export const Section: React.FC<Props> = ({ children, name, className, ...props }) => {
  return (
        <section 
            aria-label={name} 
            className={cn(className, "w-full [&>*:not(:first-child)]:border-t [&>*:not(:first-child)]:border-neutral-200 [&>*:not(:first-child)]:mt-6 [&>*:not(:first-child)]:pt-6")} 
            {...props}>
                {children}
        </section>
  );
};