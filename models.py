from datetime import datetime
from sqlalchemy import Column, Integer, String, Text, DateTime, Boolean, create_engine
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker
import os

Base = declarative_base()

class QRConfig(Base):
    __tablename__ = 'qr_config'
    
    id = Column(Integer, primary_key=True)
    image_filename = Column(String(255), nullable=False)
    image_path = Column(String(500), nullable=False)
    title = Column(String(255), default="SIMIT - PAGOS")
    subtitle = Column(String(255), default="Datos del pago:")
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

class QueryLog(Base):
    __tablename__ = 'query_logs'
    
    id = Column(Integer, primary_key=True)
    document_number = Column(String(100), nullable=False)
    status = Column(String(50), nullable=False)  # processing, success, error
    user_ip = Column(String(45), nullable=True)  # IPv4 (15) o IPv6 (45)
    timestamp = Column(DateTime, nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

class QueryStats(Base):
    __tablename__ = 'query_stats'
    
    id = Column(Integer, primary_key=True)
    total_queries = Column(Integer, default=0)
    success_queries = Column(Integer, default=0)
    error_queries = Column(Integer, default=0)
    processing_queries = Column(Integer, default=0)
    last_updated = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

class BlockedIP(Base):
    __tablename__ = 'blocked_ips'
    
    id = Column(Integer, primary_key=True)
    ip_address = Column(String(45), unique=True, nullable=False)
    reason = Column(String(255), default="Bloqueado desde panel de administración")
    blocked_at = Column(DateTime, default=datetime.utcnow)
    blocked_by = Column(String(100), default="admin")
    is_active = Column(Boolean, default=True)

# Configuración de la base de datos
DATABASE_URL = os.environ.get("DATABASE_URL")
if DATABASE_URL:
    engine = create_engine(DATABASE_URL)
    SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
    
    # Crear las tablas
    Base.metadata.create_all(bind=engine)
else:
    engine = None
    SessionLocal = None

def get_db():
    """Obtener sesión de base de datos"""
    if SessionLocal:
        db = SessionLocal()
        try:
            yield db
        finally:
            db.close()
    else:
        yield None