import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import NavBar from "./NavBar.jsx";
import { AnimatePresence, motion } from "framer-motion";
import { SportsEsports } from "@mui/icons-material";

import Button from "./Button.jsx";
import heroImage from "./assets/logo1.png";
import localImage from "./assets/blackrookland.png";

const words = ["AnyTime", "AnyWhere", "Instantly", "Online"];

const modes = [
  {
    navigate: "/play",
    title: "Pass 'n Play",
    desc: "Share the fun on a single device.",
    buttonText: "Vs Local Friend",
    reverse: false,
    imgUrl: localImage,
  },
];

const flipVariants = {
  initial: {
    opacity: 0,
    y: -20,
  },
  animate: {
    opacity: 1,
    y: 0,
  },
  exit: {
    opacity: 0,
    y: 20,
  },
};

const cardVariants = {
  hidden: {
    opacity: 0,
    y: 60,
  },
  visible: {
    opacity: 1,
    y: 0,
  },
};

const LandingPage = () => {
  const [wordIndex, setWordIndex] = useState(0);
  const navigate = useNavigate();

  useEffect(() => {
    const interval = setInterval(() => {
      setWordIndex((prev) => (prev + 1) % words.length);
    }, 2000);
    return () => clearInterval(interval);
  }, []);

  return (
    <>
      <NavBar />
      <div className="flex flex-col items-center">
        <div
          className="relative shadow-2xl shadow-black/70 w-full h-[90vh] bg-cover [background-position:center_33%]"
          style={{ backgroundImage: `url('${heroImage}')` }}
        >
          <div className="absolute left-[5%] bottom-[10%] z-10 flex flex-col text-white max-w-[90vw]">
            <div className="font-extrabold flex flex-col gap-1">
              <span className="text-white text-5xl sm:text-8xl leading-none drop-shadow-md">
                Play
              </span>
              <div className="relative h-20 sm:h-28 flex items-start overflow-visible">
                <AnimatePresence mode="wait">
                  <motion.span
                    key={words[wordIndex]}
                    variants={flipVariants}
                    initial="initial"
                    animate="animate"
                    exit="exit"
                    transition={{ duration: 0.6, ease: "easeInOut" }}
                    className="font-bold text-5xl sm:text-8xl leading-none bg-gradient-to-r from-fuchsia-500 to-indigo-700 bg-clip-text text-transparent drop-shadow-md"
                  >
                    {words[wordIndex]}
                  </motion.span>
                </AnimatePresence>
              </div>
            </div>

            <div className="drop-shadow-lg max-w-[600px]">
              <h1 className="text-2xl font-bold mb-2">Play Chess Your Way</h1>
              <p className="text-lg font-normal leading-snug opacity-90">
                Challenge friends, enjoy a game together on one device — your game, your rules.
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="w-full max-w-[1200px] mx-auto py-20 px-6 flex flex-col gap-20 bg-white">
        {modes.map((mode, i) => (
          <motion.div
            key={i}
            className={`flex items-center justify-between gap-10 flex-wrap ${mode.reverse ? "flex-row-reverse" : ""}`}
            variants={cardVariants}
            initial="hidden"
            whileInView="visible"
            transition={{ duration: 0.6, delay: i * 0.2, ease: "easeInOut" }}
          >
            <div
              className="aspect-[3/4] flex-1 min-w-[300px] rounded-xl bg-[#f3f3ef] bg-contain bg-center bg-no-repeat"
              role="img"
              aria-label="Chess rook"
              style={{ backgroundImage: `url('${mode.imgUrl}')` }}
            />
            <div className="flex-1 min-w-[300px] text-black">
              <SportsEsports className="!text-[48px] mb-2" />
              <h2 className="text-2xl font-semibold mb-2">{mode.title}</h2>
              <p className="text-base text-gray-800">{mode.desc}</p>
              <Button
                isButtonDark={true}
                onClick={() => navigate(mode.navigate)}
              >
                {mode.buttonText}
              </Button>
            </div>
          </motion.div>
        ))}
      </div>
    </>
  );
};

export default LandingPage;
