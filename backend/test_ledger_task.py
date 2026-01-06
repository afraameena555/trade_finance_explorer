import requests
import sys

BASE_URL = "http://127.0.0.1:8000"
RED, GREEN, RESET = "\033[91m", "\033[92m", "\033[0m"

def print_pass(msg): print(f"{GREEN}✔ PASS:{RESET} {msg}")
def print_fail(msg, res=None): 
    print(f"{RED}✘ FAIL:{RESET} {msg}")
    if res: print(f"   Status: {res.status_code}, Body: {res.text}")
    sys.exit(1)

def run_tests():
    print("\n--- TESTING LEDGER TASK ---")
    
    # 1. Setup Admin & User
    # (Assuming these exist or create them)
    # Login Admin
    resp = requests.post(f"{BASE_URL}/login", data={"username": "admin@system.com", "password": "securepass123"})
    if resp.status_code != 200: print_fail("Admin login failed")
    token_admin = resp.json()["access_token"]
    
    # Login Bank
    resp = requests.post(f"{BASE_URL}/login", data={"username": "alice_trader@test.com", "password": "pass123"})
    if resp.status_code != 200: print_fail("Bank login failed")
    token_bank = resp.json()["access_token"]

    headers_admin = {"Authorization": f"Bearer {token_admin}"}
    headers_bank = {"Authorization": f"Bearer {token_bank}"}

    # 2. Bank creates a document first (needed for ledger)
    files = {'file': ('ledger_test.pdf', b'content')}
    data = {'doc_type': 'INVOICE', 'doc_number': 'L-001', 'issued_at': '2023-01-01T00:00:00'}
    resp = requests.post(f"{BASE_URL}/documents/upload", headers=headers_bank, files=files, data=data)
    if resp.status_code != 200: print_fail("Setup: Bank doc upload failed")
    doc_id = resp.json()['id']

    # 3. Test: Admin CANNOT create ledger
    print("Test 1: Admin create ledger -> Should Fail")
    payload = {"document_id": doc_id, "action": "ISSUED"}
    resp = requests.post(f"{BASE_URL}/ledgers", headers=headers_admin, json=payload)
    if resp.status_code == 403: print_pass("Admin blocked from creating ledger")
    else: print_fail("Admin was allowed to create ledger!", resp)

    # 4. Test: Bank CAN create ledger
    print("Test 2: Bank create ledger -> Should Pass")
    resp = requests.post(f"{BASE_URL}/ledgers", headers=headers_bank, json=payload)
    if resp.status_code == 200: 
        print_pass("Bank created ledger entry")
        entry_id = resp.json()['id']
    else: print_fail("Bank failed to create ledger", resp)

    # 5. Test: Admin EDIT (Action only)
    print("Test 3: Admin edit ledger -> Should Pass")
    edit_payload = {"action": "VERIFIED"}
    resp = requests.put(f"{BASE_URL}/admin/ledgers/{entry_id}", headers=headers_admin, json=edit_payload)
    if resp.status_code == 200 and resp.json()['action'] == 'VERIFIED':
        print_pass("Admin edited ledger action")
    else: print_fail("Admin edit failed", resp)

    # 6. Test: Admin DELETE
    print("Test 4: Admin delete ledger -> Should Pass")
    resp = requests.delete(f"{BASE_URL}/admin/ledgers/{entry_id}", headers=headers_admin)
    if resp.status_code == 200: print_pass("Admin deleted ledger")
    else: print_fail("Admin delete failed", resp)

if __name__ == "__main__":
    try: run_tests()
    except Exception as e: print(e)