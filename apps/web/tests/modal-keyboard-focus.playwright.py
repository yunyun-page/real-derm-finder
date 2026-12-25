#!/usr/bin/env python3
"""Playwright keyboard focus order regression test for HospitalDetailModal.

Verifies:
1. Activating `.skip-link` (`#main-content`) and opening `HospitalDetailModal` from
   `button.hospital-name-btn` focuses `div.modal-sheet`.
2. `Shift+Tab` from `div.modal-sheet` wraps to the last modal control (`a.modal-call-btn`).
3. Sequential `Tab` cycles through all 6 modal controls and wraps from `a.modal-call-btn`
   back to the first control (`button[aria-label="병원 링크 공유"]`) without dropping focus
   onto `<body>`.
4. `Shift+Tab` from the first control wraps back to `a.modal-call-btn`.
5. Pressing `Escape` closes `<dialog>`, clears `?hospital=`, and restores focus to the
   triggering `button.hospital-name-btn` rather than `<main id="main-content">`.
6. Pressing browser Back (`popstate`) while the modal is open also closes `<dialog>` and
   restores focus to `button.hospital-name-btn`.
"""

import argparse
from pathlib import Path
from playwright.sync_api import sync_playwright


def get_active_info(page) -> dict:
    return page.evaluate(
        """() => {
          const el = document.activeElement;
          return {
            tag: el ? el.tagName.toLowerCase() : null,
            id: el ? el.id : null,
            className: el && typeof el.className === 'string' ? el.className : '',
            ariaLabel: el ? el.getAttribute('aria-label') : null,
            inDialog: Boolean(el && el.closest('dialog.modal-backdrop')),
            text: el ? (el.textContent || '').trim().slice(0, 60) : null,
          };
        }"""
    )


def run_test(url: str, screenshot_dir: str | None) -> None:
    out_dir = Path(screenshot_dir) if screenshot_dir else None
    if out_dir:
        out_dir.mkdir(parents=True, exist_ok=True)

    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True)
        context = browser.new_context(viewport={"width": 1280, "height": 800})
        page = context.new_page()

        page.goto(url, wait_until="networkidle")
        page.wait_for_selector("button.hospital-name-btn", timeout=15000)

        # 1. Activate skip link so URL hash becomes #main-content
        page.focus("a.skip-link")
        page.keyboard.press("Enter")
        assert page.url.endswith("#main-content"), f"Expected #main-content hash, got {page.url}"
        assert get_active_info(page)["id"] == "main-content", "Skip link should focus #main-content"

        # 2. Open HospitalDetailModal via keyboard on the first hospital trigger button
        first_trigger = page.locator("button.hospital-name-btn").first
        trigger_text = first_trigger.inner_text().strip()
        first_trigger.focus()
        page.keyboard.press("Enter")

        page.wait_for_selector("dialog.modal-backdrop[open]", timeout=5000)
        assert "hospital=" in page.url, f"Expected hospital query param in URL, got {page.url}"

        initial_focus = get_active_info(page)
        assert "modal-sheet" in initial_focus["className"], (
            f"Expected initial modal focus on div.modal-sheet, got {initial_focus}"
        )

        # 3. Shift+Tab from div.modal-sheet wraps to last control (a.modal-call-btn)
        page.keyboard.press("Shift+Tab")
        shift_from_sheet = get_active_info(page)
        assert shift_from_sheet["inDialog"] and "modal-call-btn" in shift_from_sheet["className"], (
            f"Expected Shift+Tab from modal-sheet to wrap to a.modal-call-btn, got {shift_from_sheet}"
        )

        # 4. Forward Tab from last control wraps to first control (share button), never <body>
        expected_cycle = [
            ("button", "병원 링크 공유", "modal-icon-btn"),
            ("button", "상세 정보 닫기", "modal-icon-btn"),
            ("button", None, "modal-copy-btn"),
            ("a", None, "btn-kakao"),
            ("a", None, "btn-naver"),
            ("a", None, "modal-call-btn"),
            ("button", "병원 링크 공유", "modal-icon-btn"),  # 7th Tab wraps back to first
        ]

        for step, (exp_tag, exp_aria, exp_class) in enumerate(expected_cycle, start=1):
            page.keyboard.press("Tab")
            info = get_active_info(page)
            assert info["tag"] != "body", f"Step {step}: Tab escaped onto <body>! {info}"
            assert info["inDialog"], f"Step {step}: Focus left <dialog>! {info}"
            assert info["tag"] == exp_tag, f"Step {step}: expected tag {exp_tag}, got {info}"
            if exp_aria is not None:
                assert info["ariaLabel"] == exp_aria, (
                    f"Step {step}: expected aria-label {exp_aria!r}, got {info}"
                )
            assert exp_class in info["className"], (
                f"Step {step}: expected class {exp_class!r} in {info}"
            )
            if out_dir and step == 7:
                page.screenshot(path=str(out_dir / "modal-focus-wrapped-first.png"))

        # 5. Shift+Tab from first control wraps back to last control (a.modal-call-btn)
        page.keyboard.press("Shift+Tab")
        wrapped_back = get_active_info(page)
        assert wrapped_back["inDialog"] and "modal-call-btn" in wrapped_back["className"], (
            f"Expected Shift+Tab from first control to wrap to a.modal-call-btn, got {wrapped_back}"
        )

        # 6. Escape closes dialog, clears ?hospital=, and restores focus to triggering button
        page.keyboard.press("Escape")
        page.wait_for_selector("dialog.modal-backdrop[open]", state="detached", timeout=5000)
        page.wait_for_timeout(150)

        assert "hospital=" not in page.url, f"Expected hospital param removed, got {page.url}"
        after_escape = get_active_info(page)
        assert "hospital-name-btn" in after_escape["className"], (
            f"Expected focus restored to button.hospital-name-btn after Escape, got {after_escape}"
        )
        assert after_escape["text"] == trigger_text, (
            f"Expected focus on same hospital button {trigger_text!r}, got {after_escape}"
        )
        if out_dir:
            page.screenshot(path=str(out_dir / "modal-closed-focus-restored.png"))

        # 7. Browser Back (popstate) also closes modal and restores focus to trigger button
        page.keyboard.press("Enter")
        page.wait_for_selector("dialog.modal-backdrop[open]", timeout=5000)
        page.go_back()
        page.wait_for_selector("dialog.modal-backdrop[open]", state="detached", timeout=5000)
        page.wait_for_timeout(150)

        after_back = get_active_info(page)
        assert "hospital-name-btn" in after_back["className"], (
            f"Expected focus restored to button.hospital-name-btn after browser Back, got {after_back}"
        )

        browser.close()
        print("PASS: All HospitalDetailModal keyboard focus order assertions succeeded.")


def main() -> None:
    parser = argparse.ArgumentParser(description="HospitalDetailModal keyboard focus regression test")
    parser.add_argument("--url", default="http://127.0.0.1:4173", help="App URL to test")
    parser.add_argument("--screenshot-dir", default=None, help="Optional directory to save screenshots")
    args = parser.parse_args()
    run_test(args.url, args.screenshot_dir)


if __name__ == "__main__":
    main()
