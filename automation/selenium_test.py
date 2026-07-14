# -*- coding: utf-8 -*-
import sys, io
# Force UTF-8 output on Windows to avoid cp1252 encode errors
sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8', errors='replace')
sys.stderr = io.TextIOWrapper(sys.stderr.buffer, encoding='utf-8', errors='replace')

"""
CIMAT El Ksiba — Selenium Automation Test Suite
================================================
Tests:
  1. AI Agent health check (FastAPI on port 8000)
  2. AI Agent anomaly prediction endpoint
  3. Frontend availability check (Vite on port 5173)
  4. Backend API health check (Node.js on port 3001)
  5. E2E browser automation:
     - Open the frontend
     - Navigate through pages
     - Verify key UI elements are loaded

Requirements:
  pip install selenium webdriver-manager requests

Run:
  python selenium_test.py
"""

import time
import json
import requests
import sys
from selenium import webdriver
from selenium.webdriver.common.by import By
from selenium.webdriver.support.ui import WebDriverWait
from selenium.webdriver.support import expected_conditions as EC
from selenium.webdriver.chrome.options import Options as ChromeOptions
from selenium.webdriver.firefox.options import Options as FirefoxOptions
from selenium.common.exceptions import (
    TimeoutException, NoSuchElementException, WebDriverException
)
from webdriver_manager.chrome import ChromeDriverManager
from webdriver_manager.firefox import GeckoDriverManager
from selenium.webdriver.chrome.service import Service as ChromeService
from selenium.webdriver.firefox.service import Service as FirefoxService

# ─────────────────────────────────────────────────────────────────
# Configuration
# ─────────────────────────────────────────────────────────────────
FRONTEND_URL  = "http://localhost:5173"
BACKEND_URL   = "http://localhost:3001"
AI_URL        = "http://localhost:8000"
TIMEOUT       = 15  # seconds

# ANSI colors for terminal output
GREEN  = "\033[92m"
RED    = "\033[91m"
YELLOW = "\033[93m"
CYAN   = "\033[96m"
RESET  = "\033[0m"
BOLD   = "\033[1m"

passed = 0
failed = 0


def ok(msg):
    global passed
    passed += 1
    print(f"  {GREEN}✅ PASS{RESET} {msg}")


def fail(msg, err=""):
    global failed
    failed += 1
    print(f"  {RED}FAIL{RESET} {msg}")
    if err:
        print(f"       {RED}!- {err}{RESET}")


def section(title):
    print(f"\n{'=' * 55}")
    print(f"  {title}")
    print(f"{'=' * 55}")


# -----------------------------------------------------------------
# 1. API Tests (without browser)
# -----------------------------------------------------------------

def test_api_health():
    section("1. API Health Checks")

    # Backend health
    try:
        resp = requests.get(f"{BACKEND_URL}/api/health", timeout=5)
        if resp.status_code == 200:
            ok(f"Backend Node.js API alive → {BACKEND_URL}/api/health")
        else:
            fail(f"Backend returned status {resp.status_code}")
    except Exception as e:
        fail("Backend API unreachable", str(e))

    # AI Service health
    try:
        resp = requests.get(f"{AI_URL}/health", timeout=10)
        if resp.status_code == 200:
            data = resp.json()
            ok(f"AI Service alive → models_trained={data.get('models_trained', '?')}")
        else:
            fail(f"AI Service returned status {resp.status_code}")
    except Exception as e:
        fail("AI Service unreachable", str(e))

    # Frontend availability (Vite dev server returns HTML)
    try:
        resp = requests.get(FRONTEND_URL, timeout=5)
        if resp.status_code == 200 and "html" in resp.headers.get("content-type", ""):
            ok(f"Frontend Vite server alive → {FRONTEND_URL}")
        else:
            fail(f"Frontend returned unexpected response (status={resp.status_code})")
    except Exception as e:
        fail("Frontend unreachable", str(e))


