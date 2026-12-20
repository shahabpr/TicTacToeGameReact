import {useState} from 'react'

export default function Player({initialName, playerSymbol, isActive}) {

    const [isEditing, setIsEditing] = useState(false)
    const [playerName, setPlayerName] = useState(initialName)

    function handleEditButton() {
        setIsEditing(isEditing => !isEditing)
    }

    function handlePlayerName(e) {
        setPlayerName(e.target.value)
    }


    let editablePlayerName = <span className="player-name">{playerName}</span>

    if (isEditing) {
        editablePlayerName = <input type="text" required value={playerName} onChange={handlePlayerName}/>
    }


    return (
        <li className={isActive ? 'active' : undefined}>
            <span className="player">
                {editablePlayerName}
                <span className="player-symbol">{playerSymbol}</span>
            </span>

            <button onClick={handleEditButton}>
                {isEditing ? 'save' : 'edit'}
            </button>
        </li>
    )
}