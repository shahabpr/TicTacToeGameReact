import {useState} from 'react'

export default function Player({initialName, symbol}) {

    const [playerName, setPlayerName] = useState(initialName)
    function handlePlayerName(e){
        setPlayerName(e.target.value)
    }

    const [isEditing, setIsEditing] = useState(false)
    function handleEditButton() {
        setIsEditing(isEditing => !isEditing)
    }

    let playerNameShow = <span className="player-name">{playerName}</span>

    if (isEditing) {
        playerNameShow = <input type="text" required value={playerName} onChange={handlePlayerName}/>
    }


    return (
        <li>
            <span className="player">
                {playerNameShow}
                <span className="player-symbol">{symbol}</span>
            </span>

            <button onClick={handleEditButton}>
                {isEditing ? 'save' : 'edit'}
            </button>
        </li>
    )
}