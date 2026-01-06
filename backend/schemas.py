from pydantic import BaseModel, EmailStr
from typing import Optional, List, Dict, Any
from datetime import datetime
from models import UserRole, DocType, LedgerAction, TradeStatus

# --- User Schemas ---
class UserBase(BaseModel):
    name: str
    email: EmailStr
    role: UserRole
    org_name: str

class UserCreate(UserBase):
    password: str

class UserOut(UserBase):
    id: int
    created_at: datetime
    class Config:
        from_attributes = True

# --- Token Schemas ---
class Token(BaseModel):
    access_token: str
    token_type: str

class TokenData(BaseModel):
    email: Optional[str] = None

# --- Document Schemas ---
class DocumentOut(BaseModel):
    id: int
    doc_type: DocType
    doc_number: str
    file_url: str
    hash: str
    created_at: datetime
    issued_at: datetime
    class Config:
        from_attributes = True

class DocumentUpdate(BaseModel):
    doc_number: Optional[str] = None
    doc_type: Optional[DocType] = None

class DocumentWithUser(DocumentOut):
    owner_id: int
    owner_name: str
    owner_email: str

# --- Ledger Schemas ---

class LedgerEntryCreate(BaseModel):
    document_id: int
    action: LedgerAction
    # Default to empty dict to handle cases where no metadata is sent
    metadata_info: Optional[Dict[str, Any]] = {} 

# RESTRICTED SCHEMA: Only Action can be updated by Admin
class LedgerEntryUpdate(BaseModel):
    action: LedgerAction

class LedgerEntryOut(BaseModel):
    id: int
    document_id: int
    action: LedgerAction
    actor_id: int
    metadata_info: Optional[Dict[str, Any]]
    created_at: datetime
    class Config:
        from_attributes = True

# DETAILED SCHEMA: For the Table View (Joins User and Doc tables)
class LedgerEntryWithDetails(LedgerEntryOut):
    actor_name: str
    doc_number: str
    # doc_type is optional but useful for the frontend badges
    doc_type: Optional[DocType] = None 

# --- Trade Schemas ---
class TradeTransactionCreate(BaseModel):
    buyer_email: EmailStr 
    amount: float
    currency: str = "USD"

class TradeTransactionUpdate(BaseModel):
    status: TradeStatus

class TradeTransactionOut(BaseModel):
    id: int
    buyer_id: int
    seller_id: int
    amount: float
    currency: str
    status: TradeStatus
    created_at: datetime
    updated_at: Optional[datetime]
    class Config:
        from_attributes = True

# --- Audit Log Schema ---
class AuditLogOut(BaseModel):
    id: int
    admin_id: int
    action: str
    target_type: str
    target_id: int
    timestamp: datetime
    admin_name: Optional[str] = "System"
    class Config:
        from_attributes = True

# --- Secttings Schema ---
class UserUpdate(BaseModel):
    name: Optional[str] = None
    org_name: Optional[str] = None
    password: Optional[str] = None
