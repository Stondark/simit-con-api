"""
FastAPI routes for SIMIT consulta API
"""

from fastapi import APIRouter, HTTPException, status, UploadFile, File, Form, Request
from fastapi.responses import JSONResponse
from api.models import ConsultaRequest, ConsultaResponse, ErrorResponse
from api.services import SimitService
import logging
import time
import os
import uuid
import shutil

logger = logging.getLogger(__name__)
router = APIRouter()

# Initialize service
simit_service = SimitService()

@router.post(
    "/consulta",
    response_model=ConsultaResponse,
    responses={
        200: {"description": "Successful query"},
        400: {"description": "Invalid request"},
        500: {"description": "Internal server error"}
    },
    summary="Query SIMIT Estado de Cuenta",
    description="Query the SIMIT system for estado de cuenta information using a document number. Automatically handles CAPTCHA resolution."
)
async def consulta_simit(consulta_request: ConsultaRequest, request: Request):
    """
    Query SIMIT estado de cuenta for a given document number.
    
    This endpoint automatically:
    1. Fetches a CAPTCHA challenge from SIMIT
    2. Solves the proof-of-work CAPTCHA
    3. Queries the SIMIT system with the document number
    4. Returns the estado de cuenta information
    
    **Parameters:**
    - document_number: The document number to query (6-15 digits)
    
    **Returns:**
    - Complete estado de cuenta information from SIMIT
    - Success/failure status
    - Timestamp of the query
    - CAPTCHA resolution status
    """
    logger.info(f"📨 Received consulta request for document: {consulta_request.document_number}")
    
    # Import functions from main for database monitoring
    import main
    
    # Get client IP address
    client_ip = main.get_client_ip(request)
    
    # Check if IP is blocked
    blocked_reason = main.is_ip_blocked(client_ip)
    if blocked_reason:
        logger.warning(f"🚫 Blocked IP {client_ip} tried to access consulta")
        return ConsultaResponse(
            success=False,
            error_message=blocked_reason,
            document_number=consulta_request.document_number.upper(),
            data=None,
            timestamp=time.strftime("%Y-%m-%d %H:%M:%S"),
            captcha_solved=False
        )
    
    # Convert document number to uppercase for SIMIT API compatibility
    document_number_upper = consulta_request.document_number.upper()
    
    # Add query to monitoring (initially as "processing")
    main.add_query_to_monitor(document_number_upper, client_ip, "processing")
    
    try:
        # Query SIMIT service
        result = await simit_service.query_document(document_number_upper)
        
        if result["success"]:
            logger.info(f"✅ Successfully processed consulta for document: {document_number_upper}")
            # Update status to success
            main.update_query_status(document_number_upper, client_ip, "success")
            return ConsultaResponse(**result)
        else:
            logger.warning(f"⚠️ Consulta failed for document: {document_number_upper}")
            # Update status to error
            main.update_query_status(document_number_upper, client_ip, "error")
            # Return error as 200 OK with success=False (business logic error, not HTTP error)
            return ConsultaResponse(**result)
            
    except Exception as e:
        logger.error(f"❌ Unexpected error processing consulta: {e}")
        # Update status to error
        try:
            main.update_query_status(document_number_upper, client_ip, "error")
        except:
            pass
        error_response = ErrorResponse(
            message="Internal server error during consulta processing",
            details=str(e),
            timestamp=time.strftime("%Y-%m-%d %H:%M:%S")
        )
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=error_response.dict()
        )

@router.get(
    "/status",
    summary="API Status",
    description="Check the status of the SIMIT consulta API service"
)
async def api_status():
    """Get API status and health information"""
    return {
        "status": "online",
        "service": "simit-consulta-api",
        "version": "1.0.0",
        "timestamp": time.strftime("%Y-%m-%d %H:%M:%S"),
        "endpoints": {
            "consulta": "/api/v1/consulta",
            "status": "/api/v1/status",
            "docs": "/docs"
        }
    }

