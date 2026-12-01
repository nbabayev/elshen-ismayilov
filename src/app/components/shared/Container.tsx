import type { ReactNode } from "react";

const Container = ({ children }: { children: ReactNode }) => {
  return (
    <div className="max-w-[1250px] mx-auto px-6 sm:px-4 md:px-6 lg:px-8">
      {children}
    </div>
  );
};

export default Container;
