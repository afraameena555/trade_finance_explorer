from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from main import app, get_db
from models import Base, User, Document, LedgerEntry
from auth import create_access_token

# 1. Setup Test Database
SQLALCHEMY_DATABASE_URL = "sqlite:///./test.db"
engine = create_engine(SQLALCHEMY_DATABASE_URL, connect_args={"check_same_thread": False})
TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

def override_get_db():
    try:
        db = TestingSessionLocal()
        yield db
    finally:
        db.close()

app.dependency_overrides[get_db] = override_get_db
client = TestClient(app)

# 2. Setup Data
Base.metadata.drop_all(bind=engine)
Base.metadata.create_all(bind=engine)

def test_ledger_flow():
    db = TestingSessionLocal()
    
    # Create Users
    admin_user = User(email="admin@test.com", password="hashed", role="ADMIN", name="Admin", org_name="System")
    bank_user = User(email="bank@test.com", password="hashed", role="BANK", name="Banker", org_name="MyBank")
    db.add_all([admin_user, bank_user])
    db.commit()
    
    # Create Document (Owned by Bank)
    doc = Document(owner_id=bank_user.id, doc_type="INVOICE", doc_number="REF-001", file_url="x", hash="x")
    db.add(doc)
    db.commit()

    # Generate Tokens
    admin_token = create_access_token(data={"sub": "admin@test.com", "role": "ADMIN"})
    bank_token = create_access_token(data={"sub": "bank@test.com", "role": "BANK"})
    
    # TEST 1: Bank Creates Ledger (Success)
    res = client.post("/ledgers", json={
        "document_id": doc.id,
        "action": "ISSUED",
        "metadata_info": {"notes": "Initial issue"}
    }, headers={"Authorization": f"Bearer {bank_token}"})
    assert res.status_code == 200
    ledger_id = res.json()['id']

    # TEST 2: Admin Tries to Create Ledger (Fail)
    res = client.post("/ledgers", json={
        "document_id": doc.id,
        "action": "VERIFIED"
    }, headers={"Authorization": f"Bearer {admin_token}"})
    assert res.status_code == 403  # Forbidden

    # TEST 3: Admin Edits Ledger (Success)
    res = client.put(f"/admin/ledgers/{ledger_id}", json={
        "action": "VERIFIED"
    }, headers={"Authorization": f"Bearer {admin_token}"})
    assert res.status_code == 200
    assert res.json()['action'] == "VERIFIED"

    # TEST 4: Bank Tries to Delete Ledger (Fail)
    res = client.delete(f"/admin/ledgers/{ledger_id}", 
                        headers={"Authorization": f"Bearer {bank_token}"})
    assert res.status_code == 403 # Only Admin

    # TEST 5: Admin Deletes Ledger (Success)
    res = client.delete(f"/admin/ledgers/{ledger_id}", 
                        headers={"Authorization": f"Bearer {admin_token}"})
    assert res.status_code == 200

    db.close()
