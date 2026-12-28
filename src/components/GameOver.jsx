export default function GameOver({winner}){
    return (
        <div className="game-over">
            <h2>Game Over</h2>
            <p>{winner} won!</p>
            <button>Rematch!</button>
        </div>
    )
}