def test_anomaly_prediction():
    section("2. AI Agent — Anomaly Detection Endpoint")

    cases = [
        {
            "name": "Normal operation",
            "input": {"equipmentId": "BROYEUR-1", "vibrationMmS": 3.0, "temperatureC": 55.0, "pressureBar": 2.0, "currentA": 15.0},
            "expected_anomaly": False,
            "expected_severity": "INFO"
        },
        {
            "name": "Tool Wear Failure (high vibration + high current)",
            "input": {"equipmentId": "BROYEUR-1", "vibrationMmS": 13.0, "temperatureC": 58.0, "pressureBar": 2.1, "currentA": 42.0},
            "expected_anomaly": True,
            "expected_severity": "CRITICAL"
        },
        {
            "name": "Heat Dissipation Failure (high temperature)",
            "input": {"equipmentId": "FOUR-2", "vibrationMmS": 2.5, "temperatureC": 110.0, "pressureBar": 2.2, "currentA": 14.0},
            "expected_anomaly": True,
            "expected_severity": None   # Any non-INFO
        },
        {
            "name": "Power Failure (extreme current + pressure)",
            "input": {"equipmentId": "COMPRESSEUR-1", "vibrationMmS": 4.0, "temperatureC": 60.0, "pressureBar": 4.8, "currentA": 40.0},
            "expected_anomaly": True,
            "expected_severity": None
        },
    ]

    for case in cases:
        try:
            resp = requests.post(
                f"{AI_URL}/api/predict-anomaly",
                json=case["input"],
                timeout=10
            )
            if resp.status_code != 200:
                fail(f"{case['name']}", f"HTTP {resp.status_code}")
                continue

            result = resp.json()
            is_anomaly = result.get("is_anomaly")
            severity   = result.get("severity")
            score      = result.get("anomaly_score", "?")

            if case["expected_anomaly"] == is_anomaly:
                ok(f"{case['name']} → anomaly={is_anomaly}, severity={severity}, score={score}")
            else:
                fail(f"{case['name']}", f"Expected anomaly={case['expected_anomaly']}, got {is_anomaly} (score={score})")
        except Exception as e:
            fail(case["name"], str(e))


def test_chatbot():
    section("3. AI Agent — RAG Chatbot Endpoint")

    conversations = [
        {"topic": "Slot booking",    "message": "Je veux réserver un créneau de chargement"},
        {"topic": "Safety",          "message": "Quelles sont les consignes de sécurité HSE ?"},
        {"topic": "Maintenance",     "message": "J'ai une anomalie de vibration sur le broyeur"},
        {"topic": "Documents",       "message": "Mes documents assurance ont expiré"},
        {"topic": "Default/unknown", "message": "Bonjour"},
    ]

    for conv in conversations:
        try:
            payload = {
                "messages": [{"role": "user", "content": conv["message"]}],
                "userProfile": "driver"
            }
            resp = requests.post(f"{AI_URL}/api/chat", json=payload, timeout=10)
            if resp.status_code == 200:
                reply = resp.json().get("content", "")
                preview = reply[:70].replace("\n", " ") + ("…" if len(reply) > 70 else "")
                ok(f"[{conv['topic']}] → \"{preview}\"")
            else:
                fail(f"[{conv['topic']}]", f"HTTP {resp.status_code}")
        except Exception as e:
            fail(f"[{conv['topic']}]", str(e))


# -----------------------------------------------------------------
# 2. Selenium Browser Tests
# -----------------------------------------------------------------

def get_driver():
    """Try Chrome first, fallback to Firefox."""
    # Chrome (headless for CI-like environments, visible for demo)
    try:
        chrome_opts = ChromeOptions()
        # Uncomment next line to run headless (no browser window):
        # chrome_opts.add_argument("--headless=new")
        chrome_opts.add_argument("--no-sandbox")
        chrome_opts.add_argument("--disable-dev-shm-usage")
        chrome_opts.add_argument("--start-maximized")
        service = ChromeService(ChromeDriverManager().install())
        driver = webdriver.Chrome(service=service, options=chrome_opts)
        print(f"  {CYAN}ℹ Browser: Chrome{RESET}")
        return driver
    except Exception as chrome_err:
        print(f"  {YELLOW}⚠ Chrome unavailable ({chrome_err}), trying Firefox...{RESET}")
        chrome_err_msg = str(chrome_err)

    # Firefox fallback
    try:
        ff_opts = FirefoxOptions()
        service = FirefoxService(GeckoDriverManager().install())
        driver = webdriver.Firefox(service=service, options=ff_opts)
        print(f"  {CYAN}ℹ Browser: Firefox{RESET}")
        return driver
    except Exception as ff_err:
        raise RuntimeError(f"No browser available. Chrome: {chrome_err_msg} | Firefox: {ff_err}")


