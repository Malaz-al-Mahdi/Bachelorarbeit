// @author Malaz al Mahdi

import Sidebar from "../components/Sidebar";
import ImageUpload from "../components/ImageUpload";
import backgroundVideo from "../../background.mp4";


export default function Home() {
  return (
    <div className="relative h-screen w-screen overflow-hidden">
      <video
        className="absolute top-0 left-0 w-full h-full object-cover"
        src={backgroundVideo}
        autoPlay
        loop
        muted
        playsInline
      />

      <div className="absolute top-0 left-0 w-full h-full bg-black/40" />

      <div className="relative z-10 flex flex-col items-center justify-center h-full text-center text-white">
        <h1 className="mt-16 text-6xl font-serif font-semibold drop-shadow-lg">
          NeuroScan
        </h1>
        <div className="flex-1 w-full flex items-center justify-center">
          <ImageUpload />
        </div>
      </div>

      <Sidebar />
    </div>
  );
}

