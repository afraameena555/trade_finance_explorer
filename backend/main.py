from fastapi import FastAPI, Depends, HTTPException, status, File, UploadFile, Form
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import OAuth2PasswordRequestForm
from fastapi.staticfiles import StaticFiles
from sqlalchemy.orm import Session
from datetime import timedelta, datetime
from fastapi.responses import StreamingResponse
from typing import Optional
import shutil
import csv
import io
import os

import models, schemas, auth, database, utils 
from database import engine

app = FastAPI()

# --- SETUP ---
os.makedirs("uploaded_files", exist_ok=True)
app.mount("/uploaded_files", StaticFiles(directory="uploaded_files"), name="uploaded_files")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"], 
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

models.Base.metadata.create_all(bind=engine)

@app.get("/")
def read_root():
    return {"message": "Connection successful: FastAPI is running!"}

# =========================================================
# 1. AUTH ROUTES
# =========================================================

@app.post("/register", response_model=schemas.UserOut)
def register_user(user: schemas.UserCreate, db: Session = Depends(database.get_db)):
    db_user = db.query(models.User).filter(models.User.email == user.email).first()
    if db_user:
        raise HTTPException(status_code=400, detail="Email already registered")
    
    hashed_password = auth.get_password_hash(user.password)
    new_user = models.User(
        name=user.name,
        email=user.email,
        password=hashed_password,
        role=user.role,
        org_name=user.org_name
    )
    db.add(new_user)
    db.commit()
    db.refresh(new_user)
    return new_user

@app.post("/login", response_model=schemas.Token)
def login_for_access_token(form_data: OAuth2PasswordRequestForm = Depends(), db: Session = Depends(database.get_db)):
    user = db.query(models.User).filter(models.User.email == form_data.username).first()
    if not user or not auth.verify_password(form_data.password, user.password):
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Incorrect email or password", headers={"WWW-Authenticate": "Bearer"})
    
    access_token_expires = timedelta(minutes=auth.ACCESS_TOKEN_EXPIRE_MINUTES)
    access_token = auth.create_access_token(data={"sub": user.email, "role": user.role.value}, expires_delta=access_token_expires)
    return {"access_token": access_token, "token_type": "bearer"}

@app.get("/users/me", response_model=schemas.UserOut)
def read_users_me(current_user: models.User = Depends(auth.get_current_user)):
    return current_user

# =========================================================
# 2. DOCUMENT ROUTES
# =========================================================

@app.post("/documents/upload", response_model=schemas.DocumentOut)
def upload_document(
    file: UploadFile = File(...),
    doc_type: models.DocType = Form(...),
    doc_number: str = Form(...),
    issued_at: datetime = Form(...),
    target_user_email: Optional[str] = Form(None),
    current_user: models.User = Depends(auth.get_current_user),
    db: Session = Depends(database.get_db)
):
    owner_id = current_user.id
    if target_user_email and current_user.role == models.UserRole.ADMIN:
        target_user = db.query(models.User).filter(models.User.email == target_user_email).first()
        if not target_user:
            raise HTTPException(status_code=404, detail="Target user email not found")
        owner_id = target_user.id

    file_content = file.file.read()
    file_hash = utils.calculate_file_hash(file_content)
    file.file.seek(0)
    
    file_location = f"uploaded_files/{file.filename}"
    with open(file_location, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)
        
    new_doc = models.Document(
        owner_id=owner_id,
        doc_type=doc_type,
        doc_number=doc_number,
        file_url=file_location,
        hash=file_hash,
        issued_at=issued_at
    )
    db.add(new_doc)
    db.commit()
    db.refresh(new_doc)
    
    # --- AUTOMATIC LEDGER ENTRY (ISSUED) ---
    initial_ledger = models.LedgerEntry(
        document_id=new_doc.id,
        action=models.LedgerAction.ISSUED,
        actor_id=current_user.id,
        metadata_info={
            "event": "Document Uploaded", 
            "filename": file.filename,
            "hash": file_hash
        }
    )
    db.add(initial_ledger)
    db.commit()
    # ---------------------------------------

    if current_user.role == models.UserRole.ADMIN:
        log = models.AuditLog(admin_id=current_user.id, action=f"Uploaded Document for User ID {owner_id}", target_type="Document", target_id=new_doc.id)
        db.add(log)
        db.commit()

    return new_doc

