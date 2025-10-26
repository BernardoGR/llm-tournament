"""
API v1 router configuration.
"""

from fastapi import APIRouter
from app.api.v1.endpoints import tournaments, admin

api_router = APIRouter()

# Include tournament routes
api_router.include_router(
    tournaments.router, prefix="/tournaments", tags=["tournaments"]
)

# Include admin routes
api_router.include_router(admin.router, prefix="/admin", tags=["admin"])
