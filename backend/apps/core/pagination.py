"""Standard pagination tailored for both paged tables and infinite-scroll feeds."""

from rest_framework.pagination import PageNumberPagination
from rest_framework.response import Response


class StandardPagination(PageNumberPagination):
    page_size = 10
    page_size_query_param = "page_size"
    max_page_size = 100

    def get_paginated_response(self, data):
        total_pages = self.page.paginator.num_pages
        current_page = self.page.number
        return Response(
            {
                "count": self.page.paginator.count,
                "page": current_page,
                "page_size": self.get_page_size(self.request),
                "total_pages": total_pages,
                "has_more": self.page.has_next(),
                "next": self.get_next_link(),
                "previous": self.get_previous_link(),
                "results": data,
            }
        )

    def get_paginated_response_schema(self, schema):
        return {
            "type": "object",
            "required": ["count", "page", "page_size", "total_pages", "has_more", "results"],
            "properties": {
                "count": {"type": "integer", "example": 12},
                "page": {"type": "integer", "example": 1},
                "page_size": {"type": "integer", "example": 5},
                "total_pages": {"type": "integer", "example": 3},
                "has_more": {"type": "boolean", "example": True},
                "next": {"type": "string", "nullable": True, "format": "uri"},
                "previous": {"type": "string", "nullable": True, "format": "uri"},
                "results": schema,
            },
        }
