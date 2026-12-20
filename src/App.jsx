import {useState} from 'react'

import Player from "./components/Player.jsx";
import GameBoard from "./components/GameBoard.jsx";
import Log from "./components/Log.jsx";

export default function App() {

    const [activePlayer , setActivePlayer] = useState('X')
    const [gameTurns, setGameTurns] = useState([])

    function handleActivePlayer(rowIndex, colIndex){
        setActivePlayer((curActivePlayer) => curActivePlayer === 'X' ? 'O' : 'X')

        setGameTurns((prevGameTurns) =>{

            let curentPlayer = 'X'
            if (prevGameTurns.length > 0 && prevGameTurns[0].player==='X'){
                curentPlayer = 'O'
            }

            const updatedGameTurns = [
                {square: {row: rowIndex, col: colIndex}, player: curentPlayer},
                ...prevGameTurns,
            ]

            return updatedGameTurns
        })
    }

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
                    onSelectSquare={handleActivePlayer}
                    turns={gameTurns}
                />
            </div>
            <Log />
        </main>
    )
}
