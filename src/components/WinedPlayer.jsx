// این کامپوننت فقط نمایش‌دهنده (presentational) است و هیچ stateای ندارد.
// مقدار برنده (wined) و وضعیت مساوی (isDraw) از والد (App) می‌آید؛
// چون هر دو از روی gameTurns محاسبه می‌شوند، اینجا نیازی به state جدا نیست.
export default function WinedPlayer({wined, isDraw}) {
    if (wined) {
        return (
            <div className="winedPlayer">
                <h2>Winner: {wined}</h2>
            </div>
        )
    }

    if (isDraw) {
        return (
            <div className="winedPlayer">
                <h2>Draw!</h2>
            </div>
        )
    }

    // تا وقتی بازی تمام نشده این متن رندر می‌شود
    return (<p>بازی در حال انجام..</p>)
}
