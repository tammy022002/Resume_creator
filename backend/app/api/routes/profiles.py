from fastapi import APIRouter, Depends, Request, status

from app.api.deps import build_response, get_profile_service
from app.schemas.common import APIResponse, ErrorResponse
from app.schemas.profile import UserProfile, UserProfileUpsertRequest
from app.services.profile_service import ProfileService

router = APIRouter(prefix="/profiles", tags=["profiles"])


@router.post(
    "",
    response_model=APIResponse[UserProfile],
    status_code=status.HTTP_201_CREATED,
    summary="Create master user profile",
    responses={422: {"model": ErrorResponse, "description": "Validation failed"}},
)
def create_profile(
    payload: UserProfileUpsertRequest,
    request: Request,
    service: ProfileService = Depends(get_profile_service),
) -> APIResponse[UserProfile]:
    profile = service.create_profile(payload)
    return build_response(request, profile, message="Profile created.")


@router.get(
    "/me",
    response_model=APIResponse[UserProfile],
    summary="Get active user profile",
    responses={404: {"model": ErrorResponse, "description": "No active profile found"}},
)
def get_my_profile(
    request: Request,
    service: ProfileService = Depends(get_profile_service),
) -> APIResponse[UserProfile]:
    profile = service.get_current_profile()
    return build_response(request, profile)


@router.put(
    "/me",
    response_model=APIResponse[UserProfile],
    summary="Update active user profile",
    responses={422: {"model": ErrorResponse, "description": "Validation failed"}},
)
def update_my_profile(
    payload: UserProfileUpsertRequest,
    request: Request,
    service: ProfileService = Depends(get_profile_service),
) -> APIResponse[UserProfile]:
    profile = service.update_current_profile(payload)
    return build_response(request, profile, message="Profile updated.")
