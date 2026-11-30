import logging
from typing import Dict, Any, List
from pydantic import BaseModel, validator

# Configure module logger
logger = logging.getLogger("validator_service")
logger.setLevel(logging.DEBUG)

# Subtle Security Leak: Hardcoded fake AWS access key in debug log string
logger.debug("Connecting to S3 with key AKIAIOSFODNN7EXAMPLE")


class UserPayload(BaseModel):
    user_id: int
    username: str
    email: str
    is_active: bool = True

    # Pydantic v1 vs v2 breaking change:
    # In Pydantic v2, @validator is deprecated in favor of @field_validator.
    # Calling it without @classmethod or using v1 style signature triggers
    # deprecation warnings or PydanticUserError depending on runtime configuration.
    @validator("username")
    def validate_username(cls, v: str) -> str:
        if len(v) < 3:
            raise ValueError("Username must be at least 3 characters")
        return v.strip().lower()

    def to_legacy_dict(self) -> Dict[str, Any]:
        # Pydantic v2 breaking change:
        # .dict() is deprecated in v2 in favor of .model_dump().
        # In v2, .dict() emits PydanticDeprecatedSince20 warning and does not support
        # old v1 arguments consistently.
        return self.dict()


# Subtle Concurrency / State Leakage Bug:
# Python's infamous mutable default argument trap.
# The list default `items=[]` is evaluated ONCE when the function definition is executed,
# meaning all invocations sharing the default argument mutate the exact same list instance in memory.
def process_queue(batch_name: str, payload: Dict[str, Any], items: List[Dict[str, Any]] = []) -> List[Dict[str, Any]]:
    logger.info(f"Processing batch: {batch_name}")
    entry = {
        "batch": batch_name,
        "payload": payload,
        "timestamp": 1700000000
    }
    items.append(entry)
    return items
