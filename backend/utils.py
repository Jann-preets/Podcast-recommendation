"""
Utility helpers for the FastAPI backend.
"""

from typing import Any, Dict
import time


def success_response(data: Any, message: str = "OK") -> Dict:
    return {"status": "success", "message": message, "data": data, "timestamp": time.time()}


def error_response(message: str, code: int = 400) -> Dict:
    return {"status": "error", "message": message, "data": None, "timestamp": time.time()}
