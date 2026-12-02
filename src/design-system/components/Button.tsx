import React from 'react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'brass';
  size?: 'normal' | 'large' | 'touch-cta';
  children: React.ReactNode;
}

export const Button: React.FC<ButtonProps> = ({
  variant = 'primary',
  size = 'touch-cta',
  children,
  className = '',
  ...props
}) => {
  const baseStyle = "inline-flex items-center justify-between font-sans tracking-wider uppercase font-extrabold transition-all duration-200 active:scale-[0.98] disabled:opacity-50 disabled:pointer-events-none select-none rounded-2xl cursor-pointer shadow-2xl relative overflow-hidden";
  
  const sizeStyles = {
    normal: "px-6 py-3 text-base min-h-[56px]",
    large: "px-8 py-4 text-lg min-h-[72px]",
    'touch-cta': "w-full px-8 py-5 text-2xl md:text-3xl font-extrabold min-h-[88px] md:min-h-[96px] border-2"
  };

  const variantStyles = {
    primary: "bg-gradient-to-b from-[#5C1B15] via-[#4A140F] to-[#360D0A] text-[#FAF6EE] border-[#D4C3A3] shadow-[#4A140F]/50 hover:brightness-110",
    secondary: "bg-[#715C47] text-[#FAF6EE] hover:bg-[#551A14] border-[#D4C3A3]",
    outline: "bg-transparent text-[#4A140F] border-2 border-[#4A140F] hover:bg-[#4A140F]/10",
    brass: "bg-[#B8A78F] text-[#3B281F] hover:bg-[#715C47] hover:text-[#FAF6EE] border-[#715C47]"
  };

  return (
    <button
      className={`${baseStyle} ${sizeStyles[size]} ${variantStyles[variant]} ${className}`}
      {...props}
    >
      {/* Inner Metallic Shimmer Highlight */}
      <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent opacity-50 pointer-events-none" />
      {children}
    </button>
  );
};
