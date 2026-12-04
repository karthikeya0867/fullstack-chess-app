import { API_CONTEXT_PATH } from "./api";

export const fetchData = async (url, options = {}) => {
  try {
    const response = await fetch(url, options);
    const data = await response.json();
    if (!response.ok && !data.message) {
      return { ...data, message: `Request failed (${response.status}).` };
    }
    return data;
  } catch (err) {
    return { error: err.message || "Unable to connect to the chess server." };
  }
};

export const posToIndex = ([colChar, rowChar]) => [
  8 - parseInt(rowChar),
  colChar.toLowerCase().charCodeAt(0) - "a".charCodeAt(0),
];

export const indexToPos = (row, col) =>
  String.fromCharCode("a".charCodeAt(0) + col) + (8 - row);

export const getPieceType = (piece) => piece?.split("-")[1].toUpperCase();

export const getPieceColor = (piece) =>
  piece?.startsWith("w") ? "White" : "Black";

// Validate move via API
export const validateMove = async (move) => {
  const response = await fetchData(`${API_CONTEXT_PATH}/validate-move`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(move),
  });
  return response;
};

export const getGameState = () =>
  fetchData(`${API_CONTEXT_PATH}/game-state`);

export const resetGame = () =>
  fetchData(`${API_CONTEXT_PATH}/reset-game`, { method: "POST" });

export const updateBoardState = (
  prev,
  fromRow,
  fromCol,
  toRow,
  toCol,
  piece,
  promotionType,
  enPassant = false
) => {
  const newBoard = prev.slice();

  newBoard[fromRow] = [...prev[fromRow]];
  newBoard[toRow] = [...prev[toRow]];

  newBoard[fromRow][fromCol] = null;
  if (enPassant) newBoard[fromRow][toCol] = null;
  newBoard[toRow][toCol] = promotionType
    ? `${piece[0]}-${promotionType.toLowerCase()}`
    : piece;

  if (getPieceType(piece) === "KING" && Math.abs(toCol - fromCol) === 2) {
    if (toCol > fromCol) {
      newBoard[toRow][7] = null;
      newBoard[toRow][toCol - 1] = `${piece[0]}-rook`;
    } else {
      newBoard[toRow][0] = null;
      newBoard[toRow][toCol + 1] = `${piece[0]}-rook`;
    }
  }

  return newBoard;
};

export const buildMove = (from, to, piece) => ({
  from: from,
  to: to,
  pieceColor: getPieceColor(piece),
  pieceType: getPieceType(piece),
});
