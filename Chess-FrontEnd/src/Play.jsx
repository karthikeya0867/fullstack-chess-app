import { useCallback, useEffect, useRef, useState } from "react";
import Navbar from "./NavBar.jsx";
import ChessBoard from "./ChessBoard.jsx";
import Button from "./Button.jsx";
import { Alert } from "@mui/material";
import { AnimatePresence, motion } from "framer-motion";

const Play = () => {
  const boardRef = useRef(null);
  const [gameSnapshot, setGameSnapshot] = useState(null);
  const [alert, setAlert] = useState("");
  const [confirmReset, setConfirmReset] = useState(false);

  const showAlert = useCallback((message) => {
    setAlert(message || "");
  }, []);

  const resetGame = () => setConfirmReset(true);
  const flipBoard = () => boardRef.current?.flipBoard();
  const confirmNewGame = () => {
    setConfirmReset(false);
    boardRef.current?.resetBoard();
  };

  useEffect(() => {
    if (!alert) return undefined;
    const timer = setTimeout(() => setAlert(""), 5000);
    return () => clearTimeout(timer);
  }, [alert]);

  const checkedSide = gameSnapshot?.lastMove?.inCheck;
  const moves = gameSnapshot?.moves ?? [];

  return (
    <main className="min-h-screen bg-[#f7f8f3] px-4 pb-8 pt-20 text-[#20231d] sm:px-6">
      <Navbar />

      <AnimatePresence>
        {alert && (
          <motion.div
            className="fixed bottom-4 right-4 left-4 z-50 mx-auto w-[90vw] max-w-[600px] sm:left-auto sm:right-4 sm:mx-0"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 30 }}
          >
            <Alert severity="error" onClose={() => setAlert("")}>
              {alert}
            </Alert>
          </motion.div>
        )}
      </AnimatePresence>

      {confirmReset && (
        <div
          className="fixed inset-0 z-40 flex items-center justify-center bg-[#20231d]/45 p-4 backdrop-blur-sm"
          role="presentation"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setConfirmReset(false);
          }}
        >
          <section
            className="w-full max-w-sm rounded-2xl border border-[#e5e7dd] bg-white p-6 text-center shadow-2xl"
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="new-game-title"
          >
            <h2 id="new-game-title" className="text-xl font-bold">
              Start a new game?
            </h2>
            <p className="mt-2 text-sm text-[#66695f]">
              The current board and move history will be cleared.
            </p>
            <div className="mt-5 flex justify-center gap-3">
              <Button
                isButtonDark
                className="!mx-0 !mt-0 !px-5 !py-2"
                onClick={() => setConfirmReset(false)}
              >
                Cancel
              </Button>
              <Button
                isButtonDark={false}
                className="!mx-0 !mt-0 !px-5 !py-2"
                onClick={confirmNewGame}
              >
                New game
              </Button>
            </div>
          </section>
        </div>
      )}

      <div className="mx-auto flex w-full max-w-7xl flex-col items-center gap-6 lg:flex-row lg:items-start lg:justify-center lg:gap-8">
        <section className="w-full max-w-[620px]" aria-label="Local chess game">
          <div className="mb-3 flex items-center justify-between gap-4">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.2em] text-[#73766d]">
                Local pass & play
              </p>
              <h1 className="text-2xl font-bold sm:text-3xl">Chess</h1>
            </div>
            <div className="rounded-full border border-[#e5e7dd] bg-white px-4 py-2 text-right shadow-sm">
              <p className="text-xs uppercase tracking-wide text-[#73766d]">
                {gameSnapshot?.gameOver ? "Game finished" : "To move"}
              </p>
              <p className="font-bold">{gameSnapshot?.turn ?? "Loading…"}</p>
            </div>
          </div>

          {checkedSide === gameSnapshot?.turn && !gameSnapshot?.gameOver && (
            <p className="mb-2 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm font-semibold text-red-800">
              {checkedSide} is in check.
            </p>
          )}

          <ChessBoard
            ref={boardRef}
            setAlert={showAlert}
            onGameStateChange={setGameSnapshot}
          />
        </section>

        <aside className="flex w-full max-w-[620px] flex-col gap-4 lg:max-w-[350px]">
          <section className="rounded-2xl border border-[#e7e9df] bg-white p-5 shadow-lg shadow-[#293018]/5">
            <div className="flex flex-col gap-3">
              <div>
                <h2 className="text-lg font-bold">Game controls</h2>
                <p className="mt-1 text-sm text-[#66695f]">
                  Take turns on the same board.
                </p>
              </div>
              <div className="flex gap-2">
                <Button
                  isButtonDark
                  className="!mx-0 !mt-0 !w-full !px-3 !py-2"
                  onClick={flipBoard}
                >
                  Flip board
                </Button>
                <Button
                  isButtonDark={false}
                  className="!mx-0 !mt-0 !w-full !px-3 !py-2"
                  onClick={resetGame}
                >
                  New game
                </Button>
              </div>
            </div>
          </section>

          <section className="flex max-h-[360px] min-h-[220px] flex-col rounded-2xl border border-[#e7e9df] bg-white p-5 shadow-lg shadow-[#293018]/5">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-lg font-bold">Move history</h2>
              <span className="text-sm text-[#73766d]">{moves.length} plies</span>
            </div>
            {moves.length === 0 ? (
              <p className="rounded-lg bg-[#f4f5ef] p-4 text-sm text-[#66695f]">
                Your moves will appear here.
              </p>
            ) : (
              <ol className="space-y-2 overflow-y-auto pr-2">
                {moves.map((move, index) => (
                  <li
                    key={`${move.from}-${move.to}-${index}`}
                    className="flex items-center justify-between gap-3 rounded-lg bg-[#f4f5ef] px-3 py-2 text-sm"
                  >
                    <span className="w-8 shrink-0 text-[#85887d]">
                      {Math.ceil((index + 1) / 2)}.
                    </span>
                    <span className="flex-1">
                      <span className="font-semibold">{move.pieceColor}</span>{" "}
                      {move.pieceType?.toLowerCase()} {move.from} → {move.to}
                      {move.promotionType && ` = ${move.promotionType.toLowerCase()}`}
                      {move.enPassant && " e.p."}
                      {move.capturedPiece && " ×"}
                    </span>
                  </li>
                ))}
              </ol>
            )}
          </section>

          <section className="rounded-2xl border border-[#e7e9df] bg-white p-5 shadow-lg shadow-[#293018]/5">
            <h2 className="text-lg font-bold">How to play</h2>
            <ul className="mt-2 list-inside list-disc space-y-1 text-sm text-[#66695f]">
              <li>Click a piece, then its destination, or drag it.</li>
              <li>White and Black share this device and take alternating turns.</li>
              <li>Promote a pawn by choosing a queen, rook, bishop, or knight.</li>
            </ul>
          </section>
        </aside>
      </div>
    </main>
  );
};

export default Play;
