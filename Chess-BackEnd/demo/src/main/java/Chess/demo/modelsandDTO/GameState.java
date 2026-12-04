package Chess.demo.modelsandDTO;

import Chess.demo.rules.BoardUtils;
import lombok.Data;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Component;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@Component
@Data
public class GameState {

    private BoardUtils boardUtils;
    @Autowired
    public GameState(BoardUtils boardUtils){
        this.boardUtils = boardUtils;
        reset();
    }
    private UUID gameId;
    private char[][] board;
    private boolean isWhiteTurn;
    private List<Move.MoveHistory> moveHistory;

    //castling
    private boolean whiteCastled;
    private boolean blackCastled;
    private boolean whiteKingMoved;
    private boolean blackKingMoved;
    private boolean whiteKingRookMoved;
    private boolean whiteQueenRookMoved;
    private boolean blackKingRookMoved;
    private boolean blackQueenRookMoved;

    //gameInfo
    private UUID whitePlayerId;
    private UUID blackPlayerId;
    private PieceColor result;
    private boolean gameOver;
    private String enPassantTarget;
    private int halfmoveClock;
    private Map<String, Integer> positionCounts;
    private MoveValidationResult lastMoveResult;

    public void reset(){
        this.gameId = UUID.randomUUID();
        boardUtils.resetBoard();
        this.board = boardUtils.getBoard();
        this.isWhiteTurn = true;
        this.moveHistory = new ArrayList<>();
        this.positionCounts = new HashMap<>();
        this.result = null;
        this.gameOver = false;
        this.enPassantTarget = null;
        this.halfmoveClock = 0;
        this.lastMoveResult = null;

        this.whiteCastled = this.blackCastled = false;
        this.whiteKingMoved = this.blackKingMoved = false;
        this.whiteKingRookMoved = this.whiteQueenRookMoved = false;
        this.blackKingRookMoved = this.blackQueenRookMoved = false;
    }

    public void toggleTurn(){
        isWhiteTurn = !isWhiteTurn;
    }
}
