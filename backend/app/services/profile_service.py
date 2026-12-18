from datetime import UTC, datetime

from app.core.exceptions import NotFoundError
from app.repositories.base import ResumeAIRepository
from app.schemas.profile import UserProfile, UserProfileUpsertRequest


class ProfileService:
    def __init__(self, repository: ResumeAIRepository) -> None:
        self._repo = repository

    def create_profile(self, payload: UserProfileUpsertRequest) -> UserProfile:
        profile = UserProfile(**payload.model_dump())
        return self._repo.save_profile(profile)

    def get_current_profile(self) -> UserProfile:
        profile = self._repo.get_current_profile()
        if profile is None:
            raise NotFoundError(
                "No active profile found. Create one via POST /api/v1/profiles."
            )
        return profile

    def update_current_profile(self, payload: UserProfileUpsertRequest) -> UserProfile:
        existing = self._repo.get_current_profile()
        if existing is None:
            return self.create_profile(payload)
        updated = UserProfile(
            id=existing.id,
            created_at=existing.created_at,
            updated_at=datetime.now(UTC),
            **payload.model_dump(),
        )
        return self._repo.save_profile(updated)
