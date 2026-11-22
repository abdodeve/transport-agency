"""multi-location pros

Revision ID: 0003
Revises: 0002
Create Date: 2026-11-22
"""

from typing import Sequence, Union

import sqlalchemy as sa
from alembic import op

revision: str = "0003"
down_revision: Union[str, Sequence[str], None] = "0002"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.create_table(
        "userlocation",
        sa.Column("user_id", sa.Integer(), nullable=False),
        sa.Column("location_id", sa.Integer(), nullable=False),
        sa.ForeignKeyConstraint(["user_id"], ["user.id"]),
        sa.ForeignKeyConstraint(["location_id"], ["agencylocation.id"]),
        sa.PrimaryKeyConstraint("user_id", "location_id"),
    )
    op.create_index(
        "ix_userlocation_location_id", "userlocation", ["location_id"], unique=False
    )
    op.execute(
        'INSERT INTO userlocation (user_id, location_id) '
        'SELECT id, location_id FROM "user" WHERE location_id IS NOT NULL'
    )
    with op.batch_alter_table("user", schema=None) as batch_op:
        batch_op.drop_column("location_id")


def downgrade() -> None:
    with op.batch_alter_table("user", schema=None) as batch_op:
        batch_op.add_column(sa.Column("location_id", sa.Integer(), nullable=True))
        batch_op.create_foreign_key(
            "fk_user_location_id", "agencylocation", ["location_id"], ["id"]
        )
    op.execute(
        'UPDATE "user" SET location_id = ('
        "SELECT MIN(userlocation.location_id) FROM userlocation "
        'WHERE userlocation.user_id = "user".id)'
    )
    op.drop_index("ix_userlocation_location_id", table_name="userlocation")
    op.drop_table("userlocation")
