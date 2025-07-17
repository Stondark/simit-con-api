"""
Pydantic models for API request/response validation
"""

from pydantic import BaseModel, Field, validator
from typing import Optional, Dict, Any
import re

class ConsultaRequest(BaseModel):
    """Request model for SIMIT consulta"""
    document_number: str = Field(
        description="Document number to query in SIMIT system",
        examples=["1095933567"]
    )
    
    @validator('document_number')
    def validate_document_number(cls, v):
        """Validate document number format"""
        if not v or not v.strip():
            raise ValueError("Document number cannot be empty")
        
        # Remove any whitespace
        v = v.strip()
        
        # Basic validation - should be reasonable length (accepts letters, numbers, symbols)
        if len(v) < 3 or len(v) > 20:
            raise ValueError("Document number must be between 3-20 characters")
        
        return v

class ConsultaResponse(BaseModel):
    """Response model for SIMIT consulta"""
    success: bool = Field(..., description="Whether the query was successful")
    document_number: str = Field(..., description="Queried document number")
    data: Optional[Dict[str, Any]] = Field(None, description="SIMIT response data")
    error_message: Optional[str] = Field(None, description="Error message if query failed")
    timestamp: str = Field(..., description="Query timestamp")
    captcha_solved: bool = Field(..., description="Whether CAPTCHA was successfully solved")

class ErrorResponse(BaseModel):
    """Error response model"""
    error: bool = True
    message: str = Field(..., description="Error message")
    details: Optional[str] = Field(None, description="Additional error details")
    timestamp: str = Field(..., description="Error timestamp")

class CaptchaChallenge(BaseModel):
    """CAPTCHA challenge model"""
    question: str = Field(..., description="CAPTCHA question")
    timestamp: int = Field(..., description="Challenge timestamp")

class CaptchaSolution(BaseModel):
    """CAPTCHA solution model"""
    question: str = Field(..., description="CAPTCHA question")
    time: int = Field(..., description="Solution timestamp")
    nonce: int = Field(..., description="Calculated nonce")
    hash: str = Field(..., description="SHA256 hash of solution")