@app.get("/documents", response_model=list[schemas.DocumentOut])
def get_my_documents(current_user: models.User = Depends(auth.get_current_user), db: Session = Depends(database.get_db)):
    return db.query(models.Document).filter(models.Document.owner_id == current_user.id).all()

@app.get("/documents/{doc_id}", response_model=schemas.DocumentOut)
def get_document(doc_id: int, current_user: models.User = Depends(auth.get_current_user), db: Session = Depends(database.get_db)):
    doc = db.query(models.Document).filter(models.Document.id == doc_id).first()
    if not doc:
        raise HTTPException(status_code=404, detail="Document not found")
    return doc

# =========================================================
# 3. LEDGER ROUTES (Paginated, Filtered, Role Based)
# =========================================================

@app.get("/ledgers", response_model=list[schemas.LedgerEntryWithDetails])
def get_ledgers_list(
    skip: int = 0,
    limit: int = 100,
    search: Optional[str] = None,
    current_user: models.User = Depends(auth.get_current_user),
    db: Session = Depends(database.get_db)
):
    # Base query joining necessary tables
    query = db.query(models.LedgerEntry, models.Document, models.User)\
              .join(models.Document, models.LedgerEntry.document_id == models.Document.id)\
              .join(models.User, models.LedgerEntry.actor_id == models.User.id)

    # PERMISSION CHECK
    if current_user.role in [models.UserRole.ADMIN, models.UserRole.AUDITOR]:
        pass # Admins see all
    else:
        # Banks/Corporate see only their own ledgers OR ledgers on their documents
        query = query.filter(
            (models.LedgerEntry.actor_id == current_user.id) | 
            (models.Document.owner_id == current_user.id)
        )

    # FILTERING
    if search:
        search_fmt = f"%{search}%"
        query = query.filter(
            (models.Document.doc_number.ilike(search_fmt)) |
            (models.User.name.ilike(search_fmt)) |
            (models.LedgerEntry.action.cast(models.String).ilike(search_fmt))
        )

    # EXECUTE
    results = query.order_by(models.LedgerEntry.created_at.desc()).offset(skip).limit(limit).all()

    # MAPPING
    mapped = []
    for entry, doc, user in results:
        mapped.append(schemas.LedgerEntryWithDetails(
            id=entry.id,
            document_id=entry.document_id,
            action=entry.action,
            metadata_info=entry.metadata_info,
            created_at=entry.created_at,
            actor_id=entry.actor_id,
            actor_name=user.name,
            doc_number=doc.doc_number,
            doc_type=doc.doc_type
        ))
    return mapped

@app.post("/ledgers", response_model=schemas.LedgerEntryOut)
def create_ledger_entry(
    entry: schemas.LedgerEntryCreate,
    current_user: models.User = Depends(auth.get_current_user),
    db: Session = Depends(database.get_db)
):
    if current_user.role in [models.UserRole.ADMIN, models.UserRole.AUDITOR]:
        raise HTTPException(status_code=403, detail="Admins cannot create ledgers.")

    # Validate Document Existence and Ownership
    doc = db.query(models.Document).filter(models.Document.id == entry.document_id).first()
    if not doc:
        raise HTTPException(status_code=404, detail="Document ID not found")
    if doc.owner_id != current_user.id:
        raise HTTPException(status_code=403, detail="You do not own this document")

    new_entry = models.LedgerEntry(
        document_id=entry.document_id,
        action=entry.action,
        actor_id=current_user.id,
        metadata_info=entry.metadata_info
    )
    db.add(new_entry)
    db.commit()
    db.refresh(new_entry)
    return new_entry

