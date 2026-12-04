package Chess.demo.modelsandDTO;

import java.util.List;

public record GameSnapshot(
        String[][] board,
        PieceColor turn,
        List<Move.MoveHistory> moves,
        MoveValidationResult lastMove,
        String enPassantTarget,
        boolean gameOver
) {}
