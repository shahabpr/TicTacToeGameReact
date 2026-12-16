import {useState} from 'react'

import Player from "./components/Player.jsx";
import GameBoard from "./components/GameBoard.jsx";

export default function App() {

    const [activePlayer , setActivePlayer] = useState('X')

    function handleActivePlayer(){
        setActivePlayer((curActivePlayer) => curActivePlayer === 'X' ? 'O' : 'X')
    }

    return (
        <main>
            <div id="game-container">
                <ol id="players" className="highlight-player">
                    <Player initialName="player1" symbol="X" isActive={activePlayer === 'X'} />
                    <Player initialName="player2" symbol="O" isActive={activePlayer === 'O'} />
                </ol>
                <GameBoard onSelectSquare={handleActivePlayer} activePlayerSymbol={activePlayer}/>
            </div>
        </main>
    )
}
