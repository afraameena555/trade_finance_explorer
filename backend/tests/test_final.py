import requests
import sys

# --- CONFIGURATION ---
BASE_URL = "http://127.0.0.1:8000"

# Colors for Terminal Output
RED = "\033[91m"
GREEN = "\033[92m"
YELLOW = "\033[93m"
CYAN = "\033[96m"
RESET = "\033[0m"

def print_header(title):
    print(f"\n{CYAN}{'='*60}")
    print(f" {title}")
    print(f"{'='*60}{RESET}")

def print_pass(msg):
    print(f"{GREEN}✔ PASS (System Rejected):{RESET} {msg}")

def print_fail(msg, status, response):
    print(f"{RED}✘ FAIL (Vulnerability Detected):{RESET} {msg}")
    print(f"   Expected Error Code, but got Status: {status}")
    print(f"   Server Response: {response}")
    # We continue running instead of exit(1) to see all failures
    
def setup_users():
    print(f"\n{YELLOW}--- SETTING UP ACTORS ---{RESET}")
    
    # 1. Victim (The legitimate user)
    requests.post(f"{BASE_URL}/register", json={
        "email": "victim@test.com", "password": "password123", 
        "name": "Vic Tim", "role": "bank", "org_name": "Good Bank"
    })
    resp = requests.post(f"{BASE_URL}/login", data={"username": "victim@test.com", "password": "password123"})
    token_victim = resp.json().get("access_token")

    # 2. Attacker (The malicious user)
    requests.post(f"{BASE_URL}/register", json={
        "email": "attacker@test.com", "password": "password123", 
        "name": "Mal Icious", "role": "corporate", "org_name": "Evil Corp"
    })
    resp = requests.post(f"{BASE_URL}/login", data={"username": "attacker@test.com", "password": "password123"})
    token_attacker = resp.json().get("access_token")

    print("   Actors 'Victim' and 'Attacker' authenticated.")
    return token_victim, token_attacker

