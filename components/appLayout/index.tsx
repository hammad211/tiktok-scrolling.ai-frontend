"use client"

import { usePathname } from "next/navigation";
import { FC } from "react";
import Sidebar from "../shared/sidebar";

const AppLayout:FC<{children:React.ReactNode}>=({children})=>{
  const pathName= usePathname()
  if(pathName==='/') return children;

  return(
    <>
			<Sidebar />
			<div className="flex h-screen ml-[250px]"
				style={{width: "calc( 100% - 250px )"}}
			>
				{children}
      </div>
    </>
  )
}
export default AppLayout