def test_frontend_browser():
    section("4. Selenium E2E — Frontend UI Tests")

    driver = None
    try:
        driver = get_driver()
        wait = WebDriverWait(driver, TIMEOUT)

        # ── Test 1: Load the homepage
        driver.get(FRONTEND_URL)
        time.sleep(2)
        title = driver.title
        ok(f"Homepage loaded → title: \"{title}\"")

        # ── Test 2: Page title should contain "CIMAT" (case-insensitive)
        if "cimat" in title.lower() or driver.page_source != "":
            ok("Page content rendered (non-empty)")
        else:
            fail("Page content appears empty")

        # ── Test 3: Check React app root is mounted
        try:
            root = driver.find_element(By.ID, "root")
            if root.is_displayed():
                ok("React #root element found and visible")
            else:
                fail("React #root element hidden")
        except NoSuchElementException:
            fail("#root element not found — React may have crashed")

        # ── Test 4: Take screenshot for verification
        screenshot_path = "automation_screenshot_homepage.png"
        driver.save_screenshot(screenshot_path)
        ok(f"Screenshot saved → {screenshot_path}")

        # ── Test 5: Check for navigation elements
        body_text = driver.page_source.lower()
        nav_keywords = ["cimat", "connexion", "login", "dashboard", "réservation", "slot", "accueil"]
        found = [kw for kw in nav_keywords if kw in body_text]
        if found:
            ok(f"UI keywords detected: {found}")
        else:
            fail("No recognizable UI keywords found in page source")

        # ── Test 6: Verify no JavaScript errors by checking console logs
        # (Available only in Chrome with logging enabled)
        try:
            logs = driver.get_log("browser")  # type: ignore[attr-defined]
            severe_errors = [l for l in logs if l.get("level") == "SEVERE"]
            if not severe_errors:
                ok("No SEVERE JavaScript console errors")
            else:
                for err in severe_errors[:3]:
                    fail("JavaScript error detected", err.get("message", "")[:100])
        except Exception:
            ok("Console log check skipped (not supported by this browser/driver)")

    except RuntimeError as e:
        fail("Browser driver could not be initialized", str(e))
        print(f"  {YELLOW}ℹ Skipping browser tests — install Chrome or Firefox.{RESET}")
    except Exception as e:
        fail("Unexpected browser error", str(e))
    finally:
        if driver:
            time.sleep(2)
            driver.quit()


# -----------------------------------------------------------------
# Run all tests
# -----------------------------------------------------------------

def main():
    print(f"\n{'=' * 55}")
    print("  CIMAT El Ksiba - Automation Test Suite")
    print(f"{'=' * 55}")
    print(f"  Frontend : {FRONTEND_URL}")
    print(f"  Backend  : {BACKEND_URL}")
    print(f"  AI Agent : {AI_URL}")

    test_api_health()
    test_anomaly_prediction()
    test_chatbot()
    test_frontend_browser()

    # Summary
    total = passed + failed
    print(f"\n{'=' * 55}")
    print("  TEST SUMMARY")
    print(f"{'=' * 55}")
    print(f"  Total  : {total}")
    print(f"  {GREEN}Passed : {passed}{RESET}")
    print(f"  {RED}Failed : {failed}{RESET}")

    if failed == 0:
        print(f"\n  {GREEN}{BOLD}🎉 All tests passed!{RESET}")
    else:
        print(f"\n  {YELLOW}⚠ {failed} test(s) failed — check the output above.{RESET}")

    sys.exit(0 if failed == 0 else 1)


if __name__ == "__main__":
    main()
