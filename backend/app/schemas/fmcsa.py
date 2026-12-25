from pydantic import BaseModel, Field


class FMCSASearchRequest(BaseModel):
    states: list[str] = Field(default_factory=lambda: ["TX"], min_length=1, max_length=10)
    min_power_units: int = Field(default=1, ge=0, le=100000)
    active_only: bool = True
    limit: int = Field(default=100, ge=1, le=500)


class FMCSAProspectResponse(BaseModel):
    id: str
    dot_number: str
    legal_name: str
    phone: str
    street: str
    city: str
    state: str
    zip_code: str
    power_units: int
    truck_units: int
    total_drivers: int
    cargo: str
    source_status: str
    qualification_status: str

    model_config = {"from_attributes": True}
