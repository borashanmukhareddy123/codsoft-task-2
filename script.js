const boardElement = document.getElementById('board');
const statusElement = document.getElementById('status');
const restartButton = document.getElementById('restart');

const HUMAN = 'X';
const AI = 'O';
let board = Array(9).fill(null);
let gameOver = false;

const winningLines = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6],
];

function createBoard() {
  boardElement.innerHTML = '';
  board.forEach((cell, index) => {
    const tile = document.createElement('button');
    tile.className = 'cell';
    tile.textContent = cell || '';
    tile.disabled = Boolean(cell) || gameOver;
    tile.addEventListener('click', () => handleHumanMove(index));
    if (cell) tile.classList.add('disabled');
    boardElement.appendChild(tile);
  });
}

function handleHumanMove(index) {
  if (gameOver || board[index]) return;
  board[index] = HUMAN;
  updateBoard();
  const result = checkGameOver(board);
  if (result) return finishGame(result);
  aiMove();
}

function aiMove() {
  const best = minimax(board, AI);
  board[best.index] = AI;
  updateBoard();
  const result = checkGameOver(board);
  if (result) finishGame(result);
}

function updateBoard() {
  createBoard();
  if (!gameOver) {
    statusElement.textContent = 'AI is waiting for your move.';
  }
}

function finishGame(result) {
  gameOver = true;
  if (result.winner === HUMAN) {
    statusElement.textContent = 'You win!';
  } else if (result.winner === AI) {
    statusElement.textContent = 'AI wins!';
  } else {
    statusElement.textContent = 'It\'s a draw.';
  }
  createBoard();
}

function checkGameOver(boardState) {
  for (const [a, b, c] of winningLines) {
    if (
      boardState[a] &&
      boardState[a] === boardState[b] &&
      boardState[a] === boardState[c]
    ) {
      return { winner: boardState[a], line: [a, b, c] };
    }
  }
  if (boardState.every(Boolean)) {
    return { winner: null };
  }
  return null;
}

function minimax(newBoard, player) {
  const availSpots = newBoard
    .map((value, idx) => (value === null ? idx : null))
    .filter((value) => value !== null);

  const gameResult = checkGameOver(newBoard);
  if (gameResult) {
    if (gameResult.winner === HUMAN) {
      return { score: -10 };
    } else if (gameResult.winner === AI) {
      return { score: 10 };
    } else {
      return { score: 0 };
    }
  }

  const moves = [];

  for (const index of availSpots) {
    const move = {};
    move.index = index;
    newBoard[index] = player;

    if (player === AI) {
      const result = minimax(newBoard, HUMAN);
      move.score = result.score;
    } else {
      const result = minimax(newBoard, AI);
      move.score = result.score;
    }

    newBoard[index] = null;
    moves.push(move);
  }

  let bestMove;
  if (player === AI) {
    let bestScore = -Infinity;
    for (const move of moves) {
      if (move.score > bestScore) {
        bestScore = move.score;
        bestMove = move;
      }
    }
  } else {
    let bestScore = Infinity;
    for (const move of moves) {
      if (move.score < bestScore) {
        bestScore = move.score;
        bestMove = move;
      }
    }
  }

  return bestMove;
}

function resetGame() {
  board = Array(9).fill(null);
  gameOver = false;
  statusElement.textContent = 'Your move.';
  createBoard();
}

restartButton.addEventListener('click', resetGame);
resetGame();
