import {useState} from 'react'

import Player from "./components/Player.jsx";
import GameBoard from "./components/GameBoard.jsx";
import Log from "./components/Log.jsx";

export default function App() {
    const [gameTurns, setGameTurns] = useState([])
    // gameTurns is an array state that store each turn as an object {square: {row: rowIndex, col: colIndex}, player: curentPlayer}
    function handleGameTurns(rowIndex, colIndex) {
        setGameTurns((prevGameTurns) => {
            let curentPlayer = 'X'
            if (prevGameTurns.length > 0 && prevGameTurns[0].player === 'X') {
                curentPlayer = 'O'
            }
            // here we shift last pressed button info in first index of gameTurns array
            // prevGameTurns array ~ previous gameTurns array
            // info -> row , col , player symbol
            const updatedGameTurns = [
                {square: {row: rowIndex, col: colIndex}, player: curentPlayer},
                ...prevGameTurns,
            ]
            // this return updatedGameTurns put in gameTurn state
            return updatedGameTurns
        })
    };
    const activePlayer = gameTurns.length > 0 && gameTurns[0].player === 'X' ? 'O' : 'X'

    return (
        <main>
            <div id="game-container">
                <ol id="players" className="highlight-player">
                    <Player
                        initialName="player1"
                        playerSymbol="X"
                        isActive={activePlayer === 'X'}
                    />
                    <Player
                        initialName="player2"
                        playerSymbol="O"
                        isActive={activePlayer === 'O'}
                    />
                </ol>
                <GameBoard
                    onSelectSquare={handleGameTurns}
                    turns={gameTurns}
                />
            </div>
            <Log />
        </main>
    )
}
