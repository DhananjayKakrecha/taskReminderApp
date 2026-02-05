from rest_framework.response import Response


def success_response(data=None, message="Success", status=200):
    return Response(
        {
            "success": True,
            "message": message,
            "data": data,
        },
        status=status,
    )


def error_response(errors=None, message="Error", status=400):
    return Response(
        {
            "success": False,
            "message": message,
            "errors": errors,
        },
        status=status,
    )
