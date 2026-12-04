import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { SportsEsports } from "@mui/icons-material";
import Navbar from "./NavBar.jsx";
import Button from "./Button.jsx";
import rookImage from "./assets/pieces-basic-svg/b-rook.svg";

const LandingPage = () => {
  const navigate = useNavigate();

  return (
    <>
      <Navbar />
      <main className="min-h-screen bg-[#111111] text-white">
        <section
          className="relative flex min-h-[78vh] items-end overflow-hidden bg-gradient-to-br from-[#171b20] via-[#111111] to-[#26311c] px-6 pb-14 pt-28 sm:px-12 sm:pb-20"
        >
          <img
            src={rookImage}
            alt=""
            className="pointer-events-none absolute right-[4%] top-1/2 hidden h-[75%] -translate-y-1/2 opacity-10 brightness-0 invert lg:block"
          />
          <motion.div
            className="relative mx-auto w-full max-w-7xl"
            initial={{ opacity: 0, y: 22 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55 }}
          >
            <p className="mb-3 text-sm font-bold uppercase tracking-[0.3em] text-[#cdd16b]">
              A good game starts here
            </p>
            <h1 className="max-w-3xl text-5xl font-black leading-tight sm:text-7xl">
              Play chess.
              <span className="block text-[#cdd16b]">Face to face.</span>
            </h1>
            <p className="mt-5 max-w-xl text-lg text-white/85">
              A complete local chess game for two people sharing one device.
              Take turns, track every move, and play through to checkmate or a draw.
            </p>
            <Button
              isButtonDark={false}
              className="!mx-0 !mt-7 !rounded-xl !bg-[#cdd16b] !text-black"
              onClick={() => navigate("/play")}
            >
              Start a local game
            </Button>
          </motion.div>
        </section>

        <section className="mx-auto grid max-w-7xl gap-10 px-6 py-16 sm:px-12 lg:grid-cols-[1fr_1.2fr] lg:items-center">
          <div
            className="relative grid aspect-[4/3] grid-cols-8 grid-rows-8 overflow-hidden rounded-2xl bg-[#232321]"
            role="img"
            aria-label="Chess rook on a chessboard"
          >
            {Array.from({ length: 64 }, (_, index) => (
              <div
                key={index}
                className={
                  (Math.floor(index / 8) + index % 8) % 2 === 0
                    ? "bg-[#ebecd0]"
                    : "bg-[#739552]"
                }
              />
            ))}
            <img
              src={rookImage}
              alt=""
              className="absolute left-1/2 top-1/2 h-1/2 -translate-x-1/2 -translate-y-1/2 drop-shadow-2xl"
            />
          </div>
          <div>
            <SportsEsports className="!mb-3 !text-5xl text-[#cdd16b]" />
            <h2 className="text-3xl font-bold sm:text-4xl">Two players. One board.</h2>
            <p className="mt-4 max-w-2xl leading-relaxed text-white/75">
              Play pass-and-play on desktop, tablet, or mobile. The game enforces
              legal moves and turn order, supports castling, en passant and all
              four promotion choices, and recognizes checkmate and draw endings.
            </p>
            <Button
              isButtonDark={false}
              className="!mx-0 !mt-6 !rounded-xl"
              onClick={() => navigate("/play")}
            >
              Play with a friend
            </Button>
          </div>
        </section>

        <footer className="border-t border-white/10 px-6 py-6 text-center text-sm text-white/50">
          No account required. Games run locally on this device.
        </footer>
      </main>
    </>
  );
};

export default LandingPage;
