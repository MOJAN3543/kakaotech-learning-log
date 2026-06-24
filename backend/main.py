from os import getenv
from pathlib import Path
from typing import Annotated, Literal

from dotenv import load_dotenv
from fastapi import Depends, FastAPI, HTTPException, Query, status
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, ConfigDict, Field
from sqlalchemy import Boolean, Column, Integer, String, create_engine, select
from sqlalchemy.orm import Session, declarative_base, sessionmaker

load_dotenv(Path(__file__).with_name(".env.local"))

DATABASE_URL = getenv("DATABASE_URL", "sqlite:///./todos.db")

engine = create_engine(DATABASE_URL, connect_args={"check_same_thread": False})
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()


class Todo(Base):
    __tablename__ = "todos"

    id = Column(Integer, primary_key=True, index=True)
    text = Column(String, nullable=False, index=True)
    completed = Column(Boolean, default=False, nullable=False)
    date_key = Column(String, nullable=False, index=True)


class TodoCreate(BaseModel):
    text: str = Field(min_length=1, max_length=200)
    date_key: str = Field(min_length=10, max_length=10)
    completed: bool = False


class TodoUpdate(BaseModel):
    text: str | None = Field(default=None, min_length=1, max_length=200)
    completed: bool | None = None
    date_key: str | None = Field(default=None, min_length=10, max_length=10)


class TodoResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    text: str
    completed: bool
    date_key: str


Base.metadata.create_all(bind=engine)

app = FastAPI(title="Todo API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://127.0.0.1:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


DbSession = Annotated[Session, Depends(get_db)]
TodoFilter = Literal["all", "active", "completed"]


@app.get("/")
def root():
    return {"message": "Todo API is running"}


@app.get("/todos", response_model=list[TodoResponse])
def read_todos(
    db: DbSession,
    filter: Annotated[TodoFilter, Query()] = "all",
    search: str = "",
    date_key: str | None = None,
):
    statement = select(Todo)

    if filter == "active":
        statement = statement.where(Todo.completed.is_(False))
    elif filter == "completed":
        statement = statement.where(Todo.completed.is_(True))

    if search:
        statement = statement.where(Todo.text.ilike(f"%{search}%"))

    if date_key:
        statement = statement.where(Todo.date_key == date_key)

    statement = statement.order_by(Todo.id.desc())
    return db.scalars(statement).all()


@app.post("/todos", response_model=TodoResponse, status_code=status.HTTP_201_CREATED)
def create_todo(todo: TodoCreate, db: DbSession):
    db_todo = Todo(
        text=todo.text.strip(),
        completed=todo.completed,
        date_key=todo.date_key,
    )
    db.add(db_todo)
    db.commit()
    db.refresh(db_todo)
    return db_todo


@app.put("/todos/{todo_id}", response_model=TodoResponse)
def update_todo(todo_id: int, todo: TodoUpdate, db: DbSession):
    db_todo = db.get(Todo, todo_id)

    if db_todo is None:
        raise HTTPException(status_code=404, detail="Todo not found")

    update_data = todo.model_dump(exclude_unset=True)
    if "text" in update_data and update_data["text"] is not None:
        db_todo.text = update_data["text"].strip()
    if "completed" in update_data:
        db_todo.completed = update_data["completed"]
    if "date_key" in update_data and update_data["date_key"] is not None:
        db_todo.date_key = update_data["date_key"]

    db.commit()
    db.refresh(db_todo)
    return db_todo


@app.delete("/todos/{todo_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_todo(todo_id: int, db: DbSession):
    db_todo = db.get(Todo, todo_id)

    if db_todo is None:
        raise HTTPException(status_code=404, detail="Todo not found")

    db.delete(db_todo)
    db.commit()
