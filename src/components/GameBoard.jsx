const initialGameBoard = [
    [null, null, null],
    [null, null, null],
    [null, null, null],
]

export default function GameBoard({onSelectSquare, turns, endWin} ) {

    let gameBoard = [...initialGameBoard.map(row => [...row])]

    for (const turn of turns){
        const {square, player } = turn // destructuring
        const {row , col} = square     // destructuring
        gameBoard[row][col] = player
    }

    return (
        <ol id="game-board">
            {gameBoard.map((row, rowIndex) => <li key={rowIndex}>
                <ol>
                    {row.map((playerSymbol, colIndex) => <li key={colIndex}>
                        <button
                            onClick={() => onSelectSquare(rowIndex, colIndex)}
                            disabled={playerSymbol !== null || endWin !== ''}
                        >
                            {playerSymbol}
                        </button>
                    </li>)}
                </ol>
            </li>)
            }
        </ol>
    )
}