# Old specific route support (Kept for compatibility)
@app.post("/documents/{doc_id}/ledger", response_model=schemas.LedgerEntryOut)
def add_ledger_entry(
    doc_id: int,
    entry: schemas.LedgerEntryCreate,
    current_user: models.User = Depends(auth.get_current_user),
    db: Session = Depends(database.get_db)
):
    if current_user.role == models.UserRole.ADMIN:
          raise HTTPException(status_code=403, detail="Admins cannot create ledger entries")
          
    doc = db.query(models.Document).filter(models.Document.id == doc_id).first()
    if not doc: raise HTTPException(status_code=404, detail="Document not found")
    if doc.owner_id != current_user.id: raise HTTPException(status_code=403, detail="Not authorized")

    new_entry = models.LedgerEntry(
        document_id=doc_id,
        action=entry.action,
        actor_id=current_user.id,
        metadata_info=entry.metadata_info
    )
    db.add(new_entry)
    db.commit()
    db.refresh(new_entry)
    return new_entry

@app.get("/documents/{doc_id}/ledger", response_model=list[schemas.LedgerEntryOut])
def get_document_ledger(doc_id: int, current_user: models.User = Depends(auth.get_current_user), db: Session = Depends(database.get_db)):
    return db.query(models.LedgerEntry).filter(models.LedgerEntry.document_id == doc_id).order_by(models.LedgerEntry.created_at.asc()).all()

# =========================================================
# 4. TRANSACTION & ANALYTICS ROUTES
# =========================================================

@app.post("/transactions", response_model=schemas.TradeTransactionOut)
def create_transaction(trade: schemas.TradeTransactionCreate, current_user: models.User = Depends(auth.get_current_user), db: Session = Depends(database.get_db)):
    buyer = db.query(models.User).filter(models.User.email == trade.buyer_email).first()
    if not buyer: raise HTTPException(status_code=404, detail="Buyer email not found")
    if buyer.id == current_user.id: raise HTTPException(status_code=400, detail="Self trade not allowed")
    new_trade = models.TradeTransaction(buyer_id=buyer.id, seller_id=current_user.id, amount=trade.amount, currency=trade.currency, status=models.TradeStatus.PENDING)
    db.add(new_trade)
    db.commit()
    db.refresh(new_trade)
    return new_trade

@app.get("/transactions", response_model=list[schemas.TradeTransactionOut])
def get_my_transactions(current_user: models.User = Depends(auth.get_current_user), db: Session = Depends(database.get_db)):
    return db.query(models.TradeTransaction).filter((models.TradeTransaction.buyer_id == current_user.id) | (models.TradeTransaction.seller_id == current_user.id)).all()

@app.put("/transactions/{trade_id}", response_model=schemas.TradeTransactionOut)
def update_transaction_status(trade_id: int, update_data: schemas.TradeTransactionUpdate, current_user: models.User = Depends(auth.get_current_user), db: Session = Depends(database.get_db)):
    trade = db.query(models.TradeTransaction).filter(models.TradeTransaction.id == trade_id).first()
    if not trade: raise HTTPException(status_code=404, detail="Transaction not found")
    if current_user.id not in [trade.buyer_id, trade.seller_id]: raise HTTPException(status_code=403, detail="Not authorized")
    trade.status = update_data.status
    trade.updated_at = datetime.utcnow()
    db.commit()
    db.refresh(trade)
    return trade

@app.post("/risk/assess/{trade_id}")
def assess_trade_risk(trade_id: int, current_user: models.User = Depends(auth.get_current_user), db: Session = Depends(database.get_db)):
    trade = db.query(models.TradeTransaction).filter(models.TradeTransaction.id == trade_id).first()
    if not trade: raise HTTPException(status_code=404, detail="Transaction not found")
    score = 0
    flags = []
    if trade.amount > 1000000: score += 50; flags.append("High Value")
    elif trade.amount > 100000: score += 20; flags.append("Medium Value")
    if trade.currency in ["RUB", "CNY", "TRY"]: score += 30; flags.append("High Risk Currency")
    return {"trade_id": trade_id, "risk_score": score, "risk_level": "HIGH" if score >= 50 else "LOW", "flags": flags, "timestamp": datetime.utcnow()}

