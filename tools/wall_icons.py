"""Small path icons shared by support pages."""

PATHS = {
    "player": "M4 4h16a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2ZM10 8l6 4-6 4Z",
    "keyboard": "M4 5h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2ZM6 9h.1M10 9h.1M14 9h.1M18 9h.1M6 12h.1M10 12h.1M14 12h.1M18 12h.1M8 15h8",
    "monitor": "M4 3h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2ZM12 17v4m-4 0h8M9 10h6m-3-3v6",
    "chip": "M7 5h10a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2ZM9 9h6v6H9ZM9 2v3m6-3v3M9 19v3m6-3v3M2 9h3m-3 6h3M19 9h3m-3 6h3",
    "down": "m6 9 6 6 6-6",
    "arrow": "M4 12h16m-6-6 6 6-6 6",
    "next": "m9 6 6 6-6 6",
    "globe": "M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM2 12h20M12 2c-5 5-5 15 0 20 5-5 5-15 0-20Z",
    "moon": "M21 13A9 9 0 0 1 11 3a9 9 0 1 0 10 10Z",
    "sun": "M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0ZM2 12h2m16 0h2M12 2v2m0 16v2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5",
    "book": "M12 6C8 3 5 4 2 4v15q6-1 10 1 4-2 10-1V4q-6-1-10 2Zm0 0v14",
    "download": "M12 3v12M7 10l5 5 5-5M3 15v4q0 2 2 2h14q2 0 2-2v-4",
    "search": "M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0ZM16 16l5 5",
    "compatibility": "M2 12C5 11 9 11 10 13v2a4 4 0 0 1-8 0Zm20 0c-3-1-7-1-8 1v2a4 4 0 0 0 8 0Zm-12 1q2-2 4 0M2 12l2-6q.5-1 2-1m16 7-2-6q-.5-1-2-1",
    "setup": "M4 4h16q2 0 2 2v9q0 2-2 2H4q-2 0-2-2V6q0-2 2-2Zm8 13v4m-4 0h8m-6-8V8l5 2.5Z",
    "trial": "M14 14a6.2 6.2 0 1 0-4-4l-8 8v4h4l1-3 3-1ZM18 7h.01",
    "features": "M3 5q4-2 9 1 5-3 9-1v14q-5-2-9 1-4-3-9-1ZM12 6v14M6 9h2.5M6 13h2.5M15.5 9H18m-2.5 4H18",
    "troubleshoot": "M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM8.8 9a3.3 3.3 0 1 1 5.3 2.6Q12 13 12 14.5M12 18h.01",
    "contact": "M20 12q0 4-4 4h-6l-6 4 1-5q-3-2-3-6 0-6 9-6t9 9ZM7 9.5h.1m3.9 0h.1m3.9 0h.1M22 15q0 2-2 3l1 4-5-3h-3",
}


def icon(name, size=20):
    return (f'<svg width="{size}" height="{size}" viewBox="0 0 24 24" fill="none" '
            f'stroke="currentColor" stroke-width="1.8" stroke-linecap="round" '
            f'stroke-linejoin="round" aria-hidden="true"><path d="{PATHS[name]}"/></svg>')
