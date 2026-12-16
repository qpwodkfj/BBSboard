import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import * as React from "react";
import { cn } from "@/lib/utils";

// GTEC btnC: 각진 모서리, 기본은 그린 라인 버튼(호버 시 그린으로 채움), 전환 0.2s
const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap text-[15px] font-medium tracking-[-0.5px] transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-40 [&_svg]:size-4 [&_svg]:shrink-0 cursor-pointer",
  {
    variants: {
      variant: {
        default: "border border-primary bg-white text-primary-text hover:bg-primary hover:text-white",
        dark: "border border-ink bg-ink text-white hover:bg-black",
        outline: "border border-input bg-white text-ink hover:border-ink",
        gray: "border border-muted bg-muted text-ink hover:bg-border",
        destructive: "border border-destructive bg-white text-destructive hover:bg-destructive hover:text-white",
        ghost: "text-ink hover:bg-muted",
        link: "text-navy underline-offset-4 hover:underline",
      },
      size: {
        default: "h-11 px-5",
        sm: "h-9 px-3 text-sm",
        lg: "h-12 px-8 text-[17px]",
        icon: "h-9 w-9",
      },
    },
    defaultVariants: { variant: "default", size: "default" },
  },
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

export function Button({ className, variant, size, asChild = false, ...props }: ButtonProps) {
  const Comp = asChild ? Slot : "button";
  return <Comp className={cn(buttonVariants({ variant, size, className }))} {...props} />;
}

export { buttonVariants };