@app.get("/analytics/dashboard-stats")
def get_dashboard_stats(current_user: models.User = Depends(auth.get_current_user), db: Session = Depends(database.get_db)):
    trades = db.query(models.TradeTransaction).all()
    return {"total_trades": len(trades), "total_volume": sum(t.amount for t in trades), "risk_distribution": {"low":0,"medium":0,"high":0}}

@app.get("/reports/export/transactions")
def export_transactions_csv(current_user: models.User = Depends(auth.get_current_user), db: Session = Depends(database.get_db)):
    trades = db.query(models.TradeTransaction).all()
    stream = io.StringIO()
    csv_writer = csv.writer(stream)
    csv_writer.writerow(["ID", "Amount", "Status"])
    for t in trades: csv_writer.writerow([t.id, t.amount, t.status])
    response = StreamingResponse(iter([stream.getvalue()]), media_type="text/csv")
    response.headers["Content-Disposition"] = "attachment; filename=trade_report.csv"
    return response

# =========================================================
# 5. ADMIN ROUTES
# =========================================================

@app.put("/admin/ledgers/{id}", response_model=schemas.LedgerEntryOut)
def update_ledger_entry_admin(
    id: int,
    update_data: schemas.LedgerEntryUpdate,
    current_user: models.User = Depends(auth.get_current_user),
    db: Session = Depends(database.get_db)
):
    if current_user.role not in [models.UserRole.ADMIN, models.UserRole.AUDITOR]:
        raise HTTPException(status_code=403, detail="Access Forbidden: Admins Only")
    
    entry = db.query(models.LedgerEntry).filter(models.LedgerEntry.id == id).first()
    if not entry:
        raise HTTPException(status_code=404, detail="Ledger entry not found")
    
    # Only update action
    entry.action = update_data.action
    db.commit()
    db.refresh(entry)
    return entry

@app.delete("/admin/ledgers/{id}")
def delete_ledger_entry_admin(
    id: int,
    current_user: models.User = Depends(auth.get_current_user),
    db: Session = Depends(database.get_db)
):
    if current_user.role not in [models.UserRole.ADMIN, models.UserRole.AUDITOR]:
        raise HTTPException(status_code=403, detail="Access Forbidden: Admins Only")
    
    entry = db.query(models.LedgerEntry).filter(models.LedgerEntry.id == id).first()
    if not entry:
        raise HTTPException(status_code=404, detail="Ledger entry not found")
    
    db.delete(entry)
    db.commit()
    return {"message": "Ledger entry deleted successfully"}

@app.get("/admin/documents", response_model=list[schemas.DocumentWithUser])
def get_all_system_documents(current_user: models.User = Depends(auth.get_current_user), db: Session = Depends(database.get_db)):
    if current_user.role != models.UserRole.ADMIN: raise HTTPException(status_code=403)
    results = db.query(models.Document, models.User).join(models.User, models.Document.owner_id == models.User.id).all()
    return [schemas.DocumentWithUser(**{**doc.__dict__, "owner_id":user.id, "owner_name":user.name, "owner_email":user.email}) for doc, user in results]

@app.delete("/admin/documents/{doc_id}")
def delete_document_admin(doc_id: int, current_user: models.User = Depends(auth.get_current_user), db: Session = Depends(database.get_db)):
    if current_user.role != models.UserRole.ADMIN: raise HTTPException(status_code=403)
    doc = db.query(models.Document).filter(models.Document.id == doc_id).first()
    if doc: db.delete(doc); db.commit()
    return {"msg": "Deleted"}

