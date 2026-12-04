package Chess.demo.service;

import Chess.demo.exceptions.InvalidChessException;
import Chess.demo.modelsandDTO.*;
import Chess.demo.rules.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.Locale;

@Service
public class MoveValidationService {
    private final BoardUtils boardUtils;
    private final GameThreatAnalyzer threatAnalyzer;
    private final GameState gameState;
    private final ValidationFinder validationFinder;


    @Autowired
    public MoveValidationService(
            BoardUtils boardUtils,
            GameThreatAnalyzer threatAnalyzer,
            GameState gameState,
            ValidationFinder validationFinder
    ) {
        this.boardUtils = boardUtils;
        this.threatAnalyzer = threatAnalyzer;
        this.gameState = gameState;
        this.validationFinder = validationFinder;
    }


    public MoveValidationResult validateMove(Move move) {
        PieceColor color = move.getPieceColor();
        PieceColor opponentColor = boardUtils.oppositeColor(color);
        String message;

        if (gameState.isGameOver()) {
            throw new InvalidChessException("The game is over. Reset the game to play again.");
        }

        if (!(color == PieceColor.White) && !(color == PieceColor.Black)){
            throw new InvalidChessException("Invalid color: " + color);
        }

        if ((gameState.isWhiteTurn() && !(color == PieceColor.White)) || (!gameState.isWhiteTurn() && (color == PieceColor.White))) {
            throw new InvalidChessException("Not " + color + "'s turn");
        }

        int[] from = boardUtils.toBoardIndex(move.getFrom());
        int[] to = boardUtils.toBoardIndex(move.getTo());
        if (from[0] == to[0] && from[1] == to[1]) {
            return invalidMove("A piece must move to a different square.");
        }
        MoveValidator validator = validationFinder.getValidatorFor(move.getPieceType().getSymbol());
        if (validator == null) {
            throw new InvalidChessException("Unsupported piece type: " + move.getPieceType());
        }

        char pieceAtFrom = boardUtils.getPiece(from[0], from[1]);
        if (pieceAtFrom == ' ' || boardUtils.isOpponentPiece(pieceAtFrom, color)
                || Character.toLowerCase(pieceAtFrom) != move.getPieceType().getSymbol()) {
            throw new InvalidChessException("The selected piece does not match the piece on " + move.getFrom());
        }

        char targetPiece = boardUtils.getPiece(to[0], to[1]);
        if (targetPiece == (color == PieceColor.White ? 'k' : 'K')) {
            throw new InvalidChessException("A king cannot be captured.");
        }
        boolean promotes = move.getPieceType() == PieceType.PAWN
                && ((color == PieceColor.White && to[0] == 0) || (color == PieceColor.Black && to[0] == 7));
        if (promotes && !isPromotionType(move.getPromotionType())) {
            throw new InvalidChessException("Choose a queen, rook, bishop, or knight to promote the pawn.");
        }
        if (!promotes && move.getPromotionType() != null) {
            throw new InvalidChessException("Only a pawn reaching the final rank can be promoted.");
        }

        if (!validator.isValid(move)){
            message = "The Move is Not Valid, " + move.getPieceType() + " can't go from " + move.getFrom() + " to " + move.getTo();
            return invalidMove(message);
       }
        gameState.getPositionCounts().putIfAbsent(positionKey(), 1);
        char captured = boardUtils.getPiece(to[0], to[1]);
        boolean enPassant = isEnPassantMove(move, color, captured);
        int[] enPassantCapture = enPassant ? enPassantCaptureSquare(color, to) : null;
        char enPassantPiece = enPassant
                ? boardUtils.getPiece(enPassantCapture[0], enPassantCapture[1]) : ' ';

        boardUtils.makeMove(move);
        if (enPassant) boardUtils.setPiece(enPassantCapture[0], enPassantCapture[1], ' ');
        if (promotes) {
            char promotedPiece = move.getPromotionType().getSymbol();
            boardUtils.setPiece(to[0], to[1], color == PieceColor.White
                    ? Character.toUpperCase(promotedPiece) : promotedPiece);
        }
        boolean isOwnKingInCheck = threatAnalyzer.isKingInCheck(color);


        if (isOwnKingInCheck) {
            if (promotes) boardUtils.setPiece(to[0], to[1], pieceAtFrom);
            boardUtils.revertMove(move, captured);
            if (enPassant) {
                boardUtils.setPiece(enPassantCapture[0], enPassantCapture[1], enPassantPiece);
            }
            return invalidMove("Be Careful, That move puts Your Own King in Check");
        }

        updateMovementRights(pieceAtFrom, captured, from, to, color);
        if (pieceAtFrom == 'P' || pieceAtFrom == 'p' || captured != ' ') {
            gameState.setHalfmoveClock(0);
        } else {
            gameState.setHalfmoveClock(gameState.getHalfmoveClock() + 1);
        }
        gameState.setEnPassantTarget(null);
        if (Character.toLowerCase(pieceAtFrom) == 'p' && Math.abs(to[0] - from[0]) == 2) {
            gameState.setEnPassantTarget(boardUtils.toChessNotation((from[0] + to[0]) / 2, from[1]));
        }
        gameState.toggleTurn();
        PieceColor inCheck = threatAnalyzer.isKingInCheck(opponentColor) ? opponentColor : null;
        PieceColor checkmate = threatAnalyzer.isCheckMate(opponentColor) ? opponentColor : null;
        PieceColor winner = (checkmate == null) ? null : color;
        boolean stalemate = threatAnalyzer.isStaleMate(opponentColor);
        String drawReason = null;
        if (stalemate) {
            drawReason = "Stalemate";
        } else if (checkmate == null) {
            int positionCount = gameState.getPositionCounts().merge(positionKey(), 1, Integer::sum);
            if (positionCount >= 3) {
                drawReason = "Threefold repetition";
            } else if (gameState.getHalfmoveClock() >= 100) {
                drawReason = "50-move rule";
            } else if (hasInsufficientMaterial()) {
                drawReason = "Insufficient material";
            }
        }
        boolean isDraw = drawReason != null;
        if (isDraw || checkmate != null) {
            gameState.setGameOver(true);
            gameState.setResult(winner);
        }
        message = "Success";
        MoveValidationResult result = new MoveValidationResult(
                message, winner, inCheck, checkmate, stalemate, isDraw, drawReason, true);
        gameState.setLastMoveResult(result);
        char capturedPiece = enPassant ? enPassantPiece : captured;
        gameState.getMoveHistory().add(new Move.MoveHistory(
                move.getFrom().toLowerCase(Locale.ROOT),
                move.getTo().toLowerCase(Locale.ROOT),
                move.getPieceType(),
                color,
                move.getPromotionType(),
                capturedPiece == ' ' ? null : String.valueOf(capturedPiece),
                enPassant
        ));
        return result;
    }

