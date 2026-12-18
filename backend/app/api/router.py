from fastapi import APIRouter

from app.api.routes import health, jd, profiles, resumes, templates

api_v1_router = APIRouter()
api_v1_router.include_router(health.router)
api_v1_router.include_router(jd.router)
api_v1_router.include_router(profiles.router)
api_v1_router.include_router(resumes.router)
api_v1_router.include_router(templates.router)
