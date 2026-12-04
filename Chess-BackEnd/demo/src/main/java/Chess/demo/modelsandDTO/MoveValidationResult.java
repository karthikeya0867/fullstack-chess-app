package Chess.demo.modelsandDTO;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class MoveValidationResult {
    private String message;
    private PieceColor winner;
    private PieceColor inCheck;
    @JsonProperty("isCheckmate")
    private PieceColor isCheckmate;
    private boolean isStalemate;
    private boolean isDraw;
    private String drawReason;
    private boolean valid;

    @JsonProperty("isStalemate")
    public boolean isStalemate() {
        return isStalemate;
    }

    @JsonProperty("isDraw")
    public boolean isDraw() {
        return isDraw;
    }
}
