import * as React from "react"
import { Slot } from "@radix-ui/react-slot"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"

const buttonVariants = cva(
  [
    "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium",
    "cursor-pointer select-none",
    /* Smooth transition covering transform, shadow, background, filter */
    "transition-[transform,box-shadow,background-color,filter,border-color,opacity] duration-150 ease-out",
    /* Focus ring */
    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1",
    /* Disabled */
    "disabled:pointer-events-none disabled:opacity-50",
    /* SVG sizing */
    "[&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0",
    /* Elevation overlay system */
    "hover-elevate active-elevate-2",
    /* Press effect — scale down slightly on click */
    "active:scale-[0.96]",
  ].join(" "),
  {
    variants: {
      variant: {
        default: [
          "bg-primary text-primary-foreground border border-primary-border",
          /* Hover: lift + brighten */
          "hover:shadow-md hover:brightness-[1.12]",
          /* Active: depress */
          "active:shadow-none active:brightness-[0.94]",
        ].join(" "),

        destructive: [
          "bg-destructive text-destructive-foreground border border-destructive-border",
          "hover:shadow-md hover:brightness-[1.10]",
          "active:shadow-none active:brightness-[0.92]",
        ].join(" "),

        outline: [
          "border bg-transparent shadow-xs",
          "[border-color:var(--button-outline)]",
          /* Hover: fill background */
          "hover:bg-accent hover:text-accent-foreground hover:border-border hover:shadow-sm",
          "active:shadow-none active:bg-accent/70",
        ].join(" "),

        secondary: [
          "bg-secondary text-secondary-foreground border border-secondary-border",
          "hover:bg-secondary/70 hover:shadow-sm",
          "active:shadow-none active:bg-secondary/50",
        ].join(" "),

        ghost: [
          "border border-transparent",
          "hover:bg-accent hover:text-accent-foreground",
          "active:bg-accent/60",
        ].join(" "),

        link: "text-primary underline-offset-4 hover:underline active:opacity-70",
      },
      size: {
        default: "min-h-9 px-4 py-2",
        sm: "min-h-8 rounded-md px-3 text-xs",
        lg: "min-h-10 rounded-md px-8 text-base",
        icon: "h-9 w-9",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button"
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    )
  }
)
Button.displayName = "Button"

export { Button, buttonVariants }
