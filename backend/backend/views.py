from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework import status
import logging

logger = logging.getLogger(__name__)

@api_view(["POST"])
@permission_classes([AllowAny])
def error_log(request):
    data = request.data
    logger.error("Frontend error: %s", data)
    return Response(status=status.HTTP_204_NO_CONTENT)

@api_view(["POST"])
@permission_classes([AllowAny])
def audit_log(request):
    data = request.data
    logger.info("Audit log: %s", data)
    return Response(status=status.HTTP_204_NO_CONTENT)
