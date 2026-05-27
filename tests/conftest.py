"""
conftest.py — shared pytest configuration
"""
import pytest


def pytest_configure(config):
    config.addinivalue_line("markers", "unit: fast offline tests, no API calls required")
    config.addinivalue_line(
        "markers",
        "integration: requires ANTHROPIC_API_KEY; calls the Claude API",
    )