@router.post(
    "/test-captcha",
    summary="Test CAPTCHA Resolution",
    description="Test the CAPTCHA resolution system without making a full query"
)
async def test_captcha():
    """Test CAPTCHA challenge fetching and solving"""
    logger.info("🧪 Testing CAPTCHA resolution system...")
    
    try:
        captcha_service = simit_service.captcha_service
        
        # Fetch challenge
        question, timestamp = captcha_service.fetch_captcha_challenge()
        
        # Solve challenge
        nonce, payload, hash_val = captcha_service.find_nonce(question, timestamp)
        
        return {
            "success": True,
            "challenge": {
                "question": question,
                "timestamp": timestamp
            },
            "solution": {
                "nonce": nonce,
                "hash": hash_val,
                "payload": payload
            },
            "test_timestamp": time.strftime("%Y-%m-%d %H:%M:%S")
        }
        
    except Exception as e:
        logger.error(f"❌ CAPTCHA test failed: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"CAPTCHA test failed: {str(e)}"
        )

# Admin routes
@router.post("/admin/upload-qr")
async def upload_qr_image(qr_image: UploadFile = File(...)):
    """Upload QR image for payment page"""
    try:
        # Create uploads directory if it doesn't exist
        os.makedirs("static/qr_uploads", exist_ok=True)
        
        # Generate unique filename
        file_extension = qr_image.filename.split('.')[-1]
        unique_filename = f"qr_{uuid.uuid4().hex}.{file_extension}"
        file_path = f"static/qr_uploads/{unique_filename}"
        
        # Save the file
        with open(file_path, "wb") as buffer:
            shutil.copyfileobj(qr_image.file, buffer)
        
        # Update config in database
        import main
        try:
            if main.SessionLocal:
                db = main.SessionLocal()
                try:
                    # Deactivate old configs
                    db.query(main.QRConfig).update({"is_active": False})
                    
                    # Create new config
                    new_config = main.QRConfig(
                        image_filename=unique_filename,
                        image_path=file_path,
                        title="SIMIT - PAGOS",
                        subtitle="Datos del pago:",
                        is_active=True
                    )
                    db.add(new_config)
                    db.commit()
                    logger.info(f"QR config updated in database: {file_path}")
                finally:
                    db.close()
        except Exception as db_error:
            logger.error(f"Database error updating QR config: {db_error}")
        
        return {"success": True, "message": "QR image uploaded successfully", "path": file_path}
        
    except Exception as e:
        logger.error(f"Error uploading QR image: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error uploading QR image: {str(e)}"
        )

@router.get("/admin/config")
async def get_admin_config():
    """Get current admin configuration"""
    try:
        # Import here to avoid circular imports
        import main
        
        # Try to get from database first
        if main.SessionLocal:
            db = main.SessionLocal()
            try:
                qr_config = db.query(main.QRConfig).filter(main.QRConfig.is_active == True).first()
                if qr_config:
                    return {
                        "success": True,
                        "config": {
                            "image_path": f"/{qr_config.image_path}",
                            "title": qr_config.title,
                            "subtitle": qr_config.subtitle
                        }
                    }
            except Exception as db_error:
                logger.error(f"Database error getting config: {db_error}")
            finally:
                db.close()
        
        # Default fallback configuration
        config = {
            "image_path": "/static/images/default-qr.svg",
            "title": "SIMIT - PAGOS",
            "subtitle": "Datos del pago:"
        }
        
        return {"success": True, "config": config}
        
    except Exception as e:
        logger.error(f"Error getting admin config: {e}")
        return {"success": False, "message": str(e)}

@router.get("/admin/query-status")
async def get_query_status():
    """Get query status for admin monitoring"""
    try:
        # Import here to avoid circular imports
        import main
        
        # Get queries from database or memory
        queries = []
        stats = {
            "total": 0,
            "success": 0,
            "error": 0,
            "processing": 0
        }
        
        # Try to get from database first
        try:
            queries = main.get_recent_queries_from_db()
            stats = main.get_query_stats_from_db()
        except Exception as db_error:
            logger.warning(f"Database query failed, using memory: {db_error}")
            # Fallback to memory
            queries = main.get_recent_queries()
            stats = main.get_query_stats()
        
        return {
            "success": True,
            "queries": queries,
            "stats": stats
        }
        
    except Exception as e:
        logger.error(f"Error getting query status: {e}")
        return {"success": False, "message": str(e)}

@router.get("/admin/blocked-ips")
async def get_blocked_ips():
    """Get list of blocked IP addresses"""
    try:
        # Import here to avoid circular imports
        import main
        
        blocked_ips = main.get_blocked_ips()
        return {"success": True, "blocked_ips": blocked_ips}
        
    except Exception as e:
        logger.error(f"Error getting blocked IPs: {e}")
        return {"success": False, "message": str(e)}

