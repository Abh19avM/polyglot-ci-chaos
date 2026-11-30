import pytest
from validator import UserPayload, process_queue


def test_user_payload_validation():
    user = UserPayload(user_id=1, username="  AliceAdmin  ", email="alice@example.com")
    assert user.username == "aliceadmin"
    
    # Validates serialization using legacy dict method
    data = user.to_legacy_dict()
    assert data["username"] == "aliceadmin"
    assert data["is_active"] is True


def test_process_queue_first_run():
    """First batch should process cleanly into an empty queue."""
    result = process_queue("initial_batch", {"action": "sync"})
    assert len(result) == 1, f"Expected exactly 1 item in queue, found {len(result)}"
    assert result[0]["batch"] == "initial_batch"


def test_process_queue_second_run():
    """
    Second batch should also be isolated into its own queue.
    THIS TEST FAILS: Because `items=[]` is a mutable default argument,
    `result` will retain the item appended in `test_process_queue_first_run`,
    yielding a length of 2 instead of 1.
    """
    result = process_queue("secondary_batch", {"action": "purge"})
    assert len(result) == 1, (
        f"Cross-test pollution detected! Expected 1 item, but got {len(result)}. "
        f"Contents: {result}"
    )
    assert result[0]["batch"] == "secondary_batch"
