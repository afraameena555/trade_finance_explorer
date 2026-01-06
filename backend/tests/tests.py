import requests
import sys

# --- CONFIGURATION ---
BASE_URL = "http://127.0.0.1:8000"

# Colors for Terminal Output
RED = "\033[91m"
GREEN = "\033[92m"
YELLOW = "\033[93m"
RESET = "\033[0m"

def print_pass(msg):
    print(f"{GREEN}✔ PASS (System Rejected):{RESET} {msg}")

def print_fail(msg, status, response):
    print(f"{RED}✘ FAIL (Security Breach?):{RESET} {msg}")
    print(f"   Expected Error, but got Status: {status}")
    print(f"   Response: {response}")
    sys.exit(1)

def setup_users():
    print(f"\n{YELLOW}--- 1. SETTING UP ACTORS ---{RESET}")
    # We need a "Victim" (Valid User) and an "Attacker" (Malicious User)
    
    # Register Victim
    requests.post(f"{BASE_URL}/register", json={
        "email": "victim@test.com", "password": "password123", 
        "name": "Vic Tim", "role": "bank", "org_name": "Good Bank"
    })
    # Login Victim
    resp = requests.post(f"{BASE_URL}/login", data={"username": "victim@test.com", "password": "password123"})
    token_victim = resp.json().get("access_token")

    # Register Attacker
    requests.post(f"{BASE_URL}/register", json={
        "email": "attacker@test.com", "password": "password123", 
        "name": "Mal Icious", "role": "corporate", "org_name": "Evil Corp"
    })
    # Login Attacker
    resp = requests.post(f"{BASE_URL}/login", data={"username": "attacker@test.com", "password": "password123"})
    token_attacker = resp.json().get("access_token")

    print("   Victim and Attacker accounts ready.")
    return token_victim, token_attacker

def run_negative_tests():
    token_victim, token_attacker = setup_users()
    
    headers_victim = {"Authorization": f"Bearer {token_victim}"}
    headers_attacker = {"Authorization": f"Bearer {token_attacker}"}

    print(f"\n{YELLOW}--- 2. STARTING NEGATIVE TESTS (ALL SHOULD FAIL) ---{RESET}")

    # ==============================================================================
    # TEST 1: AUTHENTICATION FAILURES
    # ==============================================================================
    print("\n🔹 Testing Auth Failures...")

    # Case 1.1: Wrong Password
    resp = requests.post(f"{BASE_URL}/login", data={"username": "victim@test.com", "password": "WRONGPASSWORD"})
    if resp.status_code == 401:
        print_pass("Login rejected wrong password (401).")
    else:
        print_fail("System allowed login with wrong password!", resp.status_code, resp.text)

    # Case 1.2: Register Existing Email
    resp = requests.post(f"{BASE_URL}/register", json={
        "email": "victim@test.com", "password": "newpass", 
        "name": "Clone", "role": "bank", "org_name": "Clone Bank"
    })
    if resp.status_code == 400:
        print_pass("Duplicate registration blocked (400).")
    else:
        print_fail("System allowed duplicate email registration!", resp.status_code, resp.text)

    # ==============================================================================
    # TEST 2: DOCUMENT & LEDGER SECURITY
    # ==============================================================================
    print("\n🔹 Testing Document Security...")

    # Setup: Victim uploads a document
    files = {'file': ('secret_plans.txt', b'Top Secret Content')}
    data = {'doc_type': 'PO', 'doc_number': 'SEC-001', 'issued_at': '2023-01-01T00:00:00'}
    resp = requests.post(f"{BASE_URL}/documents/upload", headers=headers_victim, files=files, data=data)
    doc_id = resp.json()['id']
    print(f"   (Setup: Victim uploaded Doc #{doc_id})")

    # Case 2.1: Attacker tries to update Victim's Ledger
    payload = {"action": "CANCELLED", "metadata_info": {"reason": "Hacked"}}
    resp = requests.post(f"{BASE_URL}/documents/{doc_id}/ledger", headers=headers_attacker, json=payload)
    
    if resp.status_code == 403:
        print_pass("Unauthorized ledger update blocked (403).")
    else:
        print_fail(f"Attacker successfully updated Victim's document!", resp.status_code, resp.text)

    # Case 2.2: Access Non-Existent Document
    resp = requests.get(f"{BASE_URL}/documents/999999", headers=headers_victim)
    if resp.status_code == 404:
        print_pass("Request for non-existent document handled correctly (404).")
    else:
        print_fail("System found a ghost document!", resp.status_code, resp.text)

    # ==============================================================================
    # TEST 3: TRADE TRANSACTION LOGIC
    # ==============================================================================
    print("\n🔹 Testing Trade Logic...")

    # Case 3.1: Self-Trading (Money Laundering Check)
    trade_payload = {
        "buyer_email": "victim@test.com", # Victim trying to trade with Victim
        "amount": 5000, 
        "currency": "USD"
    }
    resp = requests.post(f"{BASE_URL}/transactions", headers=headers_victim, json=trade_payload)
    
    if resp.status_code == 400:
        print_pass("Self-trading attempt blocked (400).")
    else:
        print_fail("System allowed user to trade with themselves!", resp.status_code, resp.text)

    # Case 3.2: Trade with Ghost User
    trade_payload["buyer_email"] = "ghost_user_does_not_exist@mail.com"
    resp = requests.post(f"{BASE_URL}/transactions", headers=headers_victim, json=trade_payload)
    
    if resp.status_code == 404:
        print_pass("Trade with non-existent user blocked (404).")
    else:
        print_fail("System started trade with a ghost user!", resp.status_code, resp.text)

    # ==============================================================================
    # TEST 4: ADMIN PRIVILEGES
    # ==============================================================================
    print("\n🔹 Testing Admin Security...")

    # Case 4.1: Regular User tries to access Admin Audit Logs
    resp = requests.get(f"{BASE_URL}/admin/audit-logs", headers=headers_attacker)
    
    if resp.status_code == 403:
        print_pass("Non-admin blocked from Audit Logs (403).")
    else:
        print_fail("Security Breach! Regular user accessed Admin Logs.", resp.status_code, resp.text)

    # Case 4.2: Regular User tries to Delete another User
    # Attacker tries to delete Victim
    # First we need Victim's ID. We can guess it or fetch 'me'
    victim_id = requests.get(f"{BASE_URL}/users/me", headers=headers_victim).json()['id']
    
    resp = requests.delete(f"{BASE_URL}/admin/users/{victim_id}", headers=headers_attacker)

    if resp.status_code == 403:
        print_pass("Non-admin blocked from deleting users (403).")
    else:
        print_fail("CRITICAL: Regular user deleted another user!", resp.status_code, resp.text)

    print(f"\n{GREEN}{'='*60}\n✅ SECURITY AUDIT PASSED: SYSTEM REJECTED ALL ATTACKS\n{'='*60}{RESET}\n")

if __name__ == "__main__":
    try:
        run_negative_tests()
    except requests.exceptions.ConnectionError:
        print(f"{RED}Error: Could not connect to server. Is 'uvicorn main:app' running?{RESET}")