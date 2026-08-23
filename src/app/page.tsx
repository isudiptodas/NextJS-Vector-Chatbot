'use client'

import axios from "axios";
import { useState } from "react"
import { toast } from "sonner";

interface Messages {
  role: string,
  message: string
}

function page() {

  const [allMessages, setAllMessages] = useState<Messages[] | []>([]);
  const [message, setMessage] = useState('');

  const createEmbeddings = async () => {
    const id = toast.loading("Creating embeddings...");
    try {
      const res = await axios.post(`/api/create`, {});

      console.log(res.data);
    } catch (error: any) {
      console.log(`Error -> ${error}`);
    }
    finally {
      toast.dismiss(id);
    }
  }

  const sendMessage = async () => {
    if(!message){
      return;
    }

    const id = toast.loading("Sending...");

    try {
      const res = await axios.post(`/api/chat`, {
        message
      });

      console.log(res.data);
    } catch (error) {
      console.log(error);
    }
    finally{
      toast.dismiss(id);
      setMessage('');
    }
  }

  return (
    <>
      <div className={`w-full min-h-screen flex flex-col justify-center items-center`}>
        <p onClick={createEmbeddings} className={`w-auto px-4 py-3 rounded-xl bg-orange-600 text-white font-semibold select-none cursor-pointer`}>click here</p>

        <div className={`w-full flex flex-col justify-start items-center relative mt-20`}>
            <input onChange={(e) => setMessage(e.target.value)} value={message} type="text" className={`w-[95%] py-3 px-3 bg-gray-300 outline-none`} />
            <p onClick={sendMessage} className={`absolute -bottom-20 bg-white shadow-2xl px-4 py-3 select-none`}>Send message</p>
        </div>
      </div>
    </>
  )
}

export default page
