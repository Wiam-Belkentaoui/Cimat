import os
import time
import subprocess
import sys

def install_requirements():
    print("Installing requirements for automation...")
    subprocess.check_call([sys.executable, "-m", "pip", "install", "selenium", "webdriver-manager", "requests"])

try:
    from selenium import webdriver
    from selenium.webdriver.chrome.service import Service as ChromeService
    from selenium.webdriver.common.by import By
    from selenium.webdriver.support.ui import WebDriverWait
    from selenium.webdriver.support import expected_conditions as EC
    from webdriver_manager.chrome import ChromeDriverManager
    import requests
except ImportError:
    install_requirements()
    from selenium import webdriver
    from selenium.webdriver.chrome.service import Service as ChromeService
    from selenium.webdriver.common.by import By
    from selenium.webdriver.support.ui import WebDriverWait
    from selenium.webdriver.support import expected_conditions as EC
    from webdriver_manager.chrome import ChromeDriverManager
    import requests

def run_automation():
    print("Starting CIMAT AI & Automation Test Script...")
    
    # 1. Test AI Backend connection
    try:
        response = requests.get("http://localhost:8000/docs")
        if response.status_code == 200:
            print("[OK] AI Backend is running!")
        else:
            print("[WARN] AI Backend returned status:", response.status_code)
    except requests.exceptions.ConnectionError:
        print("[ERROR] AI Backend is not running on port 8000. Please start main.py")
    
    # 2. Setup Selenium WebDriver
    print("Setting up Chrome WebDriver...")
    options = webdriver.ChromeOptions()
    # options.add_argument('--headless') # Uncomment to run invisibly
    options.add_argument('--no-sandbox')
    options.add_argument('--disable-dev-shm-usage')
    
    driver = webdriver.Chrome(service=ChromeService(ChromeDriverManager().install()), options=options)
    
    try:
        # Navigate to Frontend Landing Page
        print("Navigating to Frontend (http://localhost:5173)...")
        driver.get("http://localhost:5173")
        time.sleep(2)
        
        # Ensure we are on the landing page
        title = driver.title
        print(f"Page Title: {title}")
        
        # Find 'Contact Us' or Dashboard login button
        # Right now we just have Contact Us redirecting to /auth
        print("Clicking 'Contact Us' to go to Auth...")
        buttons = driver.find_elements(By.TAG_NAME, "button")
        for btn in buttons:
            if "Contact Us" in btn.text:
                btn.click()
                break
                
        time.sleep(2)
        
        # Fill in Auth if needed (Simulated)
        print("Simulating User Login...")
        # Since auth isn't fully implemented with a real backend, we will just navigate directly to dashboard
        driver.get("http://localhost:5173/dashboard")
        time.sleep(2)
        
        print("Generating Simulated Sensor Data for AI Agent...")
        # We simulate a sensor payload that will trigger an anomaly (Tool Wear Failure)
        sensor_data = {
            "vibrationMmS": 12.5,  # High
            "temperatureC": 75.0,  # High
            "pressureBar": 2.1,
            "currentA": 35.0      # High
        }
        
        print(f"Sending Sensor Data to AI Agent: {sensor_data}")
        try:
            ai_response = requests.post("http://localhost:8000/api/predict-maintenance", json=sensor_data)
            print(f"AI Agent Response: {ai_response.json()}")
        except Exception as e:
            print(f"[ERROR] Could not reach AI Agent for prediction: {e}")
            
        time.sleep(3)
        print("Automation Test Completed Successfully!")
        
    finally:
        print("Closing browser...")
        driver.quit()

if __name__ == "__main__":
    run_automation()
