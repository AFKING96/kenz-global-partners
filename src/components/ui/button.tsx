import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default:
          "bg-primary text-primary-foreground shadow hover:bg-primary/90",
        destructive:
          "bg-red-600 text-white shadow-sm hover:bg-red-700",
        outline:
          "border border-input bg-background shadow-sm hover:bg-accent hover:text-accent-foreground",
        secondary:
          "bg-secondary text-secondary-foreground shadow-sm hover:bg-secondary/80",
        ghost: "hover:bg-accent hover:text-accent-foreground",
        link: "text-primary underline-offset-4 hover:underline",
        heroPrimary:
          "bg-white text-navy-900 font-semibold shadow-sm hover:bg-slate-100",
        heroGhost:
          "border border-white/25 bg-navy-900/65 text-white font-medium backdrop-blur-sm hover:bg-navy-800/80 hover:border-white/40",
        kenzGold:
          "bg-[#C6A15B] text-[#070E1C] font-semibold tracking-[0.06em] shadow-sm hover:bg-[#D9BC80] focus-visible:ring-[#C6A15B]",
        kenzOutlineLight:
          "border border-[#C6A15B]/45 bg-[#101C35]/70 text-[#F5F2EA] font-medium tracking-[0.04em] backdrop-blur-sm hover:border-[#C6A15B] hover:bg-[#16264A]",
        kenzNavy:
          "bg-[#0B1426] text-[#F5F2EA] font-semibold tracking-[0.04em] shadow-sm hover:bg-[#16264A]",
      },
      size: {
        default: "h-10 px-5 py-2",
        sm: "h-9 rounded-md px-3.5 text-xs",
        lg: "h-11 rounded-md px-6 text-[15px]",
        icon: "h-9 w-9",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    );
  },
);
Button.displayName = "Button";

export { Button, buttonVariants };

