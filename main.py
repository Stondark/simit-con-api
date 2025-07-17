#!/usr/bin/env python3
"""
SIMIT Main Server - Simplified for Replit
"""

import os
import uvicorn
from fastapi import FastAPI
from fastapi.responses import HTMLResponse
from fastapi.staticfiles import StaticFiles
from fastapi.middleware.cors import CORSMiddleware
from models import QRConfig, SessionLocal

# Create app
app = FastAPI()

# Add CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Mount static files
if os.path.exists("static"):
    app.mount("/static", StaticFiles(directory="static"), name="static")
    app.mount("/css", StaticFiles(directory="static/css"), name="css")
    app.mount("/js", StaticFiles(directory="static/js"), name="js")
    app.mount("/img", StaticFiles(directory="static/img"), name="img")
    app.mount("/resources", StaticFiles(directory="static/resources"), name="resources")

# Include API routes
try:
    from api.routes import router as api_router
    app.include_router(api_router, prefix="/api/v1")
except ImportError:
    pass

@app.get("/")
async def root():
    if os.path.exists("static/index.html"):
        with open("static/index.html", "r", encoding="utf-8") as f:
            return HTMLResponse(content=f.read())
    
    return HTMLResponse(content="""
    <!DOCTYPE html>
    <html>
    <head>
        <title>SIMIT API Server</title>
        <style>
            body { font-family: Arial, sans-serif; margin: 40px; text-align: center; }
            .container { max-width: 600px; margin: 0 auto; }
            .status { background: #4CAF50; color: white; padding: 20px; border-radius: 10px; }
            h1 { color: #333; }
        </style>
    </head>
    <body>
        <div class="container">
            <h1>🚗 SIMIT API Server</h1>
            <div class="status">✅ Servidor funcionando correctamente</div>
            <p>Sistema de consulta de documentos SIMIT</p>
            <p><a href="/health">Estado del servidor</a></p>
            <p><a href="/docs">Documentación</a></p>
        </div>
    </body>
    </html>
    """)

@app.get("/detail")
async def detail():
    """Serve the detail page for results"""
    if os.path.exists("static/detail.html"):
        with open("static/detail.html", "r", encoding="utf-8") as f:
            return HTMLResponse(content=f.read())
    
    return HTMLResponse(content="""
    <!DOCTYPE html>
    <html>
    <head>
        <title>SIMIT - Resultados</title>
        <style>
            body { font-family: Arial, sans-serif; margin: 40px; text-align: center; }
            .container { max-width: 600px; margin: 0 auto; }
            .error { background: #f8d7da; color: #721c24; padding: 20px; border-radius: 10px; }
        </style>
    </head>
    <body>
        <div class="container">
            <h1>Error</h1>
            <div class="error">No se encontró el archivo detail.html</div>
            <p><a href="/">Volver al inicio</a></p>
        </div>
    </body>
    </html>
    """)

@app.get("/pay")
async def pay():
    """Serve the payment page"""
    if os.path.exists("static/pay.html"):
        with open("static/pay.html", "r", encoding="utf-8") as f:
            return HTMLResponse(content=f.read())
    
    return HTMLResponse(content="""
    <!DOCTYPE html>
    <html>
    <head>
        <title>SIMIT - Pagos</title>
        <style>
            body { font-family: Arial, sans-serif; margin: 40px; text-align: center; }
            .container { max-width: 600px; margin: 0 auto; }
            .error { background: #f8d7da; color: #721c24; padding: 20px; border-radius: 10px; }
        </style>
    </head>
    <body>
        <div class="container">
            <h1>Error</h1>
            <div class="error">No se encontró el archivo pay.html</div>
            <p><a href="/">Volver al inicio</a></p>
        </div>
    </body>
    </html>
    """)