    private MoveValidationResult invalidMove(String message) {
        return new MoveValidationResult(message, null, null, null, false, false, null, false);
    }

    private boolean isEnPassantMove(Move move, PieceColor color, char target) {
        return move.getPieceType() == PieceType.PAWN
                && target == ' '
                && move.getTo().equalsIgnoreCase(gameState.getEnPassantTarget())
                && Math.abs(move.getFrom().charAt(0) - move.getTo().charAt(0)) == 1;
    }

    private int[] enPassantCaptureSquare(PieceColor color, int[] target) {
        return new int[]{target[0] + (color == PieceColor.White ? 1 : -1), target[1]};
    }

    private boolean isPromotionType(PieceType piece) {
        return piece == PieceType.QUEEN || piece == PieceType.ROOK
                || piece == PieceType.BISHOP || piece == PieceType.KNIGHT;
    }

    private void updateMovementRights(char movedPiece, char capturedPiece,
                                      int[] from, int[] to, PieceColor color) {
        if (Character.toLowerCase(movedPiece) == 'k') {
            if (color == PieceColor.White) {
                gameState.setWhiteKingMoved(true);
                if (Math.abs(to[1] - from[1]) == 2) gameState.setWhiteCastled(true);
            } else {
                gameState.setBlackKingMoved(true);
                if (Math.abs(to[1] - from[1]) == 2) gameState.setBlackCastled(true);
            }
        }

        if (Character.toLowerCase(movedPiece) == 'r') {
            markRookMoved(from[0], from[1], color);
        }
        if (capturedPiece != ' ' && Character.toLowerCase(capturedPiece) == 'r') {
            markRookMoved(to[0], to[1], boardUtils.oppositeColor(color));
        }
    }

    private void markRookMoved(int row, int col, PieceColor color) {
        if (color == PieceColor.White && row == 7) {
            if (col == 0) gameState.setWhiteQueenRookMoved(true);
            if (col == 7) gameState.setWhiteKingRookMoved(true);
        } else if (color == PieceColor.Black && row == 0) {
            if (col == 0) gameState.setBlackQueenRookMoved(true);
            if (col == 7) gameState.setBlackKingRookMoved(true);
        }
    }

    private boolean hasInsufficientMaterial() {
        int minorPieces = 0;
        int bishopSquareColor = -1;
        boolean bishopsOnly = true;

        for (int row = 0; row < 8; row++) {
            for (int col = 0; col < 8; col++) {
                char piece = boardUtils.getPiece(row, col);
                switch (Character.toLowerCase(piece)) {
                    case ' ':
                    case 'k':
                        break;
                    case 'b':
                        minorPieces++;
                        int squareColor = (row + col) % 2;
                        if (bishopSquareColor == -1) bishopSquareColor = squareColor;
                        else if (bishopSquareColor != squareColor) bishopSquareColor = 2;
                        break;
                    case 'n':
                        minorPieces++;
                        bishopsOnly = false;
                        break;
                    default:
                        return false;
                }
            }
        }

        return minorPieces <= 1 || (bishopsOnly && bishopSquareColor >= 0 && bishopSquareColor < 2);
    }

    private String positionKey() {
        StringBuilder key = new StringBuilder(70);
        for (int row = 0; row < 8; row++) {
            for (int col = 0; col < 8; col++) key.append(boardUtils.getPiece(row, col));
        }
        key.append(gameState.isWhiteTurn() ? 'w' : 'b');
        key.append(gameState.isWhiteKingMoved() ? '-' : 'K');
        key.append(gameState.isWhiteQueenRookMoved() ? '-' : 'Q');
        key.append(gameState.isWhiteKingRookMoved() ? '-' : 'k');
        key.append(gameState.isBlackKingMoved() ? '-' : 'q');
        key.append(gameState.isBlackQueenRookMoved() ? '-' : 'r');
        key.append(gameState.isBlackKingRookMoved() ? '-' : 's');
        key.append(hasEnPassantCapture() ? gameState.getEnPassantTarget() : "-");
        return key.toString();
    }

    private boolean hasEnPassantCapture() {
        String target = gameState.getEnPassantTarget();
        if (target == null) return false;
        int[] targetPosition = boardUtils.toBoardIndex(target);
        int pawnRow = targetPosition[0] + (gameState.isWhiteTurn() ? 1 : -1);
        char pawn = gameState.isWhiteTurn() ? 'P' : 'p';
        for (int col : new int[]{targetPosition[1] - 1, targetPosition[1] + 1}) {
            if (boardUtils.indexInBounds(pawnRow, col) && boardUtils.getPiece(pawnRow, col) == pawn) return true;
        }
        return false;
    }
}
