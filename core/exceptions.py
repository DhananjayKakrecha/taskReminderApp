from rest_framework.views import exception_handler
from core.utils import error_response


def custom_exception_handler(exc, context):
    response = exception_handler(exc, context)

    if response is not None:
        return error_response(response.data, "API Error", response.status_code)

    return error_response(str(exc), "Server Error", 500)