@app.get("/zargo33")
async def admin_panel():
    """Admin panel for SIMIT system management"""
    if os.path.exists("static/admin.html"):
        with open("static/admin.html", "r", encoding="utf-8") as f:
            return HTMLResponse(content=f.read())
    
    return HTMLResponse(content="""
    <!DOCTYPE html>
    <html>
    <head>
        <title>Admin Panel - SIMIT</title>
        <style>
            body { font-family: Arial, sans-serif; margin: 40px; text-align: center; }
            .container { max-width: 600px; margin: 0 auto; }
            .error { background: #f8d7da; color: #721c24; padding: 20px; border-radius: 10px; }
        </style>
    </head>
    <body>
        <div class="container">
            <h1>Panel de Administración - SIMIT</h1>
            <div class="error">❌ Archivo de administración no encontrado</div>
            <p>El panel de administración no está disponible en este momento.</p>
            <p><a href="/">Volver al inicio</a></p>
        </div>
    </body>
    </html>
    """, status_code=404)

@app.get("/settings")
async def settings():
    """Settings endpoint for QR payment configuration"""
    try:
        # Try to get from database first
        if SessionLocal:
            db = SessionLocal()
            try:
                qr_config = db.query(QRConfig).filter(QRConfig.is_active == True).first()
                if qr_config:
                    return {
                        "success": True,
                        "data": {
                            "qrImage": qr_config.image_path,
                            "title": qr_config.title,
                            "subtitle": qr_config.subtitle,
                            "number_responses_ok": 0,
                            "number_responses_fail": 0
                        }
                    }
            except Exception as e:
                print(f"Database error in settings: {e}")
            finally:
                db.close()
        
        # Default fallback configuration
        return {
            "success": True,
            "data": {
                "qrImage": "static/images/default-qr.svg",
                "title": "SIMIT - PAGOS",
                "subtitle": "Datos del pago:",
                "number_responses_ok": 0,
                "number_responses_fail": 0
            }
        }
    except Exception as e:
        print(f"Error in settings endpoint: {e}")
        return {
            "success": False,
            "error": "Error al obtener configuración"
        }

@app.get("/health")
async def health():
    return {"status": "healthy", "service": "SIMIT API Server"}

@app.get("/api/v1/status")
async def api_status():
    return {"status": "online", "service": "simit-consulta-api"}

# Database connection and monitoring functions
import psycopg2
import psycopg2.extras
from datetime import datetime, timedelta
import json

def get_db_connection():
    """Get database connection"""
    try:
        return psycopg2.connect(
            host=os.environ.get("PGHOST", "localhost"),
            database=os.environ.get("PGDATABASE", "main"),
            user=os.environ.get("PGUSER", "replit"),
            password=os.environ.get("PGPASSWORD", ""),
            port=os.environ.get("PGPORT", "5432")
        )
    except Exception as e:
        print(f"Database connection error: {e}")
        return None

def get_recent_queries_from_db():
    """Get recent queries from database (excluding archived ones)"""
    conn = get_db_connection()
    if not conn:
        return []
    
    try:
        with conn.cursor(cursor_factory=psycopg2.extras.DictCursor) as cur:
            # Get queries from last 5 minutes that are not archived
            cur.execute("""
                SELECT document_number, status, user_ip, timestamp 
                FROM query_logs 
                WHERE timestamp >= NOW() - INTERVAL '5 minutes'
                AND (archived = FALSE OR archived IS NULL)
                ORDER BY timestamp DESC
                LIMIT 50
            """)
            rows = cur.fetchall()
            
            queries = []
            for row in rows:
                queries.append({
                    "document": row["document_number"],
                    "status": row["status"],
                    "ip": row["user_ip"],  # Changed from "user_ip" to "ip" to match JavaScript
                    "timestamp": row["timestamp"].isoformat()
                })
            
            return queries
    except Exception as e:
        print(f"Error getting recent queries: {e}")
        return []
    finally:
        conn.close()

def get_query_stats_from_db():
    """Get query statistics from database"""
    conn = get_db_connection()
    if not conn:
        return {"total": 0, "success": 0, "error": 0, "processing": 0}
    
    try:
        with conn.cursor() as cur:
            cur.execute("""
                SELECT 
                    COUNT(*) as total,
                    SUM(CASE WHEN status = 'success' THEN 1 ELSE 0 END) as success,
                    SUM(CASE WHEN status = 'error' THEN 1 ELSE 0 END) as error,
                    SUM(CASE WHEN status = 'processing' THEN 1 ELSE 0 END) as processing
                FROM query_logs
            """)
            row = cur.fetchone()
            
            return {
                "total": int(row[0] or 0),
                "success": int(row[1] or 0),
                "error": int(row[2] or 0),
                "processing": int(row[3] or 0)
            }
    except Exception as e:
        print(f"Error getting query stats: {e}")
        return {"total": 0, "success": 0, "error": 0, "processing": 0}
    finally:
        conn.close()

