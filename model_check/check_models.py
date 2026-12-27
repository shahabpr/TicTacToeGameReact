import json
import time
import urllib.error
import urllib.request

BASE_URL = "https://api.hormouz.net/v1"  # یا آدرس پرووایدر شما
#قبل از ران کردن برنامه کلید ای پی آی را در هرمز فعال کنید##
API_KEY = "ng-7eb20a5879c2fd0eaf01748d13d1e8c0"  # کلید API خودتان

MODELS = [
    "deepseek/deepseek-v4.1-flash-1214",
    "anthropic/claude-sonnet-5.5",
    "meta/muse-ember-1.1",
    "openai/gpt-6.3-astra"
]

PROMPT = """فقط JSON معتبر برگردان (بدون ``` یا توضیح اضافه).
یک تابع Python به نام match_windowed_orders(orders: list[tuple[int, str, int, int]], window_sec: int) -> dict بنویس.
هر عنصر orders[i] به شکل (ts, side, qty, price) است؛ orders بر اساس ts صعودی است اما ts تکراری ممکن است وجود داشته باشد.
- اگر window_sec < 0 باشد ValueError بده.
- وقتی یک سفارش "demand" می‌رسد، فقط عرضه های ("supply") با وضعیت فعال که (ts_demand - ts_supply) <= window_sec و supply_price <= demand_price دارند قابل تطبیق اند.
- اولویت انتخاب عرضه: کمترین price، سپس کمترین ts، سپس اندیس کوچکتر.
- هر واحد تطبیق داده شده از qty سفارش demand و supply کم می شود (تطبیق جزئی مجاز است).
- عرضه های با qty == 0 یا منقضی شده (ts_demand - ts_supply > window_sec) دیگر قابل استفاده نیستند.
- خروجی دقیقاً این کلیدها را داشته باشد: {"matched_qty": int, "open_supply_qty": int} (منظور از open_supply_qty مجموع qty باقیمانده supplyهایی است که تا پایان کل لیست هنوز در پنجره window_sec نسبت به آخرین ts قرار دارند؛ اگر orders خالی باشد هر دو 0)."""


def run_asserts(fn) -> None:
    # ۱. لیست خالی
    assert fn([], 10) == {"matched_qty": 0, "open_supply_qty": 0}

    # ۲. اولویت قیمت ارزان‌تر + تطبیق جزئی + انقضای زمانی
    orders = [
        (1, "supply", 5, 100),  # گران‌تر ولی قدیمی‌تر
        (2, "supply", 4, 80),   # ارزان‌تر
        (5, "demand", 6, 100),  # 4 تا از 80 و 2 تا از 100 می‌گیرد -> supply(100) باقیمانده = 3
        (15, "supply", 7, 90),  # ts=15؛ supply(100) در ts=1 در بازه 10 منقضی شده
    ]
    res = fn(orders, 10)
    assert res["matched_qty"] == 6
    assert res["open_supply_qty"] == 7

    # ۳. ts تکراری با window_sec == 0
    same_ts = [
        (10, "supply", 3, 50),
        (10, "demand", 2, 50),
        (10, "supply", 4, 60),
    ]
    assert fn(same_ts, 0) == {"matched_qty": 2, "open_supply_qty": 5}

    # ۴. demand با قیمت پایین‌تر از همه عرضه‌ها
    no_match = [
        (1, "supply", 10, 120),
        (2, "demand", 10, 100),
    ]
    assert fn(no_match, 10) == {"matched_qty": 0, "open_supply_qty": 10}

    # ۵. window_sec منفی
    try:
        fn([(1, "supply", 1, 10)], -1)
        raise AssertionError("Expected ValueError")
    except ValueError:
        pass


