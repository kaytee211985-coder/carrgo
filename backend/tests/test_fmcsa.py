from app.services.fmcsa import _phone, _integer, _validate_states


def test_phone_normalizes_us_number():
    assert _phone("(512) 555-0199") == "+15125550199"


def test_phone_rejects_unusable_number():
    assert _phone("555-0199") == ""


def test_integer_handles_numeric_strings():
    assert _integer("12.0") == 12
    assert _integer(None) == 0


def test_state_codes_are_normalized_and_deduplicated():
    assert _validate_states(["tx", "TX", "ca"]) == ["TX", "CA"]


def test_state_codes_reject_unknown_values():
    try:
        _validate_states(["Texas"])
    except ValueError as exc:
        assert "Texas" in str(exc)
    else:
        raise AssertionError("Expected invalid state code to be rejected")