@app.put("/admin/documents/{doc_id}", response_model=schemas.DocumentOut)
def update_document_admin(doc_id: int, update_data: schemas.DocumentUpdate, current_user: models.User = Depends(auth.get_current_user), db: Session = Depends(database.get_db)):
    if current_user.role != models.UserRole.ADMIN: raise HTTPException(status_code=403)
    doc = db.query(models.Document).filter(models.Document.id == doc_id).first()
    if update_data.doc_number: doc.doc_number = update_data.doc_number
    if update_data.doc_type: doc.doc_type = update_data.doc_type
    db.commit(); db.refresh(doc); return doc

@app.get("/admin/users", response_model=list[schemas.UserOut])
def get_all_users_admin(current_user: models.User = Depends(auth.get_current_user), db: Session = Depends(database.get_db)):
    if current_user.role != models.UserRole.ADMIN: raise HTTPException(status_code=403)
    return db.query(models.User).all()

@app.post("/admin/users", response_model=schemas.UserOut)
def create_user_admin(user: schemas.UserCreate, current_user: models.User = Depends(auth.get_current_user), db: Session = Depends(database.get_db)):
    if current_user.role != models.UserRole.ADMIN: raise HTTPException(status_code=403)
    db_user = db.query(models.User).filter(models.User.email == user.email).first()
    if db_user: raise HTTPException(status_code=400, detail="Email exists")
    hashed_password = auth.get_password_hash(user.password)
    new_user = models.User(name=user.name, email=user.email, password=hashed_password, role=user.role, org_name=user.org_name)
    db.add(new_user); db.commit(); db.refresh(new_user)
    return new_user

@app.delete("/admin/users/{user_id}")
def delete_user_admin(user_id: int, current_user: models.User = Depends(auth.get_current_user), db: Session = Depends(database.get_db)):
    if current_user.role != models.UserRole.ADMIN: raise HTTPException(status_code=403)
    user = db.query(models.User).filter(models.User.id == user_id).first()
    if user: db.delete(user); db.commit()
    return {"msg": "Deleted"}

@app.get("/admin/audit-logs", response_model=list[schemas.AuditLogOut])
def get_audit_logs(current_user: models.User = Depends(auth.get_current_user), db: Session = Depends(database.get_db)):
    if current_user.role != models.UserRole.ADMIN: raise HTTPException(status_code=403)
    return db.query(models.AuditLog).all()

# FIXED ADMIN DOCUMENT DETAILS ROUTE (Handles the JOIN correctly)
@app.get("/admin/documents/{doc_id}", response_model=schemas.DocumentWithUser)
def get_admin_document_details(
    doc_id: int, 
    current_user: models.User = Depends(auth.get_current_user), 
    db: Session = Depends(database.get_db)
):
    # 1. Enforce Admin Role
    if current_user.role != models.UserRole.ADMIN:
        raise HTTPException(status_code=403, detail="Access Forbidden: Admins Only")
    
    # 2. Query Document + User (Joined)
    result = db.query(models.Document, models.User)\
               .join(models.User, models.Document.owner_id == models.User.id)\
               .filter(models.Document.id == doc_id)\
               .first()
    
    if not result:
        raise HTTPException(status_code=404, detail="Document not found")
        
    doc, user = result
    
    # 3. Return Combined Data (Removed explicit owner_id to prevent Type Error)
    return schemas.DocumentWithUser(
        **doc.__dict__,
        owner_name=user.name,
        owner_email=user.email
    )

# =========================================================
@app.put("/users/me", response_model=schemas.UserOut)
def update_user_me(
    user_update: schemas.UserUpdate, 
    current_user: models.User = Depends(auth.get_current_user), 
    db: Session = Depends(database.get_db)
):
    # Fetch the user from DB to update
    db_user = db.query(models.User).filter(models.User.id == current_user.id).first()
    
    if user_update.name:
        db_user.name = user_update.name
    if user_update.org_name:
        db_user.org_name = user_update.org_name
        
    # If password is provided, hash it before saving
    if user_update.password:
        hashed_password = auth.get_password_hash(user_update.password)
        db_user.password = hashed_password

    db.commit()
    db.refresh(db_user)
    return db_user