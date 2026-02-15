//continhue it from this file
"use client"
import { CallControls, SpeakerLayout, StreamCall, useStreamVideoClient } from '@stream-io/video-react-sdk'
import React, { useEffect, useState , useRef } from 'react';
import "@stream-io/video-react-sdk/dist/css/styles.css";


const MeetingRoom = ({callId , onLeave , userId}) => {

    const client = useStreamVideoClient();
    const [call , setCall] = useState(null);
    const [error , setError] = useState(null);

//ref doesn't trigger re-renders

    const joinedRef = useRef(false);
    const leavingRef = useRef(false);

    const callType = "default";

useEffect(() => {
if(!client  || joinedRef.current) return;
joinedRef.current = true;
const init = async () => {
    try {
        const myCall = client.call(callType , callId);
        await myCall.getOrCreate({
            data: {
                created_by_id:userId,
                members: [{user_id:userId,role:"call_member"}]
            }
        })
        await myCall.join();
        await myCall.startClosedCaptions({language:"en"});
//listen user leaves the call session ends
        myCall.on("call.session_ended" , () => {
            console.log("Session ended");
            onLeave?.();
        })
        setCall(myCall);
    } catch (error) {
        setError(error.message);
    }
};
init();

return () => {
    if(call && !leavingRef.current) {
        leavingRef.current = true;
        call.stopClosedCaptions().catch(() => {});
        call.leave().catch(() => {});
    }
}



}, [client,callId,userId])

// useEffect(() => {
//   if (!client || !client.user || joinedRef.current) return;

//   joinedRef.current = true;

//   const init = async () => {
//     try {
//       const myCall = client.call(callType, callId);

//       await myCall.getOrCreate({
//         data: {
//           created_by_id: userId,
//           members: [{ user_id: userId, role: "call_member" }],
//         },
//       });

//       await myCall.join();

//       // Only start captions AFTER join succeeds
//       await myCall.startClosedCaptions({ language: "en" });

//       myCall.on("call.session_ended", () => {
//         console.log("Session ended");
//         onLeave?.();
//       });

//       setCall(myCall);
//     } catch (err) {
//       console.error("Call init error:", err);
//       setError(err?.message || "Failed to join call");
//     }
//   };

//   init();

//   return () => {
//     if (!leavingRef.current) {
//       leavingRef.current = true;

//       if (call) {
//         call.stopClosedCaptions().catch(() => {});
//         call.leave().catch(() => {});
//       }
//     }
//   };
// }, [client, callId, userId]);



    if(error){
        return (
            <div className='flex items-center justify-center min-h-screen text-white'>
                Error: {error}
            </div>
        )
    }
    if(!call) {
        return (
            <div className='flex items-center justify-center min-h-screen text-white'>
                <div className='animate-spin h-16 w-16 border-t-4 border-blue-500 rounded-full' />
                    <p className='mt-4 text-lg'>Loading meeting....</p>
               
            </div>
        )
    }

const handleLeaveClick = async () => {
    if(leavingRef.current){
        onLeave?.();
        return;
    }
    leavingRef.current = true;
    try {
        if(call) {
            await call.stopClosedCaptions().catch(()=>{});
            await call.leave().catch(()=>{});
        }
    } catch (error) {
        console.error("Error leaving call:",err);
    } finally {
        onLeave?.();
    }
}

//   return (
//     <StreamCall call={call}>
//         <div className='min-h-screen bg-linear-to-br from-gray-900 via-gray-800 to-gray-900 text-white container mx-auto px-4 py-6'>
// <div className='grid grid-cols-1 lg:grid-cols-[1fr_420px] gap-6 h-screen'>
//     <div className='flex flex-col gap-4'>
//         {/* Speaker Layout */}
//         <div className='flex-1 rounded-xl bg-gray-800 border border-gray-700 overflow-hidden shawdow-2xl'>
// <SpeakerLayout/>
//         </div>
        
//         {/* Call Controls */}
//         <div className='flex justify-center pb-4 bg-gray-800 rounded-full px-8 py-4 border border-gray-700 shadow-xl w-fit mx-auto'>
//     <CallControls onLeave={handleLeaveClick}/>
//         </div>
        

//     </div>

//     {/* Transcription */}
// </div>
//         </div>
//     </StreamCall>
//   )

return (
  <StreamCall call={call}>
    <div className="min-h-screen bg-gradient-to-br from-gray-950 via-gray-900 to-black text-white flex flex-col">

      {/* Top Header */}
      <header className="flex items-center justify-between px-6 py-4 border-b border-gray-800 bg-black/40 backdrop-blur-md">
        <div>
          <h1 className="text-lg font-semibold tracking-wide">
            Meeting Room
          </h1>
          <p className="text-sm text-gray-400">
            Call ID: {callId}
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="h-2 w-2 bg-green-500 rounded-full animate-pulse" />
          <span className="text-sm text-gray-300">Live</span>
        </div>
      </header>

      {/* Main Content */}
      <div className="flex flex-1 overflow-hidden">

        {/* Video Section */}
        <div className="flex-1 p-6 flex flex-col gap-6">

          {/* Speaker Layout */}
          <div className="flex-1 rounded-2xl bg-gray-900 border border-gray-800 overflow-hidden shadow-2xl relative">
            <SpeakerLayout />
          </div>

          {/* Floating Controls */}
          <div className="flex justify-center">
            <div className="bg-gray-900/80 backdrop-blur-xl border border-gray-700 px-10 py-4 rounded-full shadow-2xl">
              <CallControls onLeave={handleLeaveClick} />
            </div>
          </div>

        </div>

        {/* Right Sidebar */}
        <aside className="hidden lg:flex w-[380px] border-l border-gray-800 bg-gray-950/60 backdrop-blur-md flex-col">

          {/* Sidebar Header */}
          <div className="px-5 py-4 border-b border-gray-800">
            <h2 className="font-semibold text-lg">Live Transcription</h2>
            <p className="text-sm text-gray-400">
              Captions are enabled
            </p>
          </div>

          {/* Transcription Content */}
          <div className="flex-1 overflow-y-auto p-5 space-y-4 text-sm text-gray-300">
            <div className="bg-gray-900 border border-gray-800 rounded-xl p-4">
              Waiting for captions...
            </div>
          </div>
        </aside>

      </div>
    </div>
  </StreamCall>
)


}

export default MeetingRoom