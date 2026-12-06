import {
  useCallback,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
  memo,
  forwardRef,
} from "react";
import { motion } from "framer-motion";
import * as utils from "./utils";
import Button from "./Button";

const pieceImages = import.meta.glob("./assets/pieces-basic-svg/*.svg", {
  eager: true,
  query: "?url",
  import: "default",
});

const files = "abcdefgh";
const promotionPieces = ["queen", "rook", "bishop", "knight"];

const ChessBoard = forwardRef(({ setAlert, onGameStateChange }, ref) => {
  const boardRef = useRef(null);
  const draggingRef = useRef(null);
  const draggedPieceRef = useRef(null);
  const [boardState, setBoardState] = useState(() =>
    Array.from({ length: 8 }, () => Array(8).fill(null))
  );
  const [gameSnapshot, setGameSnapshot] = useState(null);
  const [selectedPiece, setSelectedPiece] = useState(null);
  const [pendingPromotion, setPendingPromotion] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [loadFailed, setLoadFailed] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isFlipped, setIsFlipped] = useState(false);

  const positions = useMemo(
    () => {
      const rows = Array.from({ length: 8 }, (_, index) => (isFlipped ? index : 7 - index));
      const cols = Array.from({ length: 8 }, (_, index) => (isFlipped ? 7 - index : index));
      return rows.map((row) => cols.map((col) => `${files[col]}${row + 1}`));
    },
    [isFlipped]
  );

  const loadGameState = useCallback(async () => {
    const snapshot = await utils.getGameState();
    if (snapshot.error || !snapshot.board) {
      setAlert(snapshot.error || snapshot.message || "Unable to load the game.");
      setLoadFailed(true);
      return false;
    }

    setBoardState(snapshot.board);
    setGameSnapshot(snapshot);
    setLoadFailed(false);
    setSelectedPiece(null);
    setPendingPromotion(null);
    return true;
  }, [setAlert]);

  useEffect(() => {
    let active = true;
    (async () => {
      const snapshot = await utils.getGameState();
      if (!active) return;
      if (snapshot.error || !snapshot.board) {
        setAlert(snapshot.error || snapshot.message || "Unable to connect to the chess server.");
      } else {
        setBoardState(snapshot.board);
        setGameSnapshot(snapshot);
        setLoadFailed(false);
      }
      if (snapshot.error || !snapshot.board) setLoadFailed(true);
      setIsLoading(false);
    })();

    return () => {
      active = false;
    };
  }, [setAlert]);

  useEffect(() => {
    onGameStateChange?.(gameSnapshot);
  }, [gameSnapshot, onGameStateChange]);

  const resetBoard = useCallback(async () => {
    setIsSubmitting(true);
    const response = await utils.resetGame();
    if (response.error || !response.board) {
      setAlert(response.error || response.message || "Unable to reset the game.");
      setIsSubmitting(false);
      return;
    }

    setBoardState(response.board);
    setGameSnapshot(response);
    setSelectedPiece(null);
    setPendingPromotion(null);
    setLoadFailed(false);
    setIsSubmitting(false);
    setAlert("");
  }, [setAlert]);

  useImperativeHandle(
    ref,
    () => ({
      resetBoard,
      flipBoard: () => setIsFlipped((flipped) => !flipped),
    }),
    [resetBoard]
  );

  const submitMove = useCallback(
    async (move, details) => {
      setIsSubmitting(true);
      const response = await utils.validateMove(move);
      const result = response.data;

      if (response.error || response.message !== "Success" || !result?.valid) {
        setAlert(
          response.error ||
            result?.message ||
            response.message ||
            "Unable to validate this move."
        );
        setPendingPromotion(null);
        setSelectedPiece(null);
        setIsSubmitting(false);
        return;
      }

      setBoardState((previous) =>
        utils.updateBoardState(
          previous,
          details.fromRow,
          details.fromCol,
          details.toRow,
          details.toCol,
          details.piece,
          move.promotionType,
          details.enPassant
        )
      );
      setGameSnapshot((previous) => ({
        ...previous,
        turn: move.pieceColor === "White" ? "Black" : "White",
        enPassantTarget:
          move.pieceType === "PAWN" &&
          Math.abs(details.toRow - details.fromRow) === 2
            ? utils.indexToPos((details.fromRow + details.toRow) / 2, details.fromCol)
            : null,
        moves: [
          ...(previous?.moves ?? []),
          {
            from: move.from.toLowerCase(),
            to: move.to.toLowerCase(),
            pieceType: move.pieceType,
            pieceColor: move.pieceColor,
            promotionType: move.promotionType ?? null,
            capturedPiece: details.capturedPiece,
            enPassant: details.enPassant,
          },
        ],
        lastMove: result,
        gameOver: Boolean(result.isCheckmate || result.isDraw || result.isStalemate),
      }));
      setPendingPromotion(null);
      setSelectedPiece(null);
      setIsSubmitting(false);
      setAlert("");
    },
    [setAlert]
  );

  const requestMove = useCallback(
    (from, to, piece) => {
      if (!gameSnapshot || gameSnapshot.gameOver || isSubmitting) return;
      const [fromRow, fromCol] = utils.posToIndex(from);
      const [toRow, toCol] = utils.posToIndex(to);
      if (fromRow === toRow && fromCol === toCol) return;

      const move = utils.buildMove(from, to, piece);
      const isPawn = utils.getPieceType(piece) === "PAWN";
      const isPromotion = isPawn && (toRow === 0 || toRow === 7);
      const enPassant =
        isPawn &&
        fromCol !== toCol &&
        boardState[toRow][toCol] == null &&
        gameSnapshot.enPassantTarget === to;
      const details = {
        fromRow,
        fromCol,
        toRow,
        toCol,
        piece,
        enPassant,
        capturedPiece: enPassant
          ? boardState[fromRow][toCol]
          : boardState[toRow][toCol],
      };

      if (isPromotion) {
        setPendingPromotion({ move, details });
      } else {
        submitMove(move, details);
      }
    },
    [boardState, gameSnapshot, isSubmitting, submitMove]
  );

  const handleClick = useCallback(
    (event) => {
      if (!gameSnapshot || gameSnapshot.gameOver || pendingPromotion || isSubmitting) return;
      const clicked = event.currentTarget.dataset.position;
      const [row, col] = utils.posToIndex(clicked);
      const piece = boardState[row][col];
      const currentPrefix = gameSnapshot.turn === "White" ? "w-" : "b-";

      if (!selectedPiece) {
        if (piece?.startsWith(currentPrefix)) setSelectedPiece(clicked);
        return;
      }

      if (selectedPiece === clicked) {
        setSelectedPiece(null);
        return;
      }

      if (piece?.startsWith(currentPrefix)) {
        setSelectedPiece(clicked);
        return;
      }

      const [fromRow, fromCol] = utils.posToIndex(selectedPiece);
      requestMove(selectedPiece, clicked, boardState[fromRow][fromCol]);
      setSelectedPiece(null);
    },
    [boardState, gameSnapshot, isSubmitting, pendingPromotion, requestMove, selectedPiece]
  );

  const handleDragStart = useCallback(
    (from, piece) => {
      if (
        gameSnapshot?.turn !== utils.getPieceColor(piece) ||
        gameSnapshot?.gameOver ||
        isSubmitting
      ) {
        return;
      }
      draggingRef.current = from;
      draggedPieceRef.current = piece;
    },
    [gameSnapshot, isSubmitting]
  );

  const handleDrop = useCallback(
    (event, from) => {
      const piece = draggedPieceRef.current;
      const board = boardRef.current;
      if (!from || !piece || !board || isSubmitting) return;

      const rect = board.getBoundingClientRect();
      const squareSize = rect.width / 8;
      const col = Math.floor((event.clientX - rect.left) / squareSize);
      const row = Math.floor((event.clientY - rect.top) / squareSize);
      if (row >= 0 && row < 8 && col >= 0 && col < 8) {
        requestMove(from, utils.indexToPos(row, col), piece);
      }
      draggingRef.current = null;
      draggedPieceRef.current = null;
    },
    [isSubmitting, requestMove]
  );

  const handleDragEnd = useCallback(
    (event) => {
      handleDrop(event, draggingRef.current);
      draggingRef.current = null;
    },
    [handleDrop]
  );

  const lastMove = gameSnapshot?.moves?.at(-1);
  const checkedColor = gameSnapshot?.lastMove?.inCheck;
  const isTerminal = Boolean(gameSnapshot?.gameOver);
  const interactive = Boolean(gameSnapshot) && !isLoading && !isSubmitting && !isTerminal;

  return (
    <div className="relative w-full max-w-[620px] mx-auto">
      <div
        ref={boardRef}
        className="relative grid aspect-square w-full grid-cols-8 grid-rows-8 overflow-hidden rounded-xl shadow-2xl shadow-[#293018]/15"
        aria-label="Chessboard"
      >
        {positions.map((row) =>
          row.map((position) => {
            const [boardRow, boardCol] = utils.posToIndex(position);
            const piece = boardState[boardRow][boardCol];
            const isCheckedKing =
              checkedColor === gameSnapshot?.turn &&
              piece === `${checkedColor === "White" ? "w" : "b"}-king`;
            return (
              <Square
                key={position}
                position={position}
                piece={piece}
                isWhite={(boardRow + boardCol) % 2 === 0}
                isSelected={selectedPiece === position}
                isLastMove={lastMove?.from === position || lastMove?.to === position}
                isCheckedKing={isCheckedKing}
                interactive={
                  interactive &&
                  piece?.startsWith(gameSnapshot?.turn === "White" ? "w-" : "b-")
                }
                onClick={handleClick}
                onDragStart={handleDragStart}
                onDragEnd={handleDragEnd}
                dragBoundary={boardRef}
              />
            );
          })
        )}

        {pendingPromotion && (
          <div
            className="absolute z-30 flex w-[12.5%] flex-col overflow-hidden rounded-md shadow-2xl"
            style={{
              left: `${pendingPromotion.details.toCol * 12.5}%`,
              top: pendingPromotion.details.toRow === 0 ? 0 : undefined,
              bottom: pendingPromotion.details.toRow === 7 ? 0 : undefined,
            }}
            role="group"
            aria-label="Choose a promotion piece"
          >
            {promotionPieces.map((pieceType) => {
              const prefix = pendingPromotion.move.pieceColor === "White" ? "w" : "b";
              const image = pieceImages[`./assets/pieces-basic-svg/${prefix}-${pieceType}.svg`];
              return (
                <button
                  key={pieceType}
                  type="button"
                  className="aspect-square w-full bg-[#f0d9b5] transition-colors hover:bg-[#b9ca43] focus:bg-[#b9ca43]"
                  aria-label={`Promote to ${pieceType}`}
                  disabled={isSubmitting}
                  onClick={() =>
                    submitMove(
                      { ...pendingPromotion.move, promotionType: pieceType.toUpperCase() },
                      pendingPromotion.details
                    )
                  }
                >
                  <img src={image} alt="" className="h-full w-full" />
                </button>
              );
            })}
          </div>
        )}

        {(isLoading || (isSubmitting && !pendingPromotion)) && (
          <div className="absolute inset-0 z-20 flex items-center justify-center bg-white/75 text-lg font-bold text-[#20231d] backdrop-blur-sm">
            {isLoading ? "Loading game…" : "Saving move…"}
          </div>
        )}
      </div>

      {isTerminal && (
        <div className="absolute inset-0 z-40 flex items-center justify-center rounded-xl bg-[#20231d]/35 p-4 backdrop-blur-sm">
          <motion.div
            className="flex w-full max-w-sm flex-col items-center gap-4 rounded-2xl border border-[#e5e7dd] bg-white p-6 text-center text-[#20231d] shadow-2xl"
            initial={{ opacity: 0, y: -24 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <h2 className="text-3xl font-bold">Game over</h2>
            <p className="text-lg font-semibold">
              {gameSnapshot.lastMove?.isCheckmate
                ? `${gameSnapshot.lastMove.winner} wins by checkmate.`
                : `Draw — ${gameSnapshot.lastMove?.drawReason || "game drawn"}.`}
            </p>
            <Button isButtonDark={false} onClick={resetBoard} disabled={isSubmitting}>
              Play again
            </Button>
          </motion.div>
        </div>
      )}
      {!isLoading && loadFailed && (
        <div className="absolute inset-0 z-30 flex flex-col items-center justify-center gap-3 rounded-xl bg-white/90 p-6 text-center backdrop-blur-sm">
          <p className="font-semibold text-[#20231d]">The chess server is unavailable.</p>
          <Button isButtonDark={false} onClick={loadGameState}>
            Retry connection
          </Button>
        </div>
      )}
    </div>
  );
});

ChessBoard.displayName = "ChessBoard";

export default ChessBoard;

const Square = memo(
  ({
    position,
    piece,
    isWhite,
    isSelected,
    isLastMove,
    isCheckedKing,
    interactive,
    onClick,
    onDragStart,
    onDragEnd,
    dragBoundary,
  }) => {
    const positionColor = isCheckedKing
      ? "bg-red-500"
      : isSelected
        ? "bg-[#b9ca43]"
        : isLastMove
          ? "bg-[#cdd16b]"
          : isWhite
            ? "bg-[#ebecd0]"
            : "bg-[#739552]";

    return (
      <div
        data-position={position}
        onClick={onClick}
        role="button"
        tabIndex={interactive ? 0 : -1}
        aria-label={`${position}${piece ? ` ${piece.replace("-", " ")}` : " empty"}`}
        className={`relative flex aspect-square w-full items-center justify-center ${positionColor}`}
        onKeyDown={(event) => {
          if (interactive && (event.key === "Enter" || event.key === " ")) onClick(event);
        }}
      >
        {piece && (
          <motion.img
            src={pieceImages[`./assets/pieces-basic-svg/${piece}.svg`]}
            layoutId={position}
            alt={piece.replace("-", " ")}
            draggable={false}
            className={`z-10 h-full w-full select-none touch-none ${interactive ? "cursor-grab active:cursor-grabbing" : ""}`}
            drag={Boolean(interactive)}
            dragConstraints={dragBoundary}
            dragElastic={0}
            dragMomentum={false}
            dragSnapToOrigin
            onDragStart={() => onDragStart(position, piece)}
            onDragEnd={onDragEnd}
          />
        )}
      </div>
    );
  }
);

Square.displayName = "Square";
