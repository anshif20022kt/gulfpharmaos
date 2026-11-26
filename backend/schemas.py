from pydantic import BaseModel, ConfigDict, Field, model_validator


class ShipmentCreate(BaseModel):
    model_config = ConfigDict(populate_by_name=True)

    batch: str
    product: str
    mode: str
    from_code: str = Field(alias="from")
    from_city: str = Field(alias="fromCity")
    to_code: str = Field(alias="to")
    to_city: str = Field(alias="toCity")
    eta: str
    status: str
    progress: int = Field(ge=0, le=100)
    exception: str | None = None
    temp: float
    range: list[float] = Field(min_length=2, max_length=2)


class ShipmentUpdate(BaseModel):
    model_config = ConfigDict(populate_by_name=True)

    product: str | None = None
    mode: str | None = None
    from_code: str | None = Field(default=None, alias="from")
    from_city: str | None = Field(default=None, alias="fromCity")
    to_code: str | None = Field(default=None, alias="to")
    to_city: str | None = Field(default=None, alias="toCity")
    eta: str | None = None
    status: str | None = None
    progress: int | None = Field(default=None, ge=0, le=100)
    exception: str | None = None
    temp: float | None = None
    range: list[float] | None = Field(
        default=None, min_length=2, max_length=2
    )


class ShipmentRead(BaseModel):
    model_config = ConfigDict(
        from_attributes=True,
        populate_by_name=True,
    )

    id: int
    batch: str
    product: str
    mode: str
    from_code: str = Field(alias="from")
    from_city: str = Field(alias="fromCity")
    to_code: str = Field(alias="to")
    to_city: str = Field(alias="toCity")
    eta: str
    status: str
    progress: int
    exception: str | None
    temp: float
    range: list[float]

    @model_validator(mode="before")
    @classmethod
    def convert_database_fields(cls, value):
        if isinstance(value, dict):
            return value

        return {
            "id": value.id,
            "batch": value.batch,
            "product": value.product,
            "mode": value.mode,
            "from_code": value.from_code,
            "from_city": value.from_city,
            "to_code": value.to_code,
            "to_city": value.to_city,
            "eta": value.eta,
            "status": value.status,
            "progress": value.progress,
            "exception": value.exception,
            "temp": value.temp,
            "range": [value.range_min, value.range_max],
        }
