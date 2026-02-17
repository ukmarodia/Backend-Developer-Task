import json
import logging
from typing import List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
import crud, schemas, database, auth
from cache import get_cache, set_cache, invalidate_cache

logger = logging.getLogger(__name__)

router = APIRouter(
    prefix="/products",
    tags=["products"],
)

@router.get("/", response_model=List[schemas.Product])
def read_products(skip: int = 0, limit: int = 100, db: Session = Depends(database.get_db)):
    cache_key = f"products:skip={skip}:limit={limit}"
    cached = get_cache(cache_key)
    if cached:
        logger.info("Cache HIT for %s", cache_key)
        return json.loads(cached)

    logger.info("Cache MISS for %s", cache_key)
    products = crud.get_products(db, skip=skip, limit=limit)
    products_data = [schemas.Product.model_validate(p).model_dump() for p in products]
    set_cache(cache_key, json.dumps(products_data))
    return products

@router.post("/", response_model=schemas.Product, status_code=status.HTTP_201_CREATED)
def create_product(
    product: schemas.ProductCreate, 
    db: Session = Depends(database.get_db), 
    current_user: schemas.User = Depends(auth.get_current_active_admin)
):
    result = crud.create_user_product(db=db, product=product, user_id=current_user.id)
    invalidate_cache("products:*")
    return result

@router.put("/{product_id}", response_model=schemas.Product)
def update_product(
    product_id: int, 
    product: schemas.ProductCreate, 
    db: Session = Depends(database.get_db),
    current_user: schemas.User = Depends(auth.get_current_active_admin)
):
    db_product = crud.update_product(db, product_id=product_id, product=product)
    if db_product is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Product not found")
    invalidate_cache("products:*")
    return db_product

@router.delete("/{product_id}", response_model=schemas.Product)
def delete_product(
    product_id: int, 
    db: Session = Depends(database.get_db),
    current_user: schemas.User = Depends(auth.get_current_active_admin)
):
    db_product = crud.delete_product(db, product_id=product_id)
    if db_product is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Product not found")
    invalidate_cache("products:*")
    return db_product
