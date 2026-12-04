package Chess.demo;

import Chess.demo.exceptions.InvalidChessException;
import Chess.demo.modelsandDTO.GameState;
import Chess.demo.modelsandDTO.Move;
import Chess.demo.modelsandDTO.MoveValidationResult;
import Chess.demo.modelsandDTO.PieceColor;
import Chess.demo.modelsandDTO.PieceType;
import Chess.demo.rules.BoardUtils;
import Chess.demo.rules.GameThreatAnalyzer;
import Chess.demo.service.MoveValidationService;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;

import static org.junit.jupiter.api.Assertions.*;

@SpringBootTest
class ChessBackendApplicationTests {

	@Autowired
	private BoardUtils boardUtils;

	@Autowired
	private GameState gameState;

	@Autowired
	private GameThreatAnalyzer threatAnalyzer;

	@Autowired
	private MoveValidationService moveValidationService;

	@Autowired
	private ObjectMapper objectMapper;

	@BeforeEach
	void resetGame() {
		gameState.reset();
	}

	@Test
	void contextLoads() {
	}

	@Test
	void promotesPawnToChosenPieceAndRequiresPromotionChoice() {
		setBoard(
				"       k",
				"P       ",
				"        ",
				"        ",
				"        ",
				"        ",
				"        ",
				"       K"
		);

		Move missingChoice = move("a7", "a8", PieceType.PAWN, PieceColor.White);
		assertThrows(InvalidChessException.class, () -> moveValidationService.validateMove(missingChoice));

		Move promoteToKnight = move("a7", "a8", PieceType.PAWN, PieceColor.White);
		promoteToKnight.setPromotionType(PieceType.KNIGHT);
		MoveValidationResult result = moveValidationService.validateMove(promoteToKnight);

		assertTrue(result.isValid());
		assertEquals('N', boardUtils.getPiece(0, 0));
	}

	@Test
	void rejectsMovesToTheSameSquare() {
		MoveValidationResult result = moveValidationService.validateMove(
				move("a1", "a1", PieceType.ROOK, PieceColor.White));

		assertFalse(result.isValid());
		assertEquals('R', boardUtils.getPiece(7, 0));
		assertTrue(gameState.isWhiteTurn());
	}

	@Test
	void capturesEnPassantOnTheImmediatelyFollowingTurn() {
		setBoard(
				"       k",
				"   p    ",
				"        ",
				"    P   ",
				"        ",
				"        ",
				"        ",
				"       K"
		);
		gameState.setWhiteTurn(false);

		moveValidationService.validateMove(move("d7", "d5", PieceType.PAWN, PieceColor.Black));
		assertEquals("d6", gameState.getEnPassantTarget());

		MoveValidationResult result = moveValidationService.validateMove(
				move("e5", "d6", PieceType.PAWN, PieceColor.White));

		assertTrue(result.isValid());
		assertEquals('P', boardUtils.getPiece(2, 3));
		assertEquals(' ', boardUtils.getPiece(3, 3));
		assertTrue(gameState.getMoveHistory().get(1).enPassant());
	}

	@Test
	void endsDrawOnThreefoldRepetition() {
		setBoard(
				" n     k",
				"        ",
				"        ",
				"        ",
				"        ",
				"        ",
				"        ",
				" N     K"
		);

		for (int repetition = 0; repetition < 2; repetition++) {
			moveValidationService.validateMove(move("b1", "c3", PieceType.KNIGHT, PieceColor.White));
			moveValidationService.validateMove(move("b8", "c6", PieceType.KNIGHT, PieceColor.Black));
			moveValidationService.validateMove(move("c3", "b1", PieceType.KNIGHT, PieceColor.White));
			MoveValidationResult result = moveValidationService.validateMove(
					move("c6", "b8", PieceType.KNIGHT, PieceColor.Black));
			if (repetition == 1) {
				assertTrue(result.isDraw());
				assertEquals("Threefold repetition", result.getDrawReason());
			}
		}

		assertTrue(gameState.isGameOver());
	}

	@Test
	void detectsFiftyMoveRuleAndInsufficientMaterialDraws() {
		setBoard(
				"k      r",
				"        ",
				"        ",
				"        ",
				"        ",
				"        ",
				"        ",
				"K      R"
		);
		gameState.setHalfmoveClock(99);

		MoveValidationResult fiftyMoveDraw = moveValidationService.validateMove(
				move("h1", "h2", PieceType.ROOK, PieceColor.White));

		assertTrue(fiftyMoveDraw.isDraw());
		assertEquals("50-move rule", fiftyMoveDraw.getDrawReason());

		gameState.reset();
		setBoard(
				"       k",
				"        ",
				"        ",
				"        ",
				"        ",
				"        ",
				"        ",
				" N     K"
		);
		MoveValidationResult materialDraw = moveValidationService.validateMove(
				move("b1", "c3", PieceType.KNIGHT, PieceColor.White));

		assertTrue(materialDraw.isDraw());
		assertEquals("Insufficient material", materialDraw.getDrawReason());
	}

	@Test
	void detectsCheckmateAndKeepsFinalPosition() {
		setBoard(
				"k       ",
				"        ",
				" QK     ",
				"        ",
				"        ",
				"        ",
				"        ",
				"        "
		);

		MoveValidationResult result = moveValidationService.validateMove(
				move("b6", "b7", PieceType.QUEEN, PieceColor.White));

		assertEquals(PieceColor.Black, result.getIsCheckmate());
		assertEquals(PieceColor.White, result.getWinner());
		assertFalse(result.isStalemate());
		assertTrue(gameState.isGameOver());
		assertEquals('Q', boardUtils.getPiece(1, 1));
		JsonNode response = objectMapper.valueToTree(result);
		assertEquals("Black", response.get("isCheckmate").asText());
		assertFalse(response.get("isStalemate").asBoolean());
		assertFalse(response.has("stalemate"));
		assertFalse(response.has("draw"));
		assertThrows(InvalidChessException.class, () -> moveValidationService.validateMove(
				move("a8", "a7", PieceType.KING, PieceColor.Black)));
	}

	@Test
	void detectsStalemateWithoutResettingBoard() {
		setBoard(
				"k       ",
				"        ",
				" QK     ",
				"        ",
				"        ",
				"        ",
				"        ",
				"        "
		);

		MoveValidationResult result = moveValidationService.validateMove(
				move("b6", "c7", PieceType.QUEEN, PieceColor.White));

		assertTrue(result.isStalemate());
		assertNull(result.getWinner());
		assertNull(result.getIsCheckmate());
		assertTrue(gameState.isGameOver());
		assertEquals('Q', boardUtils.getPiece(1, 2));
		assertFalse(threatAnalyzer.isKingInCheck(PieceColor.Black));
		JsonNode response = objectMapper.valueToTree(result);
		assertTrue(response.get("isStalemate").asBoolean());
		assertTrue(response.get("isCheckmate").isNull());
	}

	private void setBoard(String... rows) {
		char[][] board = new char[8][8];
		for (int row = 0; row < rows.length; row++) {
			board[row] = rows[row].toCharArray();
		}
		boardUtils.setBoard(board);
		gameState.setWhiteTurn(true);
	}

	private Move move(String from, String to, PieceType pieceType, PieceColor color) {
		return new Move(from, to, pieceType, color, null);
	}
}