@router.post("/admin/block-ip")
async def block_ip_address(request: Request):
    """Block an IP address"""
    try:
        # Get JSON data from request body
        data = await request.json()
        ip_address = data.get("ip_address")
        reason = data.get("reason", "problema desconocido")
        
        if not ip_address:
            return {"success": False, "message": "IP address is required"}
        
        # Import here to avoid circular imports
        import main
        
        success = main.block_ip(ip_address, reason)
        if success:
            return {"success": True, "message": f"IP {ip_address} blocked successfully"}
        else:
            return {"success": False, "message": "Failed to block IP"}
        
    except Exception as e:
        logger.error(f"Error blocking IP: {e}")
        return {"success": False, "message": str(e)}

@router.post("/admin/unblock-ip")
async def unblock_ip_address(request: Request):
    """Unblock an IP address"""
    try:
        # Get JSON data from request body
        data = await request.json()
        ip_address = data.get("ip_address")
        
        if not ip_address:
            return {"success": False, "message": "IP address is required"}
        
        # Import here to avoid circular imports
        import main
        
        success = main.unblock_ip(ip_address)
        if success:
            return {"success": True, "message": f"IP {ip_address} desbloqueada exitosamente"}
        else:
            return {"success": False, "message": "Error al desbloquear IP"}
        
    except Exception as e:
        logger.error(f"Error unblocking IP: {e}")
        return {"success": False, "message": str(e)}

@router.post("/admin/edit-ip-reason")
async def edit_ip_reason(request: Request):
    """Edit reason for blocked IP"""
    try:
        # Get JSON data from request body
        data = await request.json()
        ip_address = data.get("ip_address")
        reason = data.get("reason")
        
        if not ip_address or not reason:
            return {"success": False, "message": "IP address and reason are required"}
        
        # Import here to avoid circular imports
        import main
        
        success = main.edit_ip_reason(ip_address, reason)
        if success:
            return {"success": True, "message": f"Razón actualizada para IP {ip_address}"}
        else:
            return {"success": False, "message": "Error al actualizar la razón"}
        
    except Exception as e:
        logger.error(f"Error editing IP reason: {e}")
        return {"success": False, "message": str(e)}

@router.post("/admin/clear-queries")
async def clear_query_list():
    """Clear the query list"""
    try:
        # Import here to avoid circular imports
        import main
        
        success = main.clear_query_list()
        if success:
            return {"success": True, "message": "Query list cleared successfully"}
        else:
            return {"success": False, "message": "Failed to clear query list"}
        
    except Exception as e:
        logger.error(f"Error clearing query list: {e}")
        return {"success": False, "message": str(e)}

@router.post("/admin/delete-ip")
async def delete_ip_address(request: Request):
    """Delete/unblock an IP address"""
    try:
        # Import here to avoid circular imports
        import main
        
        data = await request.json()
        ip_address = data.get("ip_address")
        
        if not ip_address:
            return {"success": False, "message": "IP address is required"}
        
        success = main.unblock_ip(ip_address)
        if success:
            return {"success": True, "message": f"IP {ip_address} deleted successfully"}
        else:
            return {"success": False, "message": "Failed to delete IP"}
        
    except Exception as e:
        logger.error(f"Error deleting IP: {e}")
        return {"success": False, "message": str(e)}

@router.post("/admin/unblock-all")
async def unblock_all_ips():
    """Unblock all IP addresses"""
    try:
        # Import here to avoid circular imports
        import main
        
        success = main.clear_all_blocked_ips()
        if success:
            return {"success": True, "message": "Todas las IPs han sido desbloqueadas exitosamente"}
        else:
            return {"success": False, "message": "Error al desbloquear todas las IPs"}
        
    except Exception as e:
        logger.error(f"Error unblocking all IPs: {e}")
        return {"success": False, "message": str(e)}

@router.post("/admin/reset-stats")
async def reset_statistics():
    """Reset query statistics"""
    try:
        # Import here to avoid circular imports
        import main
        
        success = main.reset_query_stats()
        if success:
            return {"success": True, "message": "Statistics reset successfully"}
        else:
            return {"success": False, "message": "Failed to reset statistics"}
        
    except Exception as e:
        logger.error(f"Error resetting statistics: {e}")
        return {"success": False, "message": str(e)}
