import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { SportsEsports } from "@mui/icons-material";
import Navbar from "./NavBar.jsx";
import Button from "./Button.jsx";
import rookImage from "./assets/blackrookland.png";
import heroImage from "./assets/logo1.png";

const words = ["AnyTime", "AnyWhere", "Together", "Locally"];

const wordVariants = {
  initial: { opacity: 0, y: -20 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: 20 },
};

const cardVariants = {
  hidden: { opacity: 0, y: 40 },
  visible: { opacity: 1, y: 0 },
};

const LandingPage = () => {
  const [wordIndex, setWordIndex] = useState(0);
  const navigate = useNavigate();

  useEffect(() => {
    const interval = setInterval(() => {
      setWordIndex((previous) => (previous + 1) % words.length);
    }, 2000);
    return () => clearInterval(interval);
  }, []);

  return (
    <>
      <Navbar />
      <main className="min-h-screen bg-[#f7f8f3] text-[#20231d]">
        <section
          className="relative flex min-h-[90vh] items-end overflow-hidden bg-cover bg-center px-6 pb-14 pt-28 sm:px-12 sm:pb-20"
          style={{ backgroundImage: `url('${heroImage}')` }}
        >
          <div className="absolute inset-0 bg-white/75" />
          <div className="absolute inset-0 bg-gradient-to-r from-white/70 via-white/35 to-transparent" />
          <motion.div
            className="relative mx-auto w-full max-w-7xl"
            initial={{ opacity: 0, y: 22 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55 }}
          >
            <p className="mb-3 text-sm font-bold uppercase tracking-[0.3em] text-[#69733c]">
              A good game starts here
            </p>
            <div className="font-extrabold leading-none">
              <span className="block text-6xl sm:text-8xl">Play</span>
              <div className="relative mt-2 h-[4.5rem] overflow-hidden sm:h-[6.5rem]">
                <AnimatePresence mode="wait">
                  <motion.span
                    key={words[wordIndex]}
                    variants={wordVariants}
                    initial="initial"
                    animate="animate"
                    exit="exit"
                    transition={{ duration: 0.6, ease: "easeInOut" }}
                    className="block bg-gradient-to-r from-fuchsia-600 to-indigo-700 bg-clip-text text-5xl text-transparent sm:text-7xl"
                  >
                    {words[wordIndex]}
                  </motion.span>
                </AnimatePresence>
              </div>
            </div>
            <div className="mt-5 max-w-xl">
              <h1 className="text-2xl font-bold">Play Chess Your Way</h1>
              <p className="mt-2 text-lg leading-relaxed text-[#45483e]">
                Share a board, take turns, and enjoy a complete chess game
                together on one device.
              </p>
            </div>
            <Button
              isButtonDark={false}
              className="!mx-0 !mt-7 !rounded-xl !border-0 !bg-[#69733c] !text-white hover:!bg-[#596331]"
              onClick={() => navigate("/play")}
            >
              Start a local game
            </Button>
          </motion.div>
        </section>

        <section className="mx-auto flex w-full max-w-7xl flex-col gap-10 px-6 py-16 sm:px-12 lg:flex-row lg:items-center lg:gap-16 lg:py-24">
          <motion.div
            className="aspect-[4/3] w-full overflow-hidden rounded-3xl bg-[#e8e9df] shadow-xl shadow-[#293018]/10 lg:w-1/2"
            role="img"
            aria-label="Chess rook"
            variants={cardVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.6, ease: "easeInOut" }}
          >
            <img
              src={rookImage}
              alt=""
              className="h-full w-full object-cover object-center"
            />
          </motion.div>
          <motion.div
            className="lg:flex-1"
            variants={cardVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.6, ease: "easeInOut", delay: 0.1 }}
          >
            <SportsEsports className="!mb-3 !text-5xl text-[#69733c]" />
            <p className="mb-2 text-sm font-bold uppercase tracking-[0.2em] text-[#69733c]">
              Local multiplayer
            </p>
            <h2 className="text-3xl font-bold sm:text-4xl">Pass ’n Play</h2>
            <p className="mt-4 max-w-xl leading-relaxed text-[#55584f]">
              One board, one device, two players. Take turns, track every move,
              and play through to checkmate or a draw—no account needed.
            </p>
            <Button
              isButtonDark={false}
              className="!mx-0 !mt-6 !rounded-xl !border-0 !bg-[#69733c] !text-white hover:!bg-[#596331]"
              onClick={() => navigate("/play")}
            >
              Play with a friend
            </Button>
          </motion.div>
        </section>

        <footer className="border-t border-[#e4e6dc] px-6 py-6 text-center text-sm text-[#74776d]">
          Games run locally on this device. No account required.
        </footer>
      </main>
    </>
  );
};

export default LandingPage;
