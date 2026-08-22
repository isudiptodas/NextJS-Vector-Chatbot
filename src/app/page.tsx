'use client'

import axios from "axios";
import { useState } from "react"

function page() {

  const createEmbeddings = async () => {
    try {
      const res = await axios.post(`/api/create`, {});

      console.log(res.data);
    } catch (error: any) {
      console.log(`Error -> ${error}`);
    }
  }

  return (
    <>
      <div className={`w-full min-h-screen flex flex-col justify-center items-center`}>
        <p onClick={createEmbeddings} className={`w-auto px-4 py-3 rounded-xl bg-orange-600 text-white font-semibold select-none cursor-pointer`}>click here</p>
      </div>
    </>
  )
}

export default page
