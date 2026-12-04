package Chess.demo.rules;

import Chess.demo.modelsandDTO.Move;
import Chess.demo.modelsandDTO.GameState;
import Chess.demo.modelsandDTO.PieceColor;
import Chess.demo.modelsandDTO.PieceType;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Component;

@Component
public class GameThreatAnalyzer {


    private final ValidationFinder validationFinder;
    private final BoardUtils boardUtils;
    private final GameState gameState;
    @Autowired
    public GameThreatAnalyzer(BoardUtils boardUtils,
                              ValidationFinder validationFinder,
                              GameState gameState) {
        this.boardUtils = boardUtils;
        this.validationFinder = validationFinder;
        this.gameState = gameState;
    }


    public boolean isKingInCheck(PieceColor color) {
        int[] kingPos = boardUtils.findKing(color);
        return isKingInCheck(color, kingPos);
    }


    public boolean isKingInCheck(PieceColor color , int[] kingPos) {
        char[][] board = boardUtils.getBoard();

        for (int x = 0; x < 8; x++) {
            for (int y = 0; y < 8; y++) {
                char piece = board[x][y];
                if (boardUtils.isFriendlyPiece(piece, color) || piece == ' ') continue;
                if (Character.toLowerCase(piece) == 'k'
                        && Math.max(Math.abs(x - kingPos[0]), Math.abs(y - kingPos[1])) > 1) {
                    continue;
                }

                Move pseudoMove = new Move();
                pseudoMove.setFrom(boardUtils.toChessNotation(x, y));
                pseudoMove.setTo(boardUtils.toChessNotation(kingPos[0], kingPos[1]));
                pseudoMove.setPieceColor(boardUtils.oppositeColor(color));

                MoveValidator validator = validationFinder.getValidatorFor(piece);
                if (validator.isValid(pseudoMove)) {
                    return true; // King is under attack
                }
            }
        }

        return false;
    }

    public boolean isCheckMate(PieceColor color){
        return isKingInCheck(color) && !playerHasLegalMove(color);
    }

    public boolean isStaleMate(PieceColor color){
        return (!isKingInCheck(color) && !playerHasLegalMove(color));
    }

    private boolean playerHasLegalMove(PieceColor color) {
        char[][] board = boardUtils.getBoard();

        for (int x = 0; x < 8; x++) {
            for (int y = 0; y < 8; y++) {
                char piece = board[x][y];

                if (boardUtils.isOpponentPiece(piece, color) || piece == ' ') continue;

                String from = boardUtils.toChessNotation(x, y);
                MoveValidator validator = validationFinder.getValidatorFor(piece);

                for (int i = 0; i < 8; i++) {
                    for (int j = 0; j < 8; j++) {
                        if (x == i && y == j) continue;

                        char target = boardUtils.getPiece(i, j);
                        char opposingKing = color == PieceColor.White ? 'k' : 'K';
                        if (target == opposingKing) continue;

                        String to = boardUtils.toChessNotation(i, j);
                        Move move = new Move();
                        move.setFrom(from);
                        move.setTo(to);
                        move.setPieceColor(color);
                        move.setPieceType(pieceType(piece));

                        if (!validator.isValid(move)) continue;

                        boolean enPassant = isEnPassantMove(move, color, target);
                        int[] enPassantCapture = enPassant
                                ? enPassantCaptureSquare(color, i, j) : null;
                        char enPassantPiece = enPassant
                                ? boardUtils.getPiece(enPassantCapture[0], enPassantCapture[1]) : ' ';
                        char captured = target;
                        boardUtils.makeMove(move);
                        if (enPassant) boardUtils.setPiece(enPassantCapture[0], enPassantCapture[1], ' ');
                        boolean promotion = move.getPieceType() == PieceType.PAWN
                                && ((color == PieceColor.White && i == 0) || (color == PieceColor.Black && i == 7));
                        if (promotion) {
                            boardUtils.setPiece(i, j, color == PieceColor.White ? 'Q' : 'q');
                        }
                        boolean kingSafe = !isKingInCheck(color);
                        if (promotion) boardUtils.setPiece(i, j, piece);
                        boardUtils.revertMove(move, captured);
                        if (enPassant) {
                            boardUtils.setPiece(enPassantCapture[0], enPassantCapture[1], enPassantPiece);
                        }

                        if (kingSafe) return true;
                    }
                }
            }
        }

        return false;
    }

    private PieceType pieceType(char piece) {
        return switch (Character.toLowerCase(piece)) {
            case 'p' -> PieceType.PAWN;
            case 'r' -> PieceType.ROOK;
            case 'n' -> PieceType.KNIGHT;
            case 'b' -> PieceType.BISHOP;
            case 'q' -> PieceType.QUEEN;
            case 'k' -> PieceType.KING;
            default -> throw new IllegalStateException("Unknown piece: " + piece);
        };
    }

    private boolean isEnPassantMove(Move move, PieceColor color, char target) {
        return move.getPieceType() == PieceType.PAWN
                && target == ' '
                && move.getTo().equals(gameState.getEnPassantTarget())
                && Math.abs(move.getFrom().charAt(0) - move.getTo().charAt(0)) == 1;
    }

    private int[] enPassantCaptureSquare(PieceColor color, int targetRow, int targetCol) {
        return new int[]{targetRow + (color == PieceColor.White ? 1 : -1), targetCol};
    }
}
