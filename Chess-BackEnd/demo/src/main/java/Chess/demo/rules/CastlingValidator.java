package Chess.demo.rules;

import Chess.demo.modelsandDTO.GameState;
import Chess.demo.modelsandDTO.Move;
import Chess.demo.modelsandDTO.PieceColor;
import Chess.demo.modelsandDTO.PieceType;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.context.annotation.Lazy;
import org.springframework.stereotype.Component;

@Component
public class CastlingValidator {


    private final GameThreatAnalyzer threatAnalyzer;
    private final BoardUtils boardUtils;
    private final RookValidator rookValidator;
    private final GameState gameState;
    @Autowired
    public CastlingValidator(BoardUtils boardUtils ,
                             RookValidator rookValidator,
                             GameState gameState,
                             @Lazy GameThreatAnalyzer threatAnalyzer){
        this.boardUtils = boardUtils;
        this.rookValidator = rookValidator;
        this.gameState = gameState;
        this.threatAnalyzer = threatAnalyzer;
    }



    public boolean isCastling(int fromX, int fromY, int toY, PieceColor color) {

        if (color == PieceColor.White && gameState.isWhiteKingMoved()) return false;
        if (color == PieceColor.Black && gameState.isBlackKingMoved()) return false;
        if (threatAnalyzer.isKingInCheck(color)) return false;

        if (toY > fromY) {
            int rookY = 7;
            char rook = boardUtils.getPiece(fromX, rookY);
            boolean rookHasMoved = rookValidator.hasRookMoved(fromX, rookY);

            if (color == PieceColor.White && (rook != 'R' || rookHasMoved)) return false;
            if (color == PieceColor.Black && (rook != 'r' || rookHasMoved)) return false;

            for (int y = fromY + 1; y < rookY; y++) {
                if (boardUtils.getPiece(fromX, y) != ' ') return false;
            }
            return kingCanCastleThrough(fromX, fromY, toY, color);
        }

        if (toY < fromY) {
            int rookY = 0;
            char rook = boardUtils.getPiece(fromX, rookY);
            boolean rookHasMoved = rookValidator.hasRookMoved(fromX, rookY);

            if (color == PieceColor.White && (rook != 'R' || rookHasMoved)) return false;
            if (color == PieceColor.Black && (rook != 'r' || rookHasMoved)) return false;

            for (int y = rookY + 1; y < fromY; y++) {
                if (boardUtils.getPiece(fromX, y) != ' ') return false;
            }
            return kingCanCastleThrough(fromX, fromY, toY, color);
        }

        return false;
    }

    private boolean kingCanCastleThrough(int row, int fromCol, int toCol, PieceColor color) {
        int step = Integer.signum(toCol - fromCol);
        for (int col = fromCol + step; col != toCol + step; col += step) {
            Move probe = new Move(
                    boardUtils.toChessNotation(row, fromCol),
                    boardUtils.toChessNotation(row, col),
                    PieceType.KING,
                    color,
                    null
            );
            char captured = boardUtils.getPiece(row, col);
            boardUtils.makeMove(probe);
            boolean attacked = threatAnalyzer.isKingInCheck(color, new int[]{row, col});
            boardUtils.revertMove(probe, captured);
            if (attacked) return false;
        }
        return true;
    }

}
