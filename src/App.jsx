import {useEffect, useState} from 'react'

import Player from "./components/Player.jsx";
import GameBoard from "./components/GameBoard.jsx";
import Log from "./components/Log.jsx";
import WinedPlayer from "./components/WinedPlayer.jsx";
import GameOver from "./components/GameOver.jsx";

// هر خط برنده با ایندکس خانه‌ها (۰ تا ۸) تعریف شده است.
// به جای شمردن دستی سطر و ستون و قطرها، کافی است هر ۸ خط برنده را بررسی کنیم
// تا هیچ حالتی (مثل قطرها) جا نیفتد.
const WINNING_LINES = [
    [0, 1, 2], [3, 4, 5], [6, 7, 8], // سطرها
    [0, 3, 6], [1, 4, 7], [2, 5, 8], // ستون‌ها
    [0, 4, 8], [2, 4, 6],            // قطرها
]

// این یک تابع خالص (pure function) است: خروجی‌اش فقط به ورودی (turns) بستگی دارد
// و هیچ state یا side effectی ندارد؛ به همین دلیل تست و فهم آن ساده است.
function getWinner(turns) {
    // برای داشتن ۳ مهره حداقل ۵ حرکت لازم است (X سه حرکت، O دو حرکت)
    if (turns.length < 5) return ''

    // turns را به یک آرایه ۹تایی (صفحه بازی) تبدیل می‌کنیم.
    // ایندکس هر خانه = row * 3 + col
    const board = Array(9).fill(null)
    for (const {square, player} of turns) {
        board[square.row * 3 + square.col] = player
    }

    // اولین خطی که هر سه خانه‌اش با یک نماد پر شده باشد، برنده را مشخص می‌کند
    for (const [a, b, c] of WINNING_LINES) {
        if (board[a] !== null && board[a] === board[b] && board[a] === board[c]) {
            return board[a]
        }
    }

    return ''
}

export default function App() {
    // gameTurns is an array state that store turns one by one...
    // ...as an object {square: {row: rowIndex, col: colIndex}, player: activePlayer}
    const [gameTurns, setGameTurns] = useState([])

    // نکته مهم React (derived state):
    // برنده را در state جداگانه نگه نمی‌داریم، چون از روی gameTurns قابل محاسبه است.
    // هر رندر نسخه تازه‌ای از gameTurns را می‌بیند و winedPlayer هم همان لحظه محاسبه می‌شود؛
    // درسته در هر رندر بازیکن بعدی نوبتش فعال و منتظر کلیک کاربرش است...
    // ...اما آخرین کلیک روی باتن که برای محاسبه برنده نیاز است در دسترس است که X یا O
    // بنابراین هیچ‌وقت state برنده با state حرکات از هم عقب نمی‌ماند.
    const winedPlayer = getWinner(gameTurns)

    // مساوی یعنی بازی تمام شده (۹ حرکت) ولی هیچ برنده‌ای وجود ندارد
    const isDraw = !winedPlayer && gameTurns.length === 9

    // define active player symbol
    // این مقدار هم derived است: چون بازیکن‌ها به نوبت بازی می‌کنند،
    // تعداد زوج حرکات یعنی نوبت X و تعداد فرد یعنی نوبت O.
    const activePlayer = gameTurns.length % 2 === 0 ? 'X' : 'O'

    // نکته مهم React (side effect):
    // useEffect بعد از رندر و بعد از اعمال تغییرات روی DOM اجرا می‌شود،
    // (چون برای برنده از استیت جداگانه استفاده نکردیم و آنرا از استیت جاری gameTurn درایو کردیم)
    // پس اینجا winedPlayer مقدار تازه و به‌روز را دارد
    // آرایه وابستگی [winedPlayer] یعنی این افکت فقط وقتی برنده تغییر کند دوباره اجرا شود.
    useEffect(() => {
        if (winedPlayer) {
            console.log(`Wined player is ${winedPlayer}`)
        }
    }, [winedPlayer])

    function handleGameTurns(rowIndex, colIndex) {
        // اگر بازی تمام شده باشد (برنده داریم یا مساوی شده) حرکت جدیدی ثبت نمی‌شود.
        // هم دکمه‌ها را غیرفعال می‌کند؛ این شرط لایه دفاعی دوم است.
        // ضمن اینکه در این شرایط در GameBoard هم دکمه دیزیبل می شود
        if (winedPlayer || isDraw) return

        // newTurn را فقط یک بار می‌سازیم تا کد تکراری نداشته باشیم
        const newTurn = {square: {row: rowIndex, col: colIndex}, player: activePlayer}

        // نکته مهم React (stale closure):
        // هر رندر یک «عکس» (snapshot) از stateها و توابع دارد. اگر بنویسیم
        //   setGameTurns([newTurn, ...gameTurns])
        // مقدار gameTurns مربوط به همین رندر است؛ اگر دو به‌روزرسانی قبل از رندر بعدی
        // رخ دهند (مثلاً در یک batch)، حرکت قبلی از دست می‌رود.
        // اما فرم تابعی زیر، prevGameTurns را همیشه از جدیدترین state به ما می‌دهد
        // و هیچ‌وقت روی مقدار قدیمی closure گیر نمی‌کند.
        setGameTurns((prevGameTurns) => [newTurn, ...prevGameTurns])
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
                {winedPlayer && <GameOver winner={winedPlayer}/>}
                <GameBoard
                    onSelectSquare={handleGameTurns}
                    turns={gameTurns}
                    endWin={winedPlayer}
                />
            </div>
            <Log
                turns={gameTurns}
            />
            <WinedPlayer wined={winedPlayer} isDraw={isDraw}/>
        </main>
    )
}
