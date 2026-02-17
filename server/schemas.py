from typing import List, Optional
from pydantic import BaseModel, ConfigDict, EmailStr, field_validator

class ProductBase(BaseModel):
    title: str
    description: Optional[str] = None
    price: int
    quantity: int = 1

    @field_validator("title")
    @classmethod
    def title_not_empty(cls, v: str) -> str:
        if not v or not v.strip():
            raise ValueError("Title cannot be empty")
        return v.strip()

    @field_validator("price")
    @classmethod
    def price_positive(cls, v: int) -> int:
        if v < 0:
            raise ValueError("Price must be a non-negative integer")
        return v

    @field_validator("quantity")
    @classmethod
    def quantity_positive(cls, v: int) -> int:
        if v < 0:
            raise ValueError("Quantity must be a non-negative integer")
        return v

class ProductCreate(ProductBase):
    pass

class Product(ProductBase):
    model_config = ConfigDict(from_attributes=True)

    id: int
    owner_id: int

class UserBase(BaseModel):
    email: EmailStr

class UserCreate(UserBase):
    password: str
    role: str = "USER"

    @field_validator("password")
    @classmethod
    def password_strength(cls, v: str) -> str:
        if len(v) < 6:
            raise ValueError("Password must be at least 6 characters")
        return v

    @field_validator("role")
    @classmethod
    def role_valid(cls, v: str) -> str:
        if v not in ("USER", "ADMIN"):
            raise ValueError("Role must be USER or ADMIN")
        return v

class User(UserBase):
    model_config = ConfigDict(from_attributes=True)

    id: int
    is_active: bool
    role: str
    products: List[Product] = []

class Token(BaseModel):
    access_token: str
    token_type: str

class TokenData(BaseModel):
    email: Optional[str] = None