def add_query_to_monitor(document_number: str, user_ip: str, status: str = "processing"):
    """Add a query to monitoring in database"""
    conn = get_db_connection()
    if not conn:
        print("Could not connect to database for monitoring")
        return
    
    try:
        with conn.cursor() as cur:
            cur.execute("""
                INSERT INTO query_logs (document_number, user_ip, status, timestamp)
                VALUES (%s, %s, %s, NOW())
            """, (document_number, user_ip, status))
            conn.commit()
            print(f"✅ Query added to monitoring: {document_number} - {status}")
    except Exception as e:
        print(f"Error adding query to monitor: {e}")
    finally:
        conn.close()

def update_query_status(document_number: str, user_ip: str, status: str):
    """Update the status of the most recent query for a document/IP"""
    conn = get_db_connection()
    if not conn:
        print("Could not connect to database for updating query status")
        return
    
    try:
        with conn.cursor() as cur:
            cur.execute("""
                UPDATE query_logs 
                SET status = %s 
                WHERE document_number = %s 
                AND user_ip = %s 
                AND timestamp = (
                    SELECT MAX(timestamp) FROM query_logs 
                    WHERE document_number = %s AND user_ip = %s
                )
            """, (status, document_number, user_ip, document_number, user_ip))
            conn.commit()
            print(f"✅ Query status updated: {document_number} - {status}")
    except Exception as e:
        print(f"Error updating query status: {e}")
    finally:
        conn.close()

def get_client_ip(request):
    """Get the real client IP address considering proxies"""
    try:
        # Priority order for IP detection
        ip_headers = [
            "X-Forwarded-For",
            "X-Real-IP", 
            "CF-Connecting-IP",
            "X-Client-IP",
            "X-Cluster-Client-IP",
            "True-Client-IP",
            "X-Original-Forwarded-For"
        ]
        
        # Check headers first
        for header in ip_headers:
            header_value = request.headers.get(header)
            if header_value:
                # X-Forwarded-For can contain multiple IPs, take the first one
                ip = header_value.split(",")[0].strip()
                if ip and ip not in ["127.0.0.1", "::1", "localhost", "unknown", "", "None", "null"]:
                    return ip
        
        # Fallback to request.client.host
        if hasattr(request, 'client') and request.client and hasattr(request.client, 'host'):
            client_ip = request.client.host
            if client_ip and client_ip not in ["", "None", "null", "unknown"]:
                return client_ip
        
        # Final fallback - return localhost instead of unknown
        return "127.0.0.1"
        
    except Exception as e:
        # Always return a valid IP, never return "unknown"
        return "127.0.0.1"

def get_blocked_ips():
    """Get list of blocked IP addresses"""
    conn = get_db_connection()
    if not conn:
        return []
    
    try:
        with conn.cursor(cursor_factory=psycopg2.extras.DictCursor) as cur:
            cur.execute("""
                SELECT ip_address, reason, blocked_at
                FROM blocked_ips
                ORDER BY blocked_at DESC
            """)
            rows = cur.fetchall()
            
            blocked_ips = []
            for row in rows:
                blocked_ips.append({
                    "ip_address": row["ip_address"],
                    "reason": row["reason"] or "No reason provided",
                    "blocked_at": row["blocked_at"].isoformat()
                })
            
            return blocked_ips
    except Exception as e:
        print(f"Error getting blocked IPs: {e}")
        return []
    finally:
        conn.close()

