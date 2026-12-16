import {useState} from "react";

const initialArray = [
    [null, null, null],
    [null, null, null],
    [null, null, null],
]

export default function GameBoard({onSelectSquare , activePlayerSymbol} ) {

    const [gameBoard, setGameBoard] = useState(initialArray)

    function handleGameboard(rowIndex, colIndex) {
        setGameBoard((currenGameBoard) => {
            const updatedGameBoard = [...currenGameBoard.map((innerArray) => [...innerArray])]
            updatedGameBoard[rowIndex][colIndex] = activePlayerSymbol
            return updatedGameBoard
        })

        onSelectSquare()
    }

    return (
        <ol id="game-board">
            {gameBoard.map((row, rowIndex) => <li key={rowIndex}>
                <ol>
                    {row.map((playerSymbol, colIndex) => <li key={colIndex}>
                        <button onClick={() => handleGameboard(rowIndex, colIndex)}>
                            {playerSymbol}
                        </button>
                    </li>)}
                </ol>
            </li>)
            }
        </ol>
    )
}