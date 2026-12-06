const Button = ({
  children,
  isButtonDark = false,
  className = " ",
  ...rest
}) => {
  const shadow = isButtonDark
    ? "0 4px 10px rgba(32, 35, 29, 0.18)"
    : "0 4px 10px rgba(32, 35, 29, 0.1)";
  return (
    <button
      className={`px-8 py-3 border-none rounded-3xl font-bold cursor-pointer 
        w-fit block mx-auto mt-3 transition duration-200 transform active:translate-y-[2px] hover:translate-y-[-2px]
         ${
           isButtonDark
             ? "bg-[#293018] text-white hover:bg-[#3b4523]"
             : "border border-[#dfe2d5] bg-white text-[#20231d] hover:bg-[#f4f5ef]"
         } ${className}`}
      style={{
        boxShadow: shadow,
      }}
      {...rest}
    >
      {children}
    </button>
  );
};

export default Button;