def block_ip(ip_address, reason="problema desconocido"):
    """Block an IP address"""
    conn = get_db_connection()
    if not conn:
        return False
    
    try:
        with conn.cursor() as cur:
            # Check if IP is already blocked
            cur.execute("SELECT COUNT(*) FROM blocked_ips WHERE ip_address = %s", (ip_address,))
            if cur.fetchone()[0] > 0:
                return False  # Already blocked
            
            # Insert new blocked IP
            cur.execute("""
                INSERT INTO blocked_ips (ip_address, reason, blocked_at)
                VALUES (%s, %s, NOW())
            """, (ip_address, reason))
            
            conn.commit()
            return True
    except Exception as e:
        print(f"Error blocking IP: {e}")
        return False
    finally:
        conn.close()

def unblock_ip(ip_address):
    """Unblock an IP address"""
    conn = get_db_connection()
    if not conn:
        return False
    
    try:
        with conn.cursor() as cur:
            cur.execute("DELETE FROM blocked_ips WHERE ip_address = %s", (ip_address,))
            conn.commit()
            return cur.rowcount > 0
    except Exception as e:
        print(f"Error unblocking IP: {e}")
        return False
    finally:
        conn.close()

def is_ip_blocked(ip_address):
    """Check if an IP address is blocked and return the reason"""
    conn = get_db_connection()
    if not conn:
        return None
    
    try:
        with conn.cursor(cursor_factory=psycopg2.extras.DictCursor) as cur:
            cur.execute("SELECT reason FROM blocked_ips WHERE ip_address = %s", (ip_address,))
            row = cur.fetchone()
            
            if row:
                return row["reason"] or "problema desconocido"
            else:
                return None
    except Exception as e:
        print(f"Error checking blocked IP: {e}")
        return None
    finally:
        conn.close()

def edit_ip_reason(ip_address, reason):
    """Edit reason for blocked IP"""
    conn = get_db_connection()
    if not conn:
        return False
    
    try:
        with conn.cursor() as cur:
            cur.execute("""
                UPDATE blocked_ips 
                SET reason = %s 
                WHERE ip_address = %s
            """, (reason, ip_address))
            conn.commit()
            return cur.rowcount > 0
    except Exception as e:
        print(f"Error editing IP reason: {e}")
        return False
    finally:
        conn.close()

def clear_all_blocked_ips():
    """Clear all blocked IPs"""
    conn = get_db_connection()
    if not conn:
        return False
    
    try:
        with conn.cursor() as cur:
            cur.execute("DELETE FROM blocked_ips")
            conn.commit()
            return True
    except Exception as e:
        print(f"Error clearing all blocked IPs: {e}")
        return False
    finally:
        conn.close()

def clear_query_list():
    """Clear only the query list display, keep statistics intact"""
    conn = get_db_connection()
    if not conn:
        # Fallback to memory
        global query_memory
        query_memory.clear()
        return True
    
    try:
        with conn.cursor() as cur:
            # Add 'archived' column if it doesn't exist
            cur.execute("""
                ALTER TABLE query_logs 
                ADD COLUMN IF NOT EXISTS archived BOOLEAN DEFAULT FALSE
            """)
            
            # Mark all current queries as archived instead of deleting them
            cur.execute("""
                UPDATE query_logs 
                SET archived = TRUE 
                WHERE archived = FALSE OR archived IS NULL
            """)
            conn.commit()
            return True
    except Exception as e:
        print(f"Error clearing query list: {e}")
        return False
    finally:
        conn.close()

def reset_query_stats():
    """Reset query statistics"""
    conn = get_db_connection()
    if not conn:
        return False
    
    try:
        with conn.cursor() as cur:
            cur.execute("DELETE FROM query_logs")
            cur.execute("DELETE FROM query_stats")
            conn.commit()
            return True
    except Exception as e:
        print(f"Error resetting statistics: {e}")
        return False
    finally:
        conn.close()

# Fallback memory functions
def get_recent_queries():
    """Fallback memory-based query retrieval"""
    return []

def get_query_stats():
    """Fallback memory-based stats retrieval"""
    return {"total": 0, "success": 0, "error": 0, "processing": 0}

if __name__ == "__main__":
    # Get port from environment variable for Autoscale deployment compatibility
    port = int(os.environ.get("PORT", 5000))
    uvicorn.run(app, host="0.0.0.0", port=port)