def run_negative_tests():
    token_victim, token_attacker = setup_users()
    
    headers_victim = {"Authorization": f"Bearer {token_victim}"}
    headers_attacker = {"Authorization": f"Bearer {token_attacker}"}

    # ==============================================================================
    # 1. AUTH & ORG SETUP TESTS
    # ==============================================================================
    print_header("CATEGORY 1: AUTH & ORG SETUP")

    # Case 1.1: Login with Wrong Password
    resp = requests.post(f"{BASE_URL}/login", data={"username": "victim@test.com", "password": "WRONGPASSWORD"})
    if resp.status_code == 401: print_pass("Login rejected wrong password.")
    else: print_fail("Allowed login with wrong password!", resp.status_code, resp.text)

    # Case 1.2: Login with Non-Existent Email
    resp = requests.post(f"{BASE_URL}/login", data={"username": "ghost@test.com", "password": "password123"})
    if resp.status_code == 401: print_pass("Login rejected unknown email.")
    else: print_fail("Allowed login with unknown email!", resp.status_code, resp.text)

    # Case 1.3: Register Duplicate Email
    resp = requests.post(f"{BASE_URL}/register", json={
        "email": "victim@test.com", "password": "newpass", 
        "name": "Clone", "role": "bank", "org_name": "Clone Bank"
    })
    if resp.status_code == 400: print_pass("Duplicate registration blocked.")
    else: print_fail("Allowed duplicate email registration!", resp.status_code, resp.text)

    # Case 1.4: Register with Invalid Role
    resp = requests.post(f"{BASE_URL}/register", json={
        "email": "role@test.com", "password": "pass", 
        "name": "Bad Role", "role": "hacker_master", "org_name": "Test"
    })
    if resp.status_code == 422: print_pass("Registration with invalid role blocked (Validation Error).")
    else: print_fail("Allowed registration with non-existent role!", resp.status_code, resp.text)

    # Case 1.5: Register with Missing Password
    resp = requests.post(f"{BASE_URL}/register", json={
        "email": "empty@test.com", "name": "No Pass", "role": "bank", "org_name": "Test"
    })
    if resp.status_code == 422: print_pass("Registration with missing password blocked.")
    else: print_fail("Allowed registration without password!", resp.status_code, resp.text)


    # ==============================================================================
    # 2. DOCUMENT & LEDGER TESTS
    # ==============================================================================
    print_header("CATEGORY 2: DOCUMENT & LEDGER")

    # Setup: Victim uploads a document
    files = {'file': ('test.txt', b'content')}
    data = {'doc_type': 'PO', 'doc_number': 'SEC-001', 'issued_at': '2023-01-01T00:00:00'}
    setup_resp = requests.post(f"{BASE_URL}/documents/upload", headers=headers_victim, files=files, data=data)
    if setup_resp.status_code == 200:
        doc_id = setup_resp.json()['id']
    else:
        print(f"{RED}CRITICAL: Setup failed. Could not upload doc for testing.{RESET}")
        doc_id = 9999

    # Case 2.1: Unauthorized Ledger Update (Attacker updates Victim's Doc)
    payload = {"action": "CANCELLED", "metadata_info": {"reason": "Hack"}}
    resp = requests.post(f"{BASE_URL}/documents/{doc_id}/ledger", headers=headers_attacker, json=payload)
    if resp.status_code == 403: print_pass("Unauthorized ledger update blocked.")
    else: print_fail("Attacker successfully updated Victim's ledger!", resp.status_code, resp.text)

    # Case 2.2: Update Ledger for Non-Existent Document
    resp = requests.post(f"{BASE_URL}/documents/999999/ledger", headers=headers_victim, json=payload)
    if resp.status_code == 404: print_pass("Ledger update on missing document handled correctly.")
    else: print_fail("System didn't return 404 for missing document!", resp.status_code, resp.text)

    # Case 2.3: Upload Document with Missing File
    resp = requests.post(f"{BASE_URL}/documents/upload", headers=headers_victim, data=data)
    if resp.status_code == 422: print_pass("Upload without file blocked.")
    else: print_fail("Allowed upload without actual file!", resp.status_code, resp.text)

    # Case 2.4: Upload Document with Invalid Doc Type
    bad_data = {'doc_type': 'INVALID_TYPE', 'doc_number': '123', 'issued_at': '2023-01-01T00:00:00'}
    resp = requests.post(f"{BASE_URL}/documents/upload", headers=headers_victim, files=files, data=bad_data)
    if resp.status_code == 422: print_pass("Upload with invalid Doc Type blocked.")
    else: print_fail("Allowed upload with fake Doc Type!", resp.status_code, resp.text)

    # Case 2.5: Get Ledger for Non-Existent Document
    resp = requests.get(f"{BASE_URL}/documents/999999/ledger", headers=headers_victim)
    if resp.status_code == 404: print_pass("Get Ledger for missing document handled correctly.")
    else: print_fail("System found ledger for ghost document!", resp.status_code, resp.text)


    # ==============================================================================
    # 3. TRANSACTION & INTEGRITY TESTS
    # ==============================================================================
    print_header("CATEGORY 3: TRANSACTION & INTEGRITY")

    # Case 3.1: Self-Trading (Money Laundering Check)
    trade_payload = {"buyer_email": "victim@test.com", "amount": 5000, "currency": "USD"}
    resp = requests.post(f"{BASE_URL}/transactions", headers=headers_victim, json=trade_payload)
    if resp.status_code == 400: print_pass("Self-trading attempt blocked.")
    else: print_fail("System allowed user to trade with themselves!", resp.status_code, resp.text)

    # Case 3.2: Trade with Non-Existent User
    trade_payload["buyer_email"] = "ghost@mail.com"
    resp = requests.post(f"{BASE_URL}/transactions", headers=headers_victim, json=trade_payload)
    if resp.status_code == 404: print_pass("Trade with non-existent user blocked.")
    else: print_fail("System started trade with ghost user!", resp.status_code, resp.text)

    # Setup valid trade for next tests
    trade_payload["buyer_email"] = "attacker@test.com" # Victim trades with Attacker
    valid_trade = requests.post(f"{BASE_URL}/transactions", headers=headers_victim, json=trade_payload).json()
    trade_id = valid_trade.get('id', 9999)

    # Case 3.3: Unauthorized Status Update (Third party)
    # Need a 3rd user for this, but let's try updating a non-existent trade first
    resp = requests.put(f"{BASE_URL}/transactions/999999", headers=headers_victim, json={"status": "completed"})
    if resp.status_code == 404: print_pass("Update on missing transaction handled.")
    else: print_fail("System allowed update on missing trade!", resp.status_code, resp.text)

    # Case 3.4: Create Trade with Invalid Data Type (Amount as string)
    bad_payload = {"buyer_email": "attacker@test.com", "amount": "not_a_number", "currency": "USD"}
    resp = requests.post(f"{BASE_URL}/transactions", headers=headers_victim, json=bad_payload)
    if resp.status_code == 422: print_pass("Trade with invalid amount format blocked.")
    else: print_fail("System accepted text as amount!", resp.status_code, resp.text)

    # Case 3.5: Update Status with Invalid Enum
    resp = requests.put(f"{BASE_URL}/transactions/{trade_id}", headers=headers_victim, json={"status": "SUPER_DONE"})
    if resp.status_code == 422: print_pass("Transaction update with invalid status blocked.")
    else: print_fail("System accepted fake status!", resp.status_code, resp.text)


    # ==============================================================================
    # 4. RISK & ANALYSIS TESTS
    # ==============================================================================
    print_header("CATEGORY 4: RISK & ANALYSIS")

    # Case 4.1: Assess Risk for Non-Existent Trade
    resp = requests.post(f"{BASE_URL}/risk/assess/999999", headers=headers_victim)
    if resp.status_code == 404: print_pass("Risk assessment for missing trade handled.")
    else: print_fail("System assessed risk for ghost trade!", resp.status_code, resp.text)

    # Case 4.2: Access Dashboard Stats without Token
    resp = requests.get(f"{BASE_URL}/analytics/dashboard-stats")
    if resp.status_code == 401: print_pass("Anonymous access to analytics blocked.")
    else: print_fail("Analytics accessible without login!", resp.status_code, resp.text)

    # Case 4.3: Assess Risk with Invalid ID Format
    resp = requests.post(f"{BASE_URL}/risk/assess/abc", headers=headers_victim)
    if resp.status_code == 422: print_pass("Risk assessment with invalid ID format blocked.")
    else: print_fail("System accepted string ID for risk!", resp.status_code, resp.text)

    # Case 4.4: Export Report without Token
    resp = requests.get(f"{BASE_URL}/reports/export/transactions")
    if resp.status_code == 401: print_pass("Anonymous export blocked.")
    else: print_fail("Data export accessible without login!", resp.status_code, resp.text)

    # Case 4.5: Assess Risk Method Not Allowed (GET instead of POST)
    resp = requests.get(f"{BASE_URL}/risk/assess/{trade_id}", headers=headers_victim)
    if resp.status_code == 405: print_pass("HTTP Method check passed (GET rejected).")
    else: print_fail("System accepted GET request for POST endpoint!", resp.status_code, resp.text)


    # ==============================================================================
    # 5. ADMIN TESTS (Privilege Escalation)
    # ==============================================================================
    print_header("CATEGORY 5: ADMIN SECURITY")

    # Case 5.1: Regular User Accessing Admin Docs
    resp = requests.get(f"{BASE_URL}/admin/documents", headers=headers_attacker)
    if resp.status_code == 403: print_pass("Non-admin blocked from Admin Docs.")
    else: print_fail("Security Breach! Regular user saw Admin Docs.", resp.status_code, resp.text)

    # Case 5.2: Regular User Accessing Admin Users
    resp = requests.get(f"{BASE_URL}/admin/users", headers=headers_attacker)
    if resp.status_code == 403: print_pass("Non-admin blocked from Admin User List.")
    else: print_fail("Security Breach! Regular user saw User List.", resp.status_code, resp.text)

    # Case 5.3: Regular User Deleting Another User
    # Attacker tries to delete Victim. Need Victim's ID.
    victim_info = requests.get(f"{BASE_URL}/users/me", headers=headers_victim).json()
    v_id = victim_info.get('id', 1)
    
    resp = requests.delete(f"{BASE_URL}/admin/users/{v_id}", headers=headers_attacker)
    if resp.status_code == 403: print_pass("Non-admin blocked from deleting users.")
    else: print_fail("CRITICAL: Regular user deleted another user!", resp.status_code, resp.text)

    # Case 5.4: Regular User Creating Admin User
    resp = requests.post(f"{BASE_URL}/admin/users", headers=headers_attacker, json={
        "email": "hacked_admin@test.com", "password": "123", "name": "Hack", "role": "admin", "org_name": "Hack"
    })
    if resp.status_code == 403: print_pass("Non-admin blocked from creating users.")
    else: print_fail("CRITICAL: Regular user created an Admin!", resp.status_code, resp.text)

    # Case 5.5: Regular User Accessing Audit Logs
    resp = requests.get(f"{BASE_URL}/admin/audit-logs", headers=headers_attacker)
    if resp.status_code == 403: print_pass("Non-admin blocked from Audit Logs.")
    else: print_fail("Security Breach! Regular user saw Audit Logs.", resp.status_code, resp.text)

    print(f"\n{GREEN}{'='*60}\n✅ NEGATIVE TEST SUITE COMPLETED\n{'='*60}{RESET}\n")

if __name__ == "__main__":
    try:
        run_negative_tests()
    except requests.exceptions.ConnectionError:
        print(f"{RED}Error: Could not connect to server. Is 'uvicorn main:app' running?{RESET}")