from database import SessionLocal
from models import TradeTransaction, User

db = SessionLocal()

print("\n--- 🔍 CHECKING TRADE TRANSACTIONS ---")

trades = db.query(TradeTransaction).all()

if not trades:
    print("❌ NO TRADES FOUND in the database.")
else:
    print(f"✅ Found {len(trades)} transactions:\n")
    for t in trades:
        buyer = db.query(User).filter(User.id == t.buyer_id).first()
        seller = db.query(User).filter(User.id == t.seller_id).first()
        
        b_name = buyer.email if buyer else "Unknown"
        s_name = seller.email if seller else "Unknown"
        
        print(f"🆔 ID: {t.id} | 💰 {t.currency} {t.amount}")
        print(f"   From: {s_name} (Seller) -> To: {b_name} (Buyer)")
        print(f"   Status: {t.status}")
        print("-" * 40)

db.close()