def test_model(model: str) -> dict:
    payload = {
        "model": model,
        "temperature": 0,
        "messages": [{"role": "user", "content": PROMPT}],
    }
    req = urllib.request.Request(
        f"{BASE_URL}/chat/completions",
        data=json.dumps(payload).encode("utf-8"),
        headers={
            "Authorization": f"Bearer {API_KEY}",
            "Content-Type": "application/json",
            "User-Agent": "Mozilla/5.0",
        },
        method="POST",
    )

    t0 = time.perf_counter()
    try:
        with urllib.request.urlopen(req, timeout=60) as r:
            body = json.loads(r.read().decode("utf-8"))
        latency_s = time.perf_counter() - t0

        usage = body.get("usage") or {}
        cost = usage.get("cost")
        total_tokens = usage.get("total_tokens")
        reasoning = (usage.get("completion_tokens_details") or {}).get("reasoning_tokens", 0)
        returned_model = body.get("model", "-")

        content = body["choices"][0]["message"].get("content")
        if content is None:
            raise ValueError("Response content is None")
        raw = content.strip()
        parsed = json.loads(raw)

        ns = {}
        exec(parsed["code"], ns)
        run_asserts(ns["match_windowed_orders"])

        status = "PASS" if returned_model == model else "PASS (ALIAS)"
        note = returned_model
    except urllib.error.HTTPError as e:
        latency_s = time.perf_counter() - t0
        cost, total_tokens, reasoning, status = None, None, 0, "HTTP_ERR"
        note = f"HTTP {e.code}"
    except Exception as exc:
        latency_s = time.perf_counter() - t0
        cost, total_tokens, reasoning, status = None, None, 0, "FAIL"
        note = f"{type(exc).__name__}: {exc}"

    return {
        "model": model,
        "status": status,
        "cost": cost,
        "total_tokens": total_tokens,
        "reasoning": reasoning,
        "latency_s": latency_s,
        "note": note,
    }


def main() -> None:
    rows = []
    for model in MODELS:
        print(f"در حال تست {model} ...")
        row = test_model(model)
        rows.append(row)
        print(
            f"  -> {row['status']} | cost={row['cost']} | tokens={row['total_tokens']} | "
            f"reasoning={row['reasoning']} | {row['latency_s']:.2f}s"
        )

    print("\n" + "=" * 112)
    print(
        f"{'مدل':<33} | {'وضعیت':<12} | {'هزینه ($)':<11} | {'Tokens':<8} | "
        f"{'Reasoning':<9} | {'زمان(s)':<7} | {'توضیح'}"
    )
    print("-" * 112)
    total_cost = 0.0
    for r in rows:
        cost_str = "-" if r["cost"] is None else f"{r['cost']:.6f}"
        tok_str = "-" if r["total_tokens"] is None else str(r["total_tokens"])
        if isinstance(r["cost"], (int, float)):
            total_cost += r["cost"]
        print(
            f"{r['model']:<33} | {r['status']:<12} | {cost_str:<11} | {tok_str:<8} | "
            f"{str(r['reasoning']):<9} | {r['latency_s']:<7.2f} | {r['note']}"
        )
    print("-" * 112)
    print(f"جمع هزینه کل: {total_cost:.6f} دلار")

    # رتبه‌بندی مدل‌های PASS بر اساس: هزینه -> توکن کل -> Reasoning -> زمان
    passed = [r for r in rows if str(r["status"]).startswith("PASS")]
    failed = [r for r in rows if not str(r["status"]).startswith("PASS")]

    ranked = sorted(
        passed,
        key=lambda r: (
            float("inf") if r["cost"] is None else float(r["cost"]),
            float("inf") if r["total_tokens"] is None else int(r["total_tokens"]),
            int(r["reasoning"] or 0),
            float(r["latency_s"]),
        ),
    )

    print("\n" + "=" * 112)
    print("رتبه‌بندی بنچمارک (فقط PASS — مبنا: کمترین هزینه، سپس توکن، Reasoning و زمان)")
    print("-" * 112)
    if not ranked:
        print("هیچ مدلی PASS نشد.")
    else:
        best_cost = ranked[0]["cost"]
        for idx, r in enumerate(ranked, start=1):
            cost_val = r["cost"]
            cost_str = "-" if cost_val is None else f"{cost_val:.6f}"
            tok_str = "-" if r["total_tokens"] is None else str(r["total_tokens"])
            if isinstance(cost_val, (int, float)) and isinstance(best_cost, (int, float)) and best_cost > 0:
                ratio_str = f"{cost_val / best_cost:.2f}x"
            else:
                ratio_str = "-"
            print(
                f"#{idx:<2} | {r['model']:<33} | هزینه: {cost_str:<10} ({ratio_str:<6}) | "
                f"Tokens: {tok_str:<7} | Reasoning: {str(r['reasoning']):<6} | زمان: {r['latency_s']:.2f}s"
            )

    if failed:
        print("-" * 112)
        print("خارج از رتبه‌بندی (ناموفق / خطا):")
        for r in failed:
            print(f"  - {r['model']}: {r['status']} ({r['note']})")
    print("=" * 112)


if __name__ == "__main__